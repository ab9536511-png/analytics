'use client';

import { useEffect, useState } from 'react';
import StatsCard from '@/components/StatsCard';
import DataTable from '@/components/DataTable';

interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  todayAppointments: number;
  totalRevenue: number;
}

interface Appointment {
  appointment_id: number;
  date: string;
  start_time: string;
  end_time: string;
  cost: number;
  status: string;
  patient_name?: string;
  doctor_name?: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/appointments'),
        ]);
        const statsData = await statsRes.json();
        const apptData = await apptRes.json();
        
        if (!statsRes.ok || !apptRes.ok) {
          console.warn(statsData.message || apptData.message || 'Error fetching data');
          setStats(null);
          setAppointments([]);
          return;
        }

        setStats(statsData);
        setAppointments(
          Array.isArray(apptData) ? apptData.slice(0, 5) : []
        );
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setStats(null);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);

  const recentColumns = [
    { key: 'appointment_id', label: 'ID' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'date', label: 'Date' },
    { key: 'time', label: 'Time' },
    { key: 'status', label: 'Status' },
  ];

  const recentData = appointments.map((a) => ({
    ...a,
    time: `${a.start_time} – ${a.end_time}`,
  }));

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-white">
          Welcome back 👋
        </h1>
        <p className="text-sm text-slate-400 mt-1">{today}</p>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl bg-slate-800/50 border border-slate-700/20 p-5 h-32 skeleton-shimmer"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className="animate-fade-in" style={{ animationDelay: '0ms' }}>
            <StatsCard
              title="Total Patients"
              value={stats?.totalPatients ?? 0}
              color="indigo"
              trend="+12%"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '80ms' }}>
            <StatsCard
              title="Total Appointments"
              value={stats?.totalAppointments ?? 0}
              color="violet"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '160ms' }}>
            <StatsCard
              title="Today's Appointments"
              value={stats?.todayAppointments ?? 0}
              color="emerald"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '240ms' }}>
            <StatsCard
              title="Total Revenue"
              value={formatCurrency(stats?.totalRevenue ?? 0)}
              color="amber"
              trend="+8.2%"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>
        </div>
      )}

      {/* Recent Appointments */}
      <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Recent Appointments</h2>
            <p className="text-sm text-slate-500 mt-0.5">Last 5 scheduled appointments</p>
          </div>
          <a
            href="/appointments"
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View all →
          </a>
        </div>
        <div className="rounded-2xl bg-slate-800/30 border border-slate-800/50 p-1">
          {loading ? (
            <div className="space-y-3 p-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 rounded-lg skeleton-shimmer" />
              ))}
            </div>
          ) : (
            <DataTable columns={recentColumns} data={recentData} />
          )}
        </div>
      </div>
    </div>
  );
}
