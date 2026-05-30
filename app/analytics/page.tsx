'use client';

import { useEffect, useState } from 'react';

interface AnalyticsResult {
  fattyLiverPatients: { patient_name: string }[];
  cardiologyClinics: { clinic_address: string }[];
  patient12527Total: { total_paid: number | null };
  revenueByDepartment: { department_name: string; total_revenue: number }[];
  topDoctors: {
    doctor_name: string;
    department_name: string;
    appointment_count: number;
  }[];
}

function SectionCard({
  title,
  icon,
  children,
  delay = 0,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div
      className="rounded-2xl bg-slate-800/40 border border-slate-700/30 p-6 animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/20">
          {icon}
        </div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/analytics');
        const json = await res.json();
        if (!res.ok) {
          console.warn(json.message || 'Error fetching data');
          setData(null);
          return;
        }
        setData(json);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in">
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Loading insights...
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-48 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-slate-400 font-medium">Failed to load analytics data</p>
        <p className="text-sm text-slate-600 mt-1">Please try refreshing the page.</p>
      </div>
    );
  }

  const maxRevenue = Math.max(
    ...data.revenueByDepartment.map((r) => r.total_revenue),
    1
  );

  const rankColors = [
    'from-amber-400 to-amber-600',
    'from-slate-300 to-slate-500',
    'from-amber-600 to-amber-800',
  ];
  const rankBg = [
    'bg-amber-500/15 border-amber-500/20',
    'bg-slate-500/15 border-slate-500/20',
    'bg-amber-700/15 border-amber-700/20',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Deep insights from your clinic data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Fatty Liver Patients */}
        <SectionCard
          title="Fatty Liver Patients"
          delay={0}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        >
          {data.fattyLiverPatients.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No patients found.</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {data.fattyLiverPatients.map((p, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-900/40 border border-slate-700/20 text-sm text-slate-300 hover:bg-slate-800/60 transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-indigo-500/15 flex items-center justify-center text-xs text-indigo-400 font-medium">
                    {i + 1}
                  </span>
                  {p.patient_name}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        {/* 2. Cardiology Clinic Addresses */}
        <SectionCard
          title="Cardiology Clinic Addresses"
          delay={80}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        >
          {data.cardiologyClinics.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No clinics found.</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {data.cardiologyClinics.map((c, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-900/40 border border-slate-700/20 text-sm text-slate-300"
                >
                  <span className="flex-shrink-0 w-2 h-2 rounded-full bg-emerald-400" />
                  {c.clinic_address}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        {/* 3. Patient #12527 Total Paid */}
        <SectionCard
          title="Patient #12527 Payment History"
          delay={160}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        >
          <div className="flex flex-col items-center justify-center py-6">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">
              Total Amount Paid
            </p>
            <p className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              {data.patient12527Total.total_paid != null
                ? formatCurrency(data.patient12527Total.total_paid)
                : '$0.00'}
            </p>
            <p className="text-xs text-slate-500 mt-2">Patient ID: 12527</p>
          </div>
        </SectionCard>

        {/* 4. Revenue by Department — Bar Chart */}
        <SectionCard
          title="Revenue by Department"
          delay={240}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        >
          {data.revenueByDepartment.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No revenue data.</p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
              {data.revenueByDepartment.map((dept, i) => {
                const pct = (dept.total_revenue / maxRevenue) * 100;
                const barColors = [
                  'from-indigo-500 to-indigo-600',
                  'from-violet-500 to-violet-600',
                  'from-emerald-500 to-emerald-600',
                  'from-teal-500 to-teal-600',
                  'from-amber-500 to-amber-600',
                  'from-rose-500 to-rose-600',
                ];
                const barColor = barColors[i % barColors.length];

                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-slate-300 truncate pr-4">
                        {dept.department_name}
                      </span>
                      <span className="text-sm font-semibold text-slate-200 whitespace-nowrap">
                        {formatCurrency(dept.total_revenue)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-700/50 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700 ease-out`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        {/* 5. Top Doctors — Podium Style */}
        <SectionCard
          title="Top Doctors"
          delay={320}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          }
        >
          {data.topDoctors.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No data available.</p>
          ) : (
            <div className="space-y-3">
              {data.topDoctors.map((doc, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-all ${
                    i < 3 ? rankBg[i] : 'bg-slate-900/30 border-slate-700/20'
                  }`}
                >
                  {/* Rank */}
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      i < 3
                        ? `bg-gradient-to-br ${rankColors[i]} text-white shadow-lg`
                        : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    {i + 1}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {doc.doctor_name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {doc.department_name}
                    </p>
                  </div>

                  {/* Count */}
                  <div className="text-right">
                    <p className="text-lg font-bold text-indigo-400">
                      {doc.appointment_count}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                      appts
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
