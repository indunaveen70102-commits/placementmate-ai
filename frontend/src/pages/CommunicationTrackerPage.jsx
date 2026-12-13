import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { Plus, Pencil, Trash2, MessageSquareText, X } from 'lucide-react';
import { COMMUNICATION_TOPICS } from '../data/demoData';

const EMPTY_LOG = {
  date: new Date().toISOString().slice(0, 10),
  durationMins: 25,
  topic: 'English speaking practice',
  score: 70,
  notes: '',
  improvementAreas: '',
};

export default function CommunicationTrackerPage({ logs, onSaveLog, onDeleteLog }) {
  const [topicFilter, setTopicFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_LOG);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return logs
      .filter((l) => topicFilter === 'All' || l.topic === topicFilter)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [logs, topicFilter]);

  const trendData = useMemo(() => {
    return [...logs]
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .map((l) => ({ date: l.date, score: Number(l.score), topic: l.topic }));
  }, [logs]);

  const categoryData = useMemo(() => {
    return COMMUNICATION_TOPICS.map((t) => {
      const items = logs.filter((l) => l.topic === t);
      const avg =
        items.length === 0
          ? 0
          : Math.round(items.reduce((s, i) => s + Number(i.score || 0), 0) / items.length);
      return { topic: t.replace(' practice', ''), avgScore: avg, sessions: items.length };
    });
  }, [logs]);

  const avgScore = useMemo(() => {
    if (logs.length === 0) return 0;
    return Math.round(logs.reduce((s, l) => s + Number(l.score || 0), 0) / logs.length);
  }, [logs]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_LOG, date: new Date().toISOString().slice(0, 10) });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...item });
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const score = Number(form.score);
    const mins = Number(form.durationMins);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      setFormError('Self-assessment score must be between 0 and 100.');
      return;
    }
    if (Number.isNaN(mins) || mins < 1 || mins > 300) {
      setFormError('Duration must be between 1 and 300 minutes.');
      return;
    }
    if (!form.date) {
      setFormError('Practice date is required.');
      return;
    }
    onSaveLog({
      ...form,
      id: editingId || `cl-${Date.now()}`,
      score,
      durationMins: mins,
    });
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Communication Skill Tracker</h2>
          <p className="text-xs text-slate-500">
            Track speaking fluency, vocabulary, group discussions, presentations, reading, and interview articulation.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-4 h-4" /> Log Practice Session
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-navy-900">Communication Score Progress</h3>
              <p className="text-xs text-slate-500">Average self-assessment: {avgScore}/100</p>
            </div>
            <MessageSquareText className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Score"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Average Score by Module</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="topic"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10, fill: '#475569' }}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="avgScore" name="Avg Score" fill="#2563eb" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-navy-900">
                {editingId ? 'Edit Communication Session' : 'Log Communication Practice'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {formError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Topic / Mode</label>
                <select
                  className="input-field"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                >
                  {COMMUNICATION_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (mins) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="300"
                    className="input-field"
                    value={form.durationMins}
                    onChange={(e) => setForm({ ...form, durationMins: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Self Score (0-100) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="input-field"
                    value={form.score}
                    onChange={(e) => setForm({ ...form, score: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Practice Notes</label>
                <textarea
                  rows="2"
                  className="input-field"
                  placeholder="What did you practice today?"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Improvement Areas
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Pace, filler words, STAR clarity"
                  value={form.improvementAreas}
                  onChange={(e) => setForm({ ...form, improvementAreas: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter & Sessions List */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-navy-900">Practice Sessions</h3>
          <select
            className="input-field sm:w-64"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
          >
            <option value="All">All Communication Topics</option>
            {COMMUNICATION_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">
              No communication sessions logged for this filter.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-navy-900">{item.topic}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                      Score: {item.score}/100
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.durationMins} mins · {item.date}
                    </span>
                  </div>
                  {item.notes && <p className="text-xs text-slate-600">{item.notes}</p>}
                  {item.improvementAreas && (
                    <p className="text-xs text-amber-700 font-medium">
                      Focus next: {item.improvementAreas}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteLog(item.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
