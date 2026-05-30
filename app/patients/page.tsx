'use client';

import { useEffect, useState, useMemo } from 'react';
import DataTable from '@/components/DataTable';
import Modal from '@/components/Modal';
import PatientForm from '@/components/PatientForm';

interface Patient {
  patient_id: number;
  name: string;
  phone_number: string;
  address: string | null;
  birth_date: string;
  job: string | null;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      if (!res.ok) {
        console.warn(data.message || 'Error fetching data');
        setPatients([]);
        return;
      }
      setPatients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch patients:', error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const columns = [
    { key: 'patient_id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'phone_number', label: 'Phone' },
    { key: 'birth_date', label: 'Birth Date' },
    { key: 'job', label: 'Occupation' },
  ];

  const filteredPatients = useMemo(() => {
    if (!search.trim()) return patients;
    const q = search.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phone_number.toLowerCase().includes(q) ||
        (p.job && p.job.toLowerCase().includes(q))
    );
  }, [patients, search]);

  const tableData = filteredPatients.map((p) => ({
    ...p,
    birth_date: formatDate(p.birth_date),
    job: p.job ?? '—',
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white">Patients</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Manage your patient records
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-600 rounded-xl hover:from-indigo-600 hover:to-violet-700 transition-all shadow-lg shadow-indigo-500/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Patient
        </button>
      </div>

      {/* Search */}
      <div className="animate-fade-in" style={{ animationDelay: '80ms' }}>
        <div className="relative max-w-md">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, phone, or occupation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-800/60 border border-slate-700/50 rounded-xl text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-2xl bg-slate-800/30 border border-slate-800/50 p-1 animate-fade-in"
        style={{ animationDelay: '150ms' }}
      >
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 rounded-lg skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <>
            <DataTable columns={columns} data={tableData} />
            {!loading && filteredPatients.length > 0 && (
              <div className="px-5 py-3 border-t border-slate-800/50">
                <p className="text-xs text-slate-500">
                  Showing {filteredPatients.length} of {patients.length} patients
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Patient"
      >
        <PatientForm
          onSuccess={fetchPatients}
          onClose={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
