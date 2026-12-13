import React, { useEffect, useMemo, useState } from 'react';
import { Menu, Server, GraduationCap } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar';
import ConfirmModal from './components/ConfirmModal';
import {
  loadAppState,
  saveAppState,
  resetToDemoState,
  resetToEmptyState,
  computeDashboardMetrics,
} from './utils/storage';
import { checkBackendHealth } from './utils/api';

import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import CodingTrackerPage from './pages/CodingTrackerPage';
import AptitudeTrackerPage from './pages/AptitudeTrackerPage';
import CommunicationTrackerPage from './pages/CommunicationTrackerPage';
import MockInterviewPage from './pages/MockInterviewPage';
import AISkillGapPage from './pages/AISkillGapPage';
import StudyPlannerPage from './pages/StudyPlannerPage';
import CompanyPrepPage from './pages/CompanyPrepPage';
import MathAnalysisPage from './pages/MathAnalysisPage';
import MatlabDemoPage from './pages/MatlabDemoPage';
import AnalyticsReportsPage from './pages/AnalyticsReportsPage';

export default function App() {
  const [state, setState] = useState(() => loadAppState());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null);
  const [confirmStartFresh, setConfirmStartFresh] = useState(false);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    checkBackendHealth()
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const updateState = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  };

  // Profile handlers
  const handleUpdateProfile = (profile) =>
    updateState((prev) => ({ ...prev, isDemoData: false, profile }));

  const handleUpdateTechScore = (score) =>
    updateState((prev) => ({ ...prev, technicalKnowledgeScore: score }));

  const handleImportState = (imported) => {
    updateState({ ...imported, isDemoData: false });
  };

  const handleResetDemo = () => {
    const demo = resetToDemoState();
    setState(demo);
    return demo;
  };

  const handleStartFresh = () => {
    const empty = resetToEmptyState();
    setState(empty);
    setConfirmStartFresh(false);
    return empty;
  };

  // Coding CRUD
  const handleSaveProblem = (item) => {
    updateState((prev) => {
      const exists = prev.codingProblems.some((p) => p.id === item.id);
      const codingProblems = exists
        ? prev.codingProblems.map((p) => (p.id === item.id ? item : p))
        : [item, ...prev.codingProblems];
      return { ...prev, codingProblems };
    });
  };

  const handleDeleteProblem = (id) => {
    updateState((prev) => ({
      ...prev,
      codingProblems: prev.codingProblems.filter((p) => p.id !== id),
    }));
  };

  // Aptitude CRUD
  const handleAddAptitudeAttempt = (attempt) => {
    updateState((prev) => ({
      ...prev,
      aptitudeHistory: [attempt, ...prev.aptitudeHistory],
    }));
  };

  const handleDeleteAptitudeAttempt = (id) => {
    updateState((prev) => ({
      ...prev,
      aptitudeHistory: prev.aptitudeHistory.filter((a) => a.id !== id),
    }));
  };

  // Communication CRUD
  const handleSaveCommLog = (log) => {
    updateState((prev) => {
      const exists = prev.communicationLogs.some((c) => c.id === log.id);
      const communicationLogs = exists
        ? prev.communicationLogs.map((c) => (c.id === log.id ? log : c))
        : [log, ...prev.communicationLogs];
      return { ...prev, communicationLogs };
    });
  };

  const handleDeleteCommLog = (id) => {
    updateState((prev) => ({
      ...prev,
      communicationLogs: prev.communicationLogs.filter((c) => c.id !== id),
    }));
  };

  // Mock Interview CRUD
  const handleSaveInterview = (item) => {
    updateState((prev) => {
      const exists = prev.mockInterviews.some((m) => m.id === item.id);
      const mockInterviews = exists
        ? prev.mockInterviews.map((m) => (m.id === item.id ? item : m))
        : [item, ...prev.mockInterviews];
      return { ...prev, mockInterviews };
    });
  };

  const handleDeleteInterview = (id) => {
    updateState((prev) => ({
      ...prev,
      mockInterviews: prev.mockInterviews.filter((m) => m.id !== id),
    }));
  };

  // Study Planner CRUD
  const handleSaveTask = (task) => {
    updateState((prev) => {
      const exists = prev.studyTasks.some((t) => t.id === task.id);
      const studyTasks = exists
        ? prev.studyTasks.map((t) => (t.id === task.id ? task : t))
        : [task, ...prev.studyTasks];
      return { ...prev, studyTasks };
    });
  };

  const handleToggleTask = (id) => {
    updateState((prev) => ({
      ...prev,
      studyTasks: prev.studyTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTask = (id) => {
    updateState((prev) => ({
      ...prev,
      studyTasks: prev.studyTasks.filter((t) => t.id !== id),
    }));
  };

  const handleAddSuggestedTasks = (suggested) => {
    const today = new Date();
    const deadlineDate = new Date(today);
    deadlineDate.setDate(today.getDate() + 3);
    const defaultDeadline = deadlineDate.toISOString().slice(0, 10);

    updateState((prev) => {
      const existingTitles = new Set(prev.studyTasks.map((t) => t.title.toLowerCase()));
      const additions = suggested
        .filter((s) => !existingTitles.has(s.title.toLowerCase()))
        .map((s, idx) => ({
          id: `st-ai-${Date.now()}-${idx}`,
          title: s.title,
          category: s.category || 'Coding',
          goalType: s.goal_type || 'daily',
          deadline: defaultDeadline,
          priority: s.priority || 'Medium',
          completed: false,
        }));
      return { ...prev, studyTasks: [...additions, ...prev.studyTasks] };
    });
  };

  // Math Student Records
  const handleUpdateMathData = (mathStudentRecords, mathSkillColumns) => {
    updateState((prev) => ({
      ...prev,
      mathStudentRecords,
      mathSkillColumns,
    }));
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        profileName={state.profile.name}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-navy-900 truncate">
                {activeNav.label}
              </h2>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                PlacementMate AI — Your Smart Placement Preparation Companion
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                backendOnline === true
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : backendOnline === false
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
              title="Python FastAPI + NumPy Mathematical Engine Status"
            >
              <Server className="w-3 h-3" />
              {backendOnline === true
                ? 'Python Math API Online'
                : backendOnline === false
                ? 'Math API Offline'
                : 'Checking API...'}
            </span>

            <button
              onClick={() => setActiveTab('profile')}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-navy-900 transition"
            >
              {state.profile.name?.trim() || 'Set Profile'}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage
              state={state}
              metrics={metrics}
              onNavigate={setActiveTab}
              onResetDemo={handleResetDemo}
              onStartFresh={() => setConfirmStartFresh(true)}
            />
          )}
          {activeTab === 'profile' && (
            <ProfilePage
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onUpdateTechScore={handleUpdateTechScore}
              onImportState={handleImportState}
              onResetDemo={handleResetDemo}
              onStartFresh={handleStartFresh}
            />
          )}
          {activeTab === 'coding' && (
            <CodingTrackerPage
              problems={state.codingProblems}
              onSaveProblem={handleSaveProblem}
              onDeleteProblem={handleDeleteProblem}
            />
          )}
          {activeTab === 'aptitude' && (
            <AptitudeTrackerPage
              history={state.aptitudeHistory}
              onAddAttempt={handleAddAptitudeAttempt}
              onDeleteAttempt={handleDeleteAptitudeAttempt}
            />
          )}
          {activeTab === 'communication' && (
            <CommunicationTrackerPage
              logs={state.communicationLogs}
              onSaveLog={handleSaveCommLog}
              onDeleteLog={handleDeleteCommLog}
            />
          )}
          {activeTab === 'interviews' && (
            <MockInterviewPage
              interviews={state.mockInterviews}
              onSaveInterview={handleSaveInterview}
              onDeleteInterview={handleDeleteInterview}
            />
          )}
          {activeTab === 'ai-analyzer' && (
            <AISkillGapPage
              state={state}
              metrics={metrics}
              onAddSuggestedTasks={(tasks) => {
                handleAddSuggestedTasks(tasks);
              }}
            />
          )}
          {activeTab === 'planner' && (
            <StudyPlannerPage
              state={state}
              metrics={metrics}
              onSaveTask={handleSaveTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onAddSuggestedTasks={handleAddSuggestedTasks}
            />
          )}
          {activeTab === 'companies' && (
            <CompanyPrepPage targetCompany={state.profile.targetCompany} />
          )}
          {activeTab === 'math-analysis' && (
            <MathAnalysisPage
              state={state}
              metrics={metrics}
              onUpdateMathData={handleUpdateMathData}
            />
          )}
          {activeTab === 'matlab-demo' && <MatlabDemoPage />}
          {activeTab === 'analytics' && (
            <AnalyticsReportsPage state={state} metrics={metrics} />
          )}
        </main>
      </div>

      <ConfirmModal
        open={confirmStartFresh}
        title="Start Fresh Without Demo Data?"
        message="This will clear the preloaded sample records so you can enter your own preparation data from scratch. You can reload demo data anytime from Student Profile."
        confirmLabel="Clear & Start Fresh"
        danger
        onCancel={() => setConfirmStartFresh(false)}
        onConfirm={handleStartFresh}
      />
    </div>
  );
}
