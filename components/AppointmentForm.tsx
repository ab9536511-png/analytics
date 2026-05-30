'use client';

import { useState, useEffect, type FormEvent } from 'react';

interface Patient {
  patient_id: number;
  name: string;
}

interface Doctor {
  doctor_id: number;
  name: string;
  department_name?: string;
}

interface AppointmentFormProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function AppointmentForm({ onSuccess, onClose }: AppointmentFormProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  const [overlapError, setOverlapError] = useState('');

  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    date: '',
    start_time: '',
    end_time: '',
    cost: '',
    patient_diagnosis: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, dRes] = await Promise.all([
          fetch('/api/patients'),
          fetch('/api/doctors'),
        ]);
        const pData = await pRes.json();
        const dData = await dRes.json();
        setPatients(Array.isArray(pData) ? pData : []);
        setDoctors(Array.isArray(dData) ? dData : []);
      } catch {
        setError('Failed to load patients and doctors.');
      } finally {
        setFetchingData(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setOverlapError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setOverlapError('');
    setLoading(true);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: Number(form.patient_id),
          doctor_id: Number(form.doctor_id),
          date: form.date,
          start_time: form.start_time,
          end_time: form.end_time,
          cost: Number(form.cost),
          patient_diagnosis: form.patient_diagnosis || null,
        }),
      });

      if (res.status === 201) {
        onSuccess();
        onClose();
        return;
      }

      const data = await res.json();

      if (res.status === 400 && data.error === 'OVERLAP') {
        setOverlapError(
          data.message ||
            'This appointment overlaps with an existing appointment for the selected doctor.'
        );
      } else {
        setError(data.error || data.message || 'Failed to book appointment.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    'w-full px-4 py-2.5 text-sm bg-slate-800/70 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all';

  const selectClasses =
    'w-full px-4 py-2.5 text-sm bg-slate-800/70 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all [color-scheme:dark]';

  if (fetchingData) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full spinner" />
        <p className="text-sm text-slate-400">Loading form data...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Overlap Error — prominent red alert */}
      {overlapError && (
        <div className="flex items-start gap-3 px-4 py-4 rounded-xl bg-red-500/10 border border-red-500/30 animate-fade-in">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center mt-0.5">
            <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-red-400">Schedule Overlap Detected</p>
            <p className="text-sm text-red-300/80 mt-1">{overlapError}</p>
          </div>
        </div>
      )}

      {/* General Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Patient & Doctor — 2 column */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Patient <span className="text-red-400">*</span>
          </label>
          <select
            required
            value={form.patient_id}
            onChange={(e) => handleChange('patient_id', e.target.value)}
            className={selectClasses}
          >
            <option value="">Select patient</option>
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.name} (#{p.patient_id})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Doctor <span className="text-red-400">*</span>
          </label>
          <select
            required
            value={form.doctor_id}
            onChange={(e) => handleChange('doctor_id', e.target.value)}
            className={selectClasses}
          >
            <option value="">Select doctor</option>
            {doctors.map((d) => (
              <option key={d.doctor_id} value={d.doctor_id}>
                {d.name}
                {d.department_name ? ` — ${d.department_name}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Date <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          required
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          className={`${inputClasses} [color-scheme:dark]`}
        />
      </div>

      {/* Time — 2 column */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Start Time <span className="text-red-400">*</span>
          </label>
          <input
            type="time"
            required
            value={form.start_time}
            onChange={(e) => handleChange('start_time', e.target.value)}
            className={`${inputClasses} [color-scheme:dark]`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            End Time <span className="text-red-400">*</span>
          </label>
          <input
            type="time"
            required
            value={form.end_time}
            onChange={(e) => handleChange('end_time', e.target.value)}
            className={`${inputClasses} [color-scheme:dark]`}
          />
        </div>
      </div>

      {/* Cost */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Cost ($) <span className="text-red-400">*</span>
        </label>
        <input
          type="number"
          required
          min="0"
          step="0.01"
          value={form.cost}
          onChange={(e) => handleChange('cost', e.target.value)}
          placeholder="0.00"
          className={inputClasses}
        />
      </div>

      {/* Diagnosis */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Diagnosis
        </label>
        <textarea
          rows={3}
          value={form.patient_diagnosis}
          onChange={(e) => handleChange('patient_diagnosis', e.target.value)}
          placeholder="Optional diagnosis notes..."
          className={`${inputClasses} resize-none`}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 rounded-xl hover:from-indigo-600 hover:to-violet-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
              Booking...
            </>
          ) : (
            'Book Appointment'
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 text-sm font-medium text-slate-400 bg-slate-800/60 border border-slate-700/50 rounded-xl hover:text-white hover:bg-slate-700/60 transition-all"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
