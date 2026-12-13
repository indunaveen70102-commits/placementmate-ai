import React from 'react';

const COLOR_MAP = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  navy: 'bg-slate-100 text-navy-800 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  rose: 'bg-rose-50 text-rose-600 border-rose-100',
};

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', onClick }) {
  const iconStyle = COLOR_MAP[color] || COLOR_MAP.blue;
  return (
    <div
      onClick={onClick}
      className={`card-surface p-5 ${onClick ? 'cursor-pointer hover:shadow-md hover:border-blue-300' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide truncate">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900 tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconStyle}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
