import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Plus, Pencil, Trash2, Mic, BookOpen, Search, X } from 'lucide-react';
import { INTERVIEW_TYPES, INTERVIEW_QUESTION_BANK } from '../data/demoData';

const EMPTY_MOCK = {
  date: new Date().toISOString().slice(0, 10),
  type: 'Technical interview',
  questionsAsked: '',
  performanceScore: 75,
  confidenceScore: 72,
  feedback: '',
  areasToImprove: '',
};

export default function MockInterviewPage({ interviews, onSaveInterview, onDeleteInterview }) {
  const [tab, setTab] = useState('history'); // 'history' | 'bank'
  const [typeFilter, setTypeFilter] = useState('All');
  const [bankSearch, setBankSearch] = useState('');
  const [showHintId, setShowHintId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_MOCK);
  const [formError, setFormError] = useState('');

  const trendData = useMemo(() => {
    return [...interviews]
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .map((m, i) => ({
        label: `${m.date} (#${i + 1})`,
        performance: Number(m.performanceScore),
        confidence: Number(m.confidenceScore),
      }));
  }, [interviews]);

  const filteredBank = useMemo(() => {
    return INTERVIEW_QUESTION_BANK.filter((q) => {
      if (typeFilter !== 'All' && q.type !== typeFilter) return false;
      if (
        bankSearch.trim() &&
        !q.question.toLowerCase().includes(bankSearch.toLowerCase()) &&
        !q.topic.toLowerCase().includes(bankSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [typeFilter, bankSearch]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_MOCK, date: new Date().toISOString().slice(0, 10) });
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
    const perf = Number(form.performanceScore);
    const conf = Number(form.confidenceScore);
    if (!form.questionsAsked.trim()) {
      setFormError('Please record at least one question asked.');
      return;
    }
    if (perf < 0 || perf > 100 || conf < 0 || conf > 100) {
      setFormError('Performance and Confidence scores must be between 0 and 100.');
      return;
    }
    onSaveInterview({
      ...form,
      id: editingId || `mi-${Date.now()}`,
      performanceScore: perf,
      confidenceScore: conf,
    });
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Mock Interview Module</h2>
          <p className="text-xs text-slate-500">
            Track Technical, HR, Communication, and Problem-Solving assessments plus practice with the Question Bank.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white border border-slate-200 rounded-xl p-1 flex">
            <button
              onClick={() => setTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'history' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Interview History
            </button>
            <button
              onClick={() => setTab('bank')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'bank' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Question Bank
            </button>
          </div>
          <button onClick={openNew} className="btn-primary">
            <Plus className="w-4 h-4" /> Log Mock Interview
          </button>
        </div>
      </div>

      {/* Performance & Confidence Trend */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-navy-900">Interview Performance vs. Confidence Trend</h3>
            <p className="text-xs text-slate-500">Track progress across recorded mock rounds</p>
          </div>
          <Mic className="w-5 h-5 text-blue-600" />
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="performance"
                name="Performance (%)"
                stroke="#2563eb"
                strokeWidth={2.5}
              />
              <Line
                type="monotone"
                dataKey="confidence"
                name="Confidence (%)"
                stroke="#10b981"
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-navy-900">
                {editingId ? 'Edit Mock Interview' : 'Record Mock Interview'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Interview Type
                  </label>
                  <select
                    className="input-field"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {INTERVIEW_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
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
                    Performance Score (0-100) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="input-field"
                    value={form.performanceScore}
                    onChange={(e) => setForm({ ...form, performanceScore: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confidence Score (0-100) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="input-field"
                    value={form.confidenceScore}
                    onChange={(e) => setForm({ ...form, confidenceScore: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Questions Asked *
                </label>
                <textarea
                  rows="2"
                  className="input-field"
                  placeholder="List key questions covered in the mock round..."
                  value={form.questionsAsked}
                  onChange={(e) => setForm({ ...form, questionsAsked: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Feedback</label>
                <textarea
                  rows="2"
                  className="input-field"
                  placeholder="Strengths and interviewer/peer feedback..."
                  value={form.feedback}
                  onChange={(e) => setForm({ ...form, feedback: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Areas to Improve
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Edge cases, time complexity, concise STAR answers"
                  value={form.areasToImprove}
                  onChange={(e) => setForm({ ...form, areasToImprove: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Save Interview'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'history' ? (
        <div className="space-y-3">
          {interviews.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No mock interviews recorded yet.
            </div>
          ) : (
            interviews.map((item) => (
              <div key={item.id} className="card-surface p-5 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-navy-900">{item.type}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                      Perf: {item.performanceScore}%
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                      Confidence: {item.confidenceScore}%
                    </span>
                    <span className="text-xs text-slate-400">{item.date}</span>
                  </div>
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Questions:</span> {item.questionsAsked}
                  </p>
                  {item.feedback && (
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold">Feedback:</span> {item.feedback}
                    </p>
                  )}
                  {item.areasToImprove && (
                    <p className="text-xs text-amber-700 font-medium">
                      To Improve: {item.areasToImprove}
                    </p>
                  )}
                </div>
                <div className="flex items-start gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteInterview(item.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="card-surface p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                className="input-field pl-9"
                placeholder="Search sample Technical & HR questions..."
                value={bankSearch}
                onChange={(e) => setBankSearch(e.target.value)}
              />
            </div>
            <select
              className="input-field sm:w-56"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Interview Types</option>
              {INTERVIEW_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBank.map((q) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-navy-50 text-navy-800">
                    {q.type}
                  </span>
                  <span className="text-[11px] text-slate-500">{q.topic}</span>
                </div>
                <p className="text-sm font-semibold text-navy-900">{q.question}</p>
                <button
                  type="button"
                  onClick={() => setShowHintId(showHintId === q.id ? null : q.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {showHintId === q.id ? 'Hide Answer Approach' : 'Show Answer Approach'}
                </button>
                {showHintId === q.id && (
                  <p className="text-xs text-slate-600 bg-blue-50/70 border border-blue-100 rounded-lg p-2.5">
                    {q.hint}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
