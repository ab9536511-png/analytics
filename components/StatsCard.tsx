'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color: 'indigo' | 'emerald' | 'violet' | 'amber';
}

const colorMap = {
  indigo: {
    bg: 'bg-indigo-500/15',
    text: 'text-indigo-400',
    ring: 'ring-indigo-500/20',
    glow: 'shadow-indigo-500/10',
    gradient: 'from-indigo-500/10 to-indigo-600/5',
    border: 'border-indigo-500/15',
    trendBg: 'bg-indigo-500/10',
    trendText: 'text-indigo-400',
  },
  emerald: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    ring: 'ring-emerald-500/20',
    glow: 'shadow-emerald-500/10',
    gradient: 'from-emerald-500/10 to-emerald-600/5',
    border: 'border-emerald-500/15',
    trendBg: 'bg-emerald-500/10',
    trendText: 'text-emerald-400',
  },
  violet: {
    bg: 'bg-violet-500/15',
    text: 'text-violet-400',
    ring: 'ring-violet-500/20',
    glow: 'shadow-violet-500/10',
    gradient: 'from-violet-500/10 to-violet-600/5',
    border: 'border-violet-500/15',
    trendBg: 'bg-violet-500/10',
    trendText: 'text-violet-400',
  },
  amber: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    ring: 'ring-amber-500/20',
    glow: 'shadow-amber-500/10',
    gradient: 'from-amber-500/10 to-amber-600/5',
    border: 'border-amber-500/15',
    trendBg: 'bg-amber-500/10',
    trendText: 'text-amber-400',
  },
};

export default function StatsCard({ title, value, icon, trend, color }: StatsCardProps) {
  const c = colorMap[color];

  return (
    <div
      className={`group relative rounded-2xl bg-slate-800/50 border ${c.border} p-5 hover-lift overflow-hidden transition-all duration-300`}
    >
      {/* Background glow */}
      <div
        className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${c.gradient} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
      />

      <div className="relative flex items-start justify-between">
        {/* Content */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
          {trend && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.trendBg} ${c.trendText}`}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              {trend}
            </span>
          )}
        </div>

        {/* Icon */}
        <div
          className={`flex items-center justify-center w-12 h-12 rounded-xl ${c.bg} ring-1 ${c.ring} ${c.text} transition-transform duration-300 group-hover:scale-110`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
