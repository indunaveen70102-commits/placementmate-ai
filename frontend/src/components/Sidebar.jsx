import React from 'react';
import {
  LayoutDashboard,
  UserCircle,
  Code2,
  BrainCircuit,
  MessageSquareText,
  Mic,
  Sparkles,
  CalendarCheck2,
  Building2,
  Sigma,
  TerminalSquare,
  BarChart3,
  GraduationCap,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'profile', label: 'Student Profile', icon: UserCircle, group: 'Overview' },
  { id: 'coding', label: 'Coding & DSA', icon: Code2, group: 'Preparation Trackers' },
  { id: 'aptitude', label: 'Aptitude Tracker', icon: BrainCircuit, group: 'Preparation Trackers' },
  { id: 'communication', label: 'Communication', icon: MessageSquareText, group: 'Preparation Trackers' },
  { id: 'interviews', label: 'Mock Interviews', icon: Mic, group: 'Preparation Trackers' },
  { id: 'ai-analyzer', label: 'AI Skill Gap Analyzer', icon: Sparkles, group: 'Intelligence & Plan' },
  { id: 'planner', label: 'Study Planner', icon: CalendarCheck2, group: 'Intelligence & Plan' },
  { id: 'companies', label: 'Company Prep', icon: Building2, group: 'Intelligence & Plan' },
  { id: 'math-analysis', label: 'Mathematical Analysis', icon: Sigma, group: 'Math & Analytics' },
  { id: 'matlab-demo', label: 'MATLAB Demo', icon: TerminalSquare, group: 'Math & Analytics' },
  { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3, group: 'Math & Analytics' },
];

export default function Sidebar({ activeTab, onSelectTab, mobileOpen, onCloseMobile, profileName }) {
  const groups = ['Overview', 'Preparation Trackers', 'Intelligence & Plan', 'Math & Analytics'];

  const renderLinks = () => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {group}
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-blue-300'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:w-64 xl:w-72 bg-navy-900 text-white border-r border-navy-800 shrink-0 min-h-screen sticky top-0 max-h-screen">
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-950/50">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base tracking-tight text-white truncate">
              PlacementMate AI
            </h1>
            <p className="text-[11px] text-blue-200/80 truncate">
              Smart Placement Companion
            </p>
          </div>
        </div>

        {renderLinks()}

        <div className="p-4 border-t border-white/10 bg-navy-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-xs font-bold text-blue-200">
              {(profileName || 'S').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {profileName || 'Local Student Profile'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">No account required</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-navy-900 text-white flex flex-col h-full shadow-2xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-sm text-white">PlacementMate AI</h1>
                  <p className="text-[11px] text-blue-200">Smart Companion</p>
                </div>
              </div>
              <button
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderLinks()}
          </aside>
        </div>
      )}
    </>
  );
}
