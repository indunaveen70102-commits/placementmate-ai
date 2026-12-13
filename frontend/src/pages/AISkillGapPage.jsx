import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Plus, Cpu, Activity } from 'lucide-react';
import { runSkillGapAnalysis } from '../utils/api';

const STATUS_BADGE = {
  Strong: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Good: 'bg-blue-100 text-blue-800 border-blue-200',
  'Needs Improvement': 'bg-amber-100 text-amber-800 border-amber-200',
  Weak: 'bg-rose-100 text-rose-800 border-rose-200',
};

const BAR_COLOR = {
  Strong: 'bg-emerald-500',
  Good: 'bg-blue-600',
  'Needs Improvement': 'bg-amber-500',
  Weak: 'bg-rose-500',
};

export default function AISkillGapPage({ state, metrics, onAddSuggestedTasks }) {
  const [analysis, setAnalysis] = useState(null);
  const [addedNotice, setAddedNotice] = useState('');

  useEffect(() => {
    let active = true;
    runSkillGapAnalysis({
      coding_score: metrics.codingScore,
      aptitude_score: metrics.aptitudeScore,
      communication_score: metrics.communicationScore,
      technical_score: metrics.technicalScore,
      mock_interview_score: metrics.mockInterviewScore,
      active_days_last_7: metrics.activeDaysLast7,
      weak_dsa_topics: metrics.weakDsaTopics,
      weak_aptitude_areas: metrics.weakAptitudeAreas,
      target_role: state.profile.targetJobRole || 'Software Engineer',
      target_company: state.profile.targetCompany || 'Target Tech Companies',
    }).then((res) => {
      if (active) setAnalysis(res);
    });
    return () => {
      active = false;
    };
  }, [metrics, state.profile]);

  const handleAddAllTasks = () => {
    if (!analysis?.suggested_tasks?.length) return;
    onAddSuggestedTasks(analysis.suggested_tasks);
    setAddedNotice(`Added ${analysis.suggested_tasks.length} recommended tasks to your Study Planner!`);
    setTimeout(() => setAddedNotice(''), 3500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">AI Skill Gap Analyzer</h2>
          <p className="text-xs text-slate-500">
            Transparent rule-based diagnostic engine evaluating your actual placement preparation records.
          </p>
        </div>
        {analysis?.suggested_tasks?.length > 0 && (
          <button onClick={handleAddAllTasks} className="btn-primary">
            <Plus className="w-4 h-4" /> Send Suggestions to Study Planner
          </button>
        )}
      </div>

      {/* Transparency Banner */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-4 flex items-start gap-3">
        <Cpu className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-navy-900 leading-relaxed">
          <span className="font-bold">Rule-Based Intelligence (No Paid API Required): </span>
          {analysis?.engine_note ||
            'Computes skill strengths, weak zones, and preparation consistency directly from your recorded Coding, Aptitude, Communication, Technical, and Mock Interview scores.'}
        </div>
      </div>

      {addedNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {addedNotice}
        </div>
      )}

      {!analysis ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Analyzing your preparation scores...
        </div>
      ) : (
        <>
          {/* Skill Classification Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card-surface p-5 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-navy-900">Pillar-by-Pillar Classification</h3>
                <span className="text-xs font-semibold text-slate-500">
                  Overall Readiness: {analysis.overall_readiness}%
                </span>
              </div>
              <div className="space-y-4">
                {analysis.pillars.map((p) => (
                  <div key={p.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy-900">{p.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-navy-900">{p.score}%</span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            STATUS_BADGE[p.status] || STATUS_BADGE.Good
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          BAR_COLOR[p.status] || 'bg-blue-600'
                        }`}
                        style={{ width: `${p.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Consistency & Summary */}
            <div className="card-surface p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <Activity className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-navy-900">Consistency & Summary</h3>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">7-Day Preparation Consistency</p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-navy-900">
                    {analysis.consistency.active_days_last_7}/7 days
                  </span>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    {analysis.consistency.label}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-bold text-emerald-700">Strong: </span>
                  <span className="text-slate-700">
                    {analysis.summary.strong.length ? analysis.summary.strong.join(', ') : 'None yet (aim for 80%+)'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-blue-700">Good: </span>
                  <span className="text-slate-700">
                    {analysis.summary.good.length ? analysis.summary.good.join(', ') : 'None'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-amber-700">Needs Improvement: </span>
                  <span className="text-slate-700">
                    {analysis.summary.needs_improvement.length
                      ? analysis.summary.needs_improvement.join(', ')
                      : 'None'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-rose-700">Weak: </span>
                  <span className="text-slate-700">
                    {analysis.summary.weak.length ? analysis.summary.weak.join(', ') : 'None'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-navy-900">Personalized Action Plan</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-navy-900">{rec.area}</span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        rec.priority === 'High'
                          ? 'bg-rose-100 text-rose-700'
                          : rec.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {rec.priority} Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{rec.diagnosis}</span>
                  </p>
                  <p className="text-xs font-medium text-navy-900 bg-white border border-slate-200 rounded-lg p-2.5">
                    {rec.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
