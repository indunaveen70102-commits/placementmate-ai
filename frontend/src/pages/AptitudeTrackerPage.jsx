import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BrainCircuit, Play, Plus, Trash2, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { APTITUDE_CATEGORIES, APTITUDE_QUESTION_BANK } from '../data/demoData';

export default function AptitudeTrackerPage({ history, onAddAttempt, onDeleteAttempt }) {
  const [tab, setTab] = useState('quiz'); // 'quiz' | 'log' | 'history'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Manual score form
  const [manualForm, setManualForm] = useState({
    category: 'Quantitative Aptitude',
    title: '',
    totalQuestions: 20,
    correctAnswers: 15,
    durationMins: 20,
    date: new Date().toISOString().slice(0, 10),
  });
  const [formError, setFormError] = useState('');

  const quizQuestions = useMemo(() => {
    if (selectedCategory === 'All') return APTITUDE_QUESTION_BANK;
    return APTITUDE_QUESTION_BANK.filter((q) => q.category === selectedCategory);
  }, [selectedCategory]);

  const topicPerformance = useMemo(() => {
    return APTITUDE_CATEGORIES.map((cat) => {
      const items = history.filter((h) => h.category === cat);
      const avg =
        items.length === 0
          ? 0
          : Math.round(items.reduce((s, i) => s + Number(i.scorePercent || 0), 0) / items.length);
      return { category: cat, short: cat.split(' ')[0], avgAccuracy: avg, attempts: items.length };
    });
  }, [history]);

  const overallAccuracy = useMemo(() => {
    if (history.length === 0) return 0;
    return Math.round(history.reduce((s, h) => s + Number(h.scorePercent || 0), 0) / history.length);
  }, [history]);

  const handleSubmitQuiz = () => {
    let correct = 0;
    quizQuestions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const pct = Math.round((correct / quizQuestions.length) * 1000) / 10;
    onAddAttempt({
      id: `ah-${Date.now()}`,
      category: selectedCategory === 'All' ? 'Quantitative Aptitude' : selectedCategory,
      title: `${selectedCategory === 'All' ? 'Mixed Aptitude' : selectedCategory} Practice Quiz`,
      totalQuestions: quizQuestions.length,
      correctAnswers: correct,
      scorePercent: pct,
      durationMins: Math.max(5, quizQuestions.length * 2),
      date: new Date().toISOString().slice(0, 10),
      source: 'Practice Quiz',
    });
    setSubmitted(true);
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const total = Number(manualForm.totalQuestions);
    const correct = Number(manualForm.correctAnswers);
    const mins = Number(manualForm.durationMins);
    if (!manualForm.title.trim()) {
      setFormError('Please enter a practice test title.');
      return;
    }
    if (total <= 0 || correct < 0 || correct > total) {
      setFormError('Correct answers must be between 0 and total questions.');
      return;
    }
    setFormError('');
    const pct = Math.round((correct / total) * 1000) / 10;
    onAddAttempt({
      id: `ah-${Date.now()}`,
      category: manualForm.category,
      title: manualForm.title.trim(),
      totalQuestions: total,
      correctAnswers: correct,
      scorePercent: pct,
      durationMins: mins > 0 ? mins : 20,
      date: manualForm.date || new Date().toISOString().slice(0, 10),
      source: 'Manual Log',
    });
    setManualForm({ ...manualForm, title: '' });
    setTab('history');
  };

  const quizScore = useMemo(() => {
    if (!submitted) return null;
    const correct = quizQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    return {
      correct,
      total: quizQuestions.length,
      pct: Math.round((correct / quizQuestions.length) * 1000) / 10,
    };
  }, [submitted, quizQuestions, answers]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Aptitude Preparation Tracker</h2>
          <p className="text-xs text-slate-500">
            Practice Quantitative Aptitude, Logical Reasoning, and Verbal Ability with instant explanations.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1">
          {[
            { id: 'quiz', label: 'Practice Quiz' },
            { id: 'log', label: 'Log Score' },
            { id: 'history', label: `History (${history.length})` },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Topic-wise Accuracy Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Overall Aptitude Accuracy</p>
              <p className="text-2xl font-bold text-navy-900">{overallAccuracy}%</p>
            </div>
          </div>
          <div className="space-y-2.5 pt-2">
            {topicPerformance.map((tp) => (
              <div key={tp.category}>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-700">{tp.category}</span>
                  <span className="text-navy-900 font-bold">{tp.avgAccuracy}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${tp.avgAccuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Topic-wise Average Accuracy (%)</h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="avgAccuracy" name="Accuracy (%)" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tab 1: Interactive Practice Quiz */}
      {tab === 'quiz' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...APTITUDE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    resetQuiz();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    selectedCategory === cat
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {submitted && (
              <button onClick={resetQuiz} className="btn-secondary text-xs">
                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
              </button>
            )}
          </div>

          {quizScore && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-navy-900">
                  Quiz Submitted & Saved to Practice History!
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  You scored {quizScore.correct} out of {quizScore.total} ({quizScore.pct}% accuracy).
                </p>
              </div>
              <span className="text-2xl font-extrabold text-blue-700">{quizScore.pct}%</span>
            </div>
          )}

          <div className="space-y-5">
            {quizQuestions.map((q, idx) => {
              const userChoice = answers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-navy-900">
                      {idx + 1}. {q.question}
                    </p>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                      {q.category}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const chosen = userChoice === optIdx;
                      let btnClass =
                        'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
                      if (submitted) {
                        if (optIdx === q.correctIndex) {
                          btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold';
                        } else if (chosen && optIdx !== q.correctIndex) {
                          btnClass = 'border-rose-400 bg-rose-50 text-rose-700';
                        }
                      } else if (chosen) {
                        btnClass = 'border-blue-600 bg-blue-50 text-blue-800 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers({ ...answers, [q.id]: optIdx })}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${btnClass}`}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div
                      className={`rounded-lg p-3 text-xs flex items-start gap-2 ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="font-semibold">Explanation: </span>
                        {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button onClick={handleSubmitQuiz} className="btn-primary">
                <Play className="w-4 h-4" /> Submit & Calculate Score
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Manual Practice Score Form */}
      {tab === 'log' && (
        <form onSubmit={handleManualSubmit} className="card-surface p-6 max-w-2xl space-y-4">
          <h3 className="text-base font-bold text-navy-900">Add External Practice Test Score</h3>
          {formError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                className="input-field"
                value={manualForm.category}
                onChange={(e) => setManualForm({ ...manualForm, category: e.target.value })}
              >
                {APTITUDE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Test / Set Name *
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Campus Placement Mock #4"
                value={manualForm.title}
                onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correct Answers *
              </label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={manualForm.correctAnswers}
                onChange={(e) => setManualForm({ ...manualForm, correctAnswers: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Questions *
              </label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={manualForm.totalQuestions}
                onChange={(e) => setManualForm({ ...manualForm, totalQuestions: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (mins)
              </label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={manualForm.durationMins}
                onChange={(e) => setManualForm({ ...manualForm, durationMins: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                className="input-field"
                value={manualForm.date}
                onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })}
              />
            </div>
          </div>
          <div className="pt-2">
            <button type="submit" className="btn-primary">
              <Plus className="w-4 h-4" /> Save Aptitude Score
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Practice History */}
      {tab === 'history' && (
        <div className="card-surface p-5">
          <h3 className="text-base font-bold text-navy-900 mb-4">Aptitude Practice History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3 pr-3">Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Score</th>
                  <th className="py-3 px-3">Accuracy</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 pl-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-500">
                      No aptitude attempts recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-semibold text-navy-900">{item.title}</td>
                      <td className="py-3 px-3 text-xs text-slate-700">{item.category}</td>
                      <td className="py-3 px-3 text-xs text-slate-700">
                        {item.correctAnswers}/{item.totalQuestions}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                          {item.scorePercent}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500">{item.source}</td>
                      <td className="py-3 px-3 text-xs text-slate-500">{item.date}</td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          onClick={() => onDeleteAttempt(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
      )}
    </div>
  );
}
