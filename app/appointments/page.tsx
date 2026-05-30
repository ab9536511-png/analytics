'use client';

import { useEffect, useState } from 'react';
import DataTable from '@/components/DataTable';
import Modal from '@/components/Modal';
import AppointmentForm from '@/components/AppointmentForm';

interface Appointment {
  appointment_id: number;
  date: string;
  start_time: string;
  end_time: string;
  cost: number;
  status: 'scheduled' | 'in progress' | 'postponed' | 'completed' | 'cancelled';
  patient_diagnosis: string | null;
  patient_id: number;
  doctor_id: number;
  patient_name?: string;
  doctor_name?: string;
}

const statusStyles: Record<string, string> = {
  scheduled:
    'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/20',
  completed:
    'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20',
  cancelled:
    'bg-red-500/15 text-red-400 ring-1 ring-red-500/20',
  'in progress':
    'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20',
  postponed:
    'bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/20',
};

function StatusBadge({ status }: { status: string }) {
  const style = statusStyles[status] ?? 'bg-slate-500/15 text-slate-400 ring-1 ring-slate-500/20';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${style}`}>
      {status}
    </span>
  );
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/appointments');
      const data = await res.json();
      if (!res.ok) {
        console.warn(data.message || 'Error fetching data');
        setAppointments([]);
        return;
      }
      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const columns = [
    { key: 'appointment_id', label: 'ID' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'date', label: 'Date' },
    { key: 'time', label: 'Time' },
    { key: 'cost_fmt', label: 'Cost' },
    { key: 'status_badge', label: 'Status' },
    { key: 'diagnosis', label: 'Diagnosis' },
  ];

  // We need to render JSX for status badges inside the table.
  // DataTable renders string values, so we use a workaround: format data as strings and handle status separately.
  // For a cleaner approach, we render a custom table for appointments.

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white">Appointments</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            View and manage appointment schedules
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 rounded-xl hover:from-indigo-600 hover:to-violet-700 transition-all shadow-lg shadow-indigo-500/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Book Appointment
        </button>
      </div>

      {/* Appointments Table — custom render for status badges */}
      <div
        className="rounded-2xl bg-slate-800/30 border border-slate-800/50 p-1 animate-fade-in"
        style={{ animationDelay: '100ms' }}
      >
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 rounded-lg skeleton-shimmer" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-slate-400 font-medium">No appointments found</p>
            <p className="text-sm text-slate-600 mt-1">Book a new appointment to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800/60">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-800/70 border-b border-slate-700/50">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className="px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {appointments.map((appt, idx) => (
                  <tr
                    key={appt.appointment_id}
                    className={`transition-colors duration-150 ${
                      idx % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-900/10'
                    } hover:bg-indigo-500/5`}
                  >
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {appt.appointment_id}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {appt.patient_name ?? `#${appt.patient_id}`}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {appt.doctor_name ?? `#${appt.doctor_id}`}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {appt.date}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {appt.start_time} – {appt.end_time}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {formatCurrency(appt.cost)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={appt.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 max-w-[200px] truncate">
                      {appt.patient_diagnosis ?? (
                        <span className="text-slate-600 italic">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && appointments.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-800/50">
            <p className="text-xs text-slate-500">
              Showing {appointments.length} appointments
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book New Appointment"
      >
        <AppointmentForm
          onSuccess={fetchAppointments}
          onClose={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
