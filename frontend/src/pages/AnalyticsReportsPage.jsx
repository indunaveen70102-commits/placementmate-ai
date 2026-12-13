import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, FileText, FileSpreadsheet, Database } from 'lucide-react';
import {
  exportPerformanceCsv,
  exportPerformancePdf,
  exportJsonBackup,
} from '../utils/exportReports';

export default function AnalyticsReportsPage({ state, metrics }) {
  const [timeframe, setTimeframe] = useState('weekly'); // 'daily' | 'weekly' | 'monthly'

  const timeSeries = useMemo(() => {
    const coding = state.codingProblems || [];
    const apt = state.aptitudeHistory || [];
    const comm = state.communicationLogs || [];
    const mocks = state.mockInterviews || [];

    const allEvents = [
      ...coding.map((c) => ({ date: c.date, hours: Number(c.timeSpentMins || 0) / 60, type: 'coding' })),
      ...apt.map((a) => ({ date: a.date, hours: Number(a.durationMins || 20) / 60, type: 'aptitude' })),
      ...comm.map((c) => ({ date: c.date, hours: Number(c.durationMins || 0) / 60, type: 'communication' })),
      ...mocks.map((m) => ({ date: m.date, hours: 0.75, type: 'interview' })),
    ].filter((e) => e.date);

    if (timeframe === 'daily') {
      return metrics.weeklyActivity.map((d) => ({
        label: `${d.day} (${d.date.slice(5)})`,
        hours: d.hours,
        activities: d.activities,
      }));
    }

    if (timeframe === 'weekly') {
      // Group last 4 weeks
      const weeks = [0, 1, 2, 3].map((w) => {
        const end = new Date();
        end.setDate(end.getDate() - w * 7);
        const start = new Date();
        start.setDate(start.getDate() - (w + 1) * 7 + 1);
        const startIso = start.toISOString().slice(0, 10);
        const endIso = end.toISOString().slice(0, 10);
        const items = allEvents.filter((e) => e.date >= startIso && e.date <= endIso);
        const hrs = Math.round(items.reduce((s, i) => s + i.hours, 0) * 10) / 10;
        return {
          label: w === 0 ? 'This Week' : `${w}w Ago`,
          hours: hrs,
          activities: items.length,
        };
      });
      return weeks.reverse();
    }

    // Monthly grouping
    const monthMap = {};
    allEvents.forEach((ev) => {
      const ym = ev.date.slice(0, 7);
      if (!monthMap[ym]) monthMap[ym] = { label: ym, hours: 0, activities: 0 };
      monthMap[ym].hours += ev.hours;
      monthMap[ym].activities += 1;
    });
    const list = Object.values(monthMap)
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((m) => ({ ...m, hours: Math.round(m.hours * 10) / 10 }));
    return list.length ? list : [{ label: new Date().toISOString().slice(0, 7), hours: 0, activities: 0 }];
  }, [state, metrics.weeklyActivity, timeframe]);

  const moduleBreakdown = [
    { name: 'Coding', score: metrics.codingScore },
    { name: 'Aptitude', score: metrics.aptitudeScore },
    { name: 'Communication', score: metrics.communicationScore },
    { name: 'Technical', score: metrics.technicalScore },
    { name: 'Mock Interview', score: metrics.mockInterviewScore },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Reports &amp; Performance Analytics</h2>
          <p className="text-xs text-slate-500">
            Analyze daily, weekly, and monthly preparation velocity and export CSV, PDF, or JSON reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportPerformanceCsv(state, metrics)}
            className="btn-secondary text-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
          </button>
          <button
            onClick={() => exportPerformancePdf(state, metrics)}
            className="btn-primary text-xs"
          >
            <FileText className="w-4 h-4" /> Export PDF Report
          </button>
          <button
            onClick={() => exportJsonBackup(state)}
            className="btn-secondary text-xs"
          >
            <Database className="w-4 h-4 text-blue-600" /> Export Student JSON
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {moduleBreakdown.map((m) => (
          <div key={m.name} className="card-surface p-4">
            <p className="text-xs text-slate-500 font-medium">{m.name}</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{m.score}%</p>
          </div>
        ))}
      </div>

      {/* Timeframe Chart */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-navy-900">Preparation Hours &amp; Session Volume</h3>
            <p className="text-xs text-slate-500">Total recorded preparation: {metrics.totalHours} hours</p>
          </div>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {['daily', 'weekly', 'monthly'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                  timeframe === tf ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="hours"
                name="Prep Hours"
                stroke="#2563eb"
                fill="#3b82f6"
                fillOpacity={0.2}
              />
              <Area
                type="monotone"
                dataKey="activities"
                name="Sessions Logged"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.15}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Skill Comparison Chart */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-navy-900">Cross-Module Performance Comparison</h3>
          <button
            onClick={() => exportPerformancePdf(state, metrics)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={moduleBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Bar dataKey="score" name="Score (%)" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
