import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Plus, Search, Pencil, Trash2, CheckCircle2, Clock, Code2, X } from 'lucide-react';
import { DSA_TOPICS } from '../data/demoData';

const DIFF_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#ef4444',
};

const EMPTY_FORM = {
  name: '',
  topic: 'Arrays',
  difficulty: 'Medium',
  status: 'Completed',
  timeSpentMins: 30,
  notes: '',
  date: new Date().toISOString().slice(0, 10),
};

export default function CodingTrackerPage({ problems, onSaveProblem, onDeleteProblem }) {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return problems
      .filter((p) => {
        if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
        if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
        if (statusFilter !== 'All' && p.status !== statusFilter) return false;
        if (
          search.trim() &&
          !p.name.toLowerCase().includes(search.toLowerCase()) &&
          !(p.notes || '').toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [problems, search, topicFilter, diffFilter, statusFilter]);

  const stats = useMemo(() => {
    const completed = problems.filter((p) => p.status === 'Completed');
    const byTopic = DSA_TOPICS.map((t) => ({
      topic: t,
      short: t.length > 10 ? `${t.slice(0, 9)}…` : t,
      completed: completed.filter((p) => p.topic === t).length,
      total: problems.filter((p) => p.topic === t).length,
    }));
    const byDiff = ['Easy', 'Medium', 'Hard'].map((d) => ({
      name: d,
      value: completed.filter((p) => p.difficulty === d).length,
    }));
    const totalMins = problems.reduce((s, p) => s + Number(p.timeSpentMins || 0), 0);
    return {
      totalSolved: completed.length,
      inProgress: problems.filter((p) => p.status !== 'Completed').length,
      totalMins,
      byTopic,
      byDiff,
    };
  }, [problems]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, date: new Date().toISOString().slice(0, 10) });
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
    if (!form.name.trim()) {
      setFormError('Problem name is required.');
      return;
    }
    const mins = Number(form.timeSpentMins);
    if (Number.isNaN(mins) || mins < 1 || mins > 600) {
      setFormError('Time spent must be between 1 and 600 minutes.');
      return;
    }
    if (!form.date) {
      setFormError('Practice date is required.');
      return;
    }
    onSaveProblem({
      ...form,
      id: editingId || `cp-${Date.now()}`,
      name: form.name.trim(),
      timeSpentMins: mins,
    });
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Coding & DSA Preparation Tracker</h2>
          <p className="text-xs text-slate-500">
            Track problem solving across all 11 core DSA topics, difficulty tiers, and practice notes.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Coding Problem
        </button>
      </div>

      {/* Top Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-surface p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Problems Solved</p>
            <p className="text-2xl font-bold text-navy-900">{stats.totalSolved}</p>
          </div>
        </div>
        <div className="card-surface p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">In Progress / To Revisit</p>
            <p className="text-2xl font-bold text-navy-900">{stats.inProgress}</p>
          </div>
        </div>
        <div className="card-surface p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Coding Practice Time</p>
            <p className="text-2xl font-bold text-navy-900">
              {Math.round((stats.totalMins / 60) * 10) / 10} hrs
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Topic-wise Completed Problems</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byTopic} margin={{ top: 5, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="short"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10, fill: '#475569' }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="completed" name="Solved" fill="#2563eb" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Difficulty-wise Solved</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.byDiff}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {stats.byDiff.map((entry) => (
                    <Cell key={entry.name} fill={DIFF_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs mt-2">
            {stats.byDiff.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: DIFF_COLORS[d.name] }}
                />
                <span className="text-slate-600 font-medium">
                  {d.name}: {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-navy-900">
                {editingId ? 'Edit Coding Problem' : 'Add Coding Problem'}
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Problem Name *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Maximum Subarray (Kadane's Algorithm)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Topic
                  </label>
                  <select
                    className="input-field"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  >
                    {DSA_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Difficulty
                  </label>
                  <select
                    className="input-field"
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Completion Status
                  </label>
                  <select
                    className="input-field"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Needs Revision">Needs Revision</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Spent (mins) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="600"
                    className="input-field"
                    value={form.timeSpentMins}
                    onChange={(e) => setForm({ ...form, timeSpentMins: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Practice Date *
                </label>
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
                  Notes / Approach
                </label>
                <textarea
                  rows="3"
                  className="input-field"
                  placeholder="Key insight, time complexity, edge cases..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Add Problem'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Filter Table */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search problem name or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-field md:w-44"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
          >
            <option value="All">All Topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            className="input-field md:w-36"
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
          >
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select
            className="input-field md:w-40"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-3 pr-3">Problem</th>
                <th className="py-3 px-3">Topic</th>
                <th className="py-3 px-3">Difficulty</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Time</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500 text-sm">
                    No matching coding records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-navy-900">{item.name}</p>
                      {item.notes && (
                        <p className="text-xs text-slate-500 max-w-xs truncate">{item.notes}</p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs font-medium text-slate-700">{item.topic}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          item.difficulty === 'Easy'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.difficulty === 'Medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                          item.status === 'Completed'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">{item.timeSpentMins}m</td>
                    <td className="py-3 px-3 text-xs text-slate-500">{item.date}</td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteProblem(item.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 ml-1"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
