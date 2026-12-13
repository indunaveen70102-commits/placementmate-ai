import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import {
  Clock,
  Code2,
  BrainCircuit,
  MessageSquareText,
  Cpu,
  Mic,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Info,
  RotateCcw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { runSkillGapAnalysis } from '../utils/api';

export default function DashboardPage({
  state,
  metrics,
  onNavigate,
  onResetDemo,
  onStartFresh,
}) {
  const [aiSummary, setAiSummary] = useState(null);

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
      target_company: state.profile.targetCompany || 'Target Companies',
    }).then((res) => {
      if (active) setAiSummary(res);
    });
    return () => {
      active = false;
    };
  }, [
    metrics.codingScore,
    metrics.aptitudeScore,
    metrics.communicationScore,
    metrics.technicalScore,
    metrics.mockInterviewScore,
    metrics.activeDaysLast7,
    state.profile.targetJobRole,
    state.profile.targetCompany,
  ]);

  const studentName = state.profile.name?.trim() || 'Student';
  const targetLine = state.profile.targetCompany
    ? `Preparing for ${state.profile.targetJobRole || 'Software Role'} at ${state.profile.targetCompany}`
    : 'Customize your local student profile to personalize your target roadmap';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Demo Data Notice */}
      {state.isDemoData && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-sm text-navy-900">
              <span className="font-semibold">Demo Data Active:</span> Sample student records are loaded so you can explore charts and analytics immediately. All edits save automatically to your browser.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => onNavigate('profile')} className="btn-secondary text-xs py-1.5 px-3">
              Edit Profile
            </button>
            <button onClick={onStartFresh} className="btn-primary text-xs py-1.5 px-3">
              Start Fresh
            </button>
          </div>
        </div>
      )}

      {/* Welcome Hero & Overall Progress */}
      <div className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-blue-900 text-white p-6 md:p-7 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200">
              <Sparkles className="w-3.5 h-3.5" />
              Your Smart Placement Preparation Companion
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Welcome back, {studentName}
            </h2>
            <p className="text-sm text-blue-100/90">{targetLine}</p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('coding')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition"
              >
                Log Coding Practice <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('ai-analyzer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/15 transition"
              >
                Run AI Skill Gap Analysis
              </button>
              {!state.isDemoData && (
                <button
                  onClick={onResetDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-blue-100 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Load Demo Data
                </button>
              )}
            </div>
          </div>

          {/* Overall Readiness Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 min-w-[240px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                Overall Prep Progress
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-100 font-medium">
                {metrics.activeDaysLast7}/7 active days
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-white">
                {metrics.overallProgress}%
              </span>
              <span className="text-xs text-blue-200">readiness index</span>
            </div>
            <div className="mt-3 h-2.5 w-full rounded-full bg-navy-950/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${metrics.overallProgress}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-blue-100/80">
              {metrics.completedTasksCount} of {metrics.totalTasksCount} planner goals completed
            </p>
          </div>
        </div>
      </div>

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          title="Total Preparation Hours"
          value={`${metrics.totalHours} hrs`}
          subtitle="Across coding, aptitude, comm & mocks"
          icon={Clock}
          color="navy"
          onClick={() => onNavigate('analytics')}
        />
        <StatCard
          title="Coding Questions Solved"
          value={`${metrics.totalSolved}`}
          subtitle={`${metrics.codingScore}% coding readiness score`}
          icon={Code2}
          color="blue"
          onClick={() => onNavigate('coding')}
        />
        <StatCard
          title="Aptitude Performance"
          value={`${metrics.aptitudeScore}%`}
          subtitle={`${state.aptitudeHistory.length} practice sessions logged`}
          icon={BrainCircuit}
          color="indigo"
          onClick={() => onNavigate('aptitude')}
        />
        <StatCard
          title="Communication Score"
          value={`${metrics.communicationScore}%`}
          subtitle={`${state.communicationLogs.length} speaking/GD sessions`}
          icon={MessageSquareText}
          color="emerald"
          onClick={() => onNavigate('communication')}
        />
        <StatCard
          title="Technical Knowledge"
          value={`${metrics.technicalScore}%`}
          subtitle="Core CS + technical mock performance"
          icon={Cpu}
          color="amber"
          onClick={() => onNavigate('interviews')}
        />
        <StatCard
          title="Mock Interview Performance"
          value={`${metrics.mockInterviewScore}%`}
          subtitle={`${state.mockInterviews.length} mock interviews recorded`}
          icon={Mic}
          color="rose"
          onClick={() => onNavigate('interviews')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Preparation Activity */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Weekly Preparation Activity</h3>
              <p className="text-xs text-slate-500">Hours logged over the last 7 days</p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View Reports →
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.weeklyActivity} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} unit="h" />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="hours" name="Hours" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill-wise Performance Radar */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Skill-wise Performance</h3>
              <p className="text-xs text-slate-500">Balanced view across all 5 placement pillars</p>
            </div>
            <button
              onClick={() => onNavigate('math-analysis')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Matrix & PCA →
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={metrics.skillBreakdown}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#334155' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Radar
                  name="Score (%)"
                  dataKey="score"
                  stroke="#1d4ed8"
                  fill="#3b82f6"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities & Personalized Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Recent Activities</h3>
              <p className="text-xs text-slate-500">Latest practice logs across modules</p>
            </div>
          </div>
          {metrics.recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No activity recorded yet. Start by adding a coding problem or aptitude session.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {metrics.recentActivities.map((act) => (
                <div key={act.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-navy-800 mr-2">
                      {act.type}
                    </span>
                    <p className="text-sm font-medium text-slate-800 truncate mt-1">{act.title}</p>
                    <p className="text-xs text-slate-400">{act.date}</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg shrink-0">
                    {act.metric}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Personalized Recommendations */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Personalized Recommendations</h3>
              <p className="text-xs text-slate-500">
                Rule-based insights computed from your actual scores
              </p>
            </div>
            <button
              onClick={() => onNavigate('ai-analyzer')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Full Analysis →
            </button>
          </div>
          {!aiSummary ? (
            <p className="text-sm text-slate-500 py-8 text-center">Computing recommendations...</p>
          ) : (
            <div className="space-y-3">
              {aiSummary.recommendations.slice(0, 4).map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-navy-900">{rec.area}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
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
                    <p className="text-xs text-slate-600 mt-1">{rec.diagnosis}</p>
                    <p className="text-xs text-slate-800 font-medium mt-1">{rec.action}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
