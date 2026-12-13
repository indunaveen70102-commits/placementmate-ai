import React, { useMemo, useState } from 'react';
import {
  Plus,
  Sparkles,
  CheckSquare,
  Square,
  Pencil,
  Trash2,
  CalendarCheck2,
  X,
} from 'lucide-react';
import { localRuleBasedAnalyze } from '../utils/api';

const EMPTY_TASK = {
  title: '',
  category: 'Coding',
  goalType: 'daily',
  deadline: new Date().toISOString().slice(0, 10),
  priority: 'Medium',
  completed: false,
};

export default function StudyPlannerPage({
  state,
  metrics,
  onSaveTask,
  onToggleTask,
  onDeleteTask,
  onAddSuggestedTasks,
}) {
  const [goalFilter, setGoalFilter] = useState('all'); // 'all' | 'daily' | 'weekly'
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TASK);
  const [formError, setFormError] = useState('');
  const [suggestMsg, setSuggestMsg] = useState('');

  const dailyTasks = state.studyTasks.filter((t) => t.goalType === 'daily');
  const weeklyTasks = state.studyTasks.filter((t) => t.goalType === 'weekly');

  const dailyPct = dailyTasks.length
    ? Math.round((dailyTasks.filter((t) => t.completed).length / dailyTasks.length) * 100)
    : 0;
  const weeklyPct = weeklyTasks.length
    ? Math.round((weeklyTasks.filter((t) => t.completed).length / weeklyTasks.length) * 100)
    : 0;

  const visibleTasks = useMemo(() => {
    return state.studyTasks.filter((t) => goalFilter === 'all' || t.goalType === goalFilter);
  }, [state.studyTasks, goalFilter]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_TASK, deadline: new Date().toISOString().slice(0, 10) });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({ ...task });
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!form.deadline) {
      setFormError('Deadline date is required.');
      return;
    }
    onSaveTask({
      ...form,
      id: editingId || `st-${Date.now()}`,
      title: form.title.trim(),
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSuggestFromWeakSkills = () => {
    const result = localRuleBasedAnalyze({
      coding_score: metrics.codingScore,
      aptitude_score: metrics.aptitudeScore,
      communication_score: metrics.communicationScore,
      technical_score: metrics.technicalScore,
      mock_interview_score: metrics.mockInterviewScore,
      active_days_last_7: metrics.activeDaysLast7,
      weak_dsa_topics: metrics.weakDsaTopics,
      weak_aptitude_areas: metrics.weakAptitudeAreas,
      target_role: state.profile.targetJobRole,
      target_company: state.profile.targetCompany,
    });
    onAddSuggestedTasks(result.suggested_tasks);
    setSuggestMsg(`Generated ${result.suggested_tasks.length} study tasks based on your weak skills.`);
    setTimeout(() => setSuggestMsg(''), 3500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Personalized Study Planner</h2>
          <p className="text-xs text-slate-500">
            Manage daily and weekly placement goals, deadlines, and auto-suggested tasks from weak areas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleSuggestFromWeakSkills} className="btn-secondary">
            <Sparkles className="w-4 h-4 text-blue-600" /> Auto-Suggest Tasks
          </button>
          <button onClick={openNew} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Goal / Task
          </button>
        </div>
      </div>

      {suggestMsg && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-xs font-semibold text-blue-800">
          {suggestMsg}
        </div>
      )}

      {/* Daily & Weekly Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card-surface p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-navy-900">Daily Goals Progress</span>
            <span className="text-xs font-bold text-blue-700">{dailyPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {dailyTasks.filter((t) => t.completed).length} of {dailyTasks.length} daily goals completed
          </p>
        </div>

        <div className="card-surface p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-navy-900">Weekly Goals Progress</span>
            <span className="text-xs font-bold text-emerald-700">{weeklyPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${weeklyPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {weeklyTasks.filter((t) => t.completed).length} of {weeklyTasks.length} weekly goals completed
          </p>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-navy-900">
                {editingId ? 'Edit Study Task' : 'Create Study Task'}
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Solve 3 Graph BFS/DFS problems"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Goal Type</label>
                  <select
                    className="input-field"
                    value={form.goalType}
                    onChange={(e) => setForm({ ...form, goalType: e.target.value })}
                  >
                    <option value="daily">Daily Goal</option>
                    <option value="weekly">Weekly Goal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Coding">Coding</option>
                    <option value="Aptitude">Aptitude</option>
                    <option value="Communication">Communication</option>
                    <option value="Technical">Technical</option>
                    <option value="Mock Interview">Mock Interview</option>
                    <option value="Consistency">Consistency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    className="input-field"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline *</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tasks List */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-navy-900">Preparation Tasks</h3>
          </div>
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'all', label: 'All' },
              { id: 'daily', label: 'Daily Goals' },
              { id: 'weekly', label: 'Weekly Goals' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setGoalFilter(item.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  goalFilter === item.id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {visibleTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No study tasks in this view. Click &ldquo;Add Goal / Task&rdquo; or &ldquo;Auto-Suggest Tasks&rdquo;.
            </p>
          ) : (
            visibleTasks.map((task) => (
              <div
                key={task.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 rounded-xl transition"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 text-blue-600 hover:text-blue-700 shrink-0"
                    aria-label="Toggle task completion"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-slate-400' : 'text-navy-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {task.category}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 capitalize">
                        {task.goalType}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          task.priority === 'High'
                            ? 'bg-rose-100 text-rose-700'
                            : task.priority === 'Medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[11px] text-slate-400">Due: {task.deadline}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(task)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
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
