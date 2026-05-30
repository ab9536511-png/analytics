'use client';

import { useState, type FormEvent } from 'react';

interface PatientFormProps {
  onSuccess: () => void;
  onClose: () => void;
}

export default function PatientForm({ onSuccess, onClose }: PatientFormProps) {
  const [form, setForm] = useState({
    name: '',
    phone_number: '',
    address: '',
    birth_date: '',
    job: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          address: form.address || null,
          job: form.job || null,
        }),
      });

      if (res.status === 201) {
        onSuccess();
        onClose();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add patient.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    'w-full px-4 py-2.5 text-sm bg-slate-800/70 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Full Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Enter patient name"
          className={inputClasses}
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Phone Number <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          required
          value={form.phone_number}
          onChange={(e) => handleChange('phone_number', e.target.value)}
          placeholder="e.g. +1 234 567 890"
          className={inputClasses}
        />
      </div>

      {/* Birth Date */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Date of Birth <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          required
          value={form.birth_date}
          onChange={(e) => handleChange('birth_date', e.target.value)}
          className={`${inputClasses} [color-scheme:dark]`}
        />
      </div>

      {/* Address */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Address
        </label>
        <input
          type="text"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
          placeholder="Optional"
          className={inputClasses}
        />
      </div>

      {/* Job */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Occupation
        </label>
        <input
          type="text"
          value={form.job}
          onChange={(e) => handleChange('job', e.target.value)}
          placeholder="Optional"
          className={inputClasses}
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
              <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Adding...
            </>
          ) : (
            'Add Patient'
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
