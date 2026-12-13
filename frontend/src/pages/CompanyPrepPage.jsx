import React, { useMemo, useState } from 'react';
import { Building2, Search, Info, Code2, Cpu, MessageSquare, Brain } from 'lucide-react';
import { COMPANY_PROFILES } from '../data/demoData';

export default function CompanyPrepPage({ targetCompany }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(COMPANY_PROFILES[0].id);

  const categories = ['All', ...new Set(COMPANY_PROFILES.map((c) => c.category))];

  const filtered = useMemo(() => {
    return COMPANY_PROFILES.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (
        search.trim() &&
        !c.name.toLowerCase().includes(search.toLowerCase()) &&
        !c.sampleRoles.some((r) => r.toLowerCase().includes(search.toLowerCase())) &&
        !c.technicalSkills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [search, categoryFilter]);

  const activeCompany =
    filtered.find((c) => c.id === selectedId) || filtered[0] || COMPANY_PROFILES[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Company Preparation Module</h2>
        <p className="text-xs text-slate-500">
          Explore structured preparation guides across top campus recruiters.
        </p>
      </div>

      {/* Required Sample Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-950 leading-relaxed">
          <span className="font-bold">Sample Preparation Profiles:</span> The company roles, skills, and interview topics below are clearly labelled <span className="font-semibold">sample practice requirements</span> for educational guidance. Always verify official company job descriptions, eligibility criteria, and hiring processes directly on official career portals.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search company, role, or skill (e.g., Amazon, Graphs, SQL)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-64"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          No company profiles match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Company List */}
          <div className="space-y-3">
            {filtered.map((comp) => {
              const isSelected = activeCompany.id === comp.id;
              const isTarget =
                targetCompany &&
                comp.name.toLowerCase() === targetCompany.trim().toLowerCase();
              return (
                <button
                  key={comp.id}
                  onClick={() => setSelectedId(comp.id)}
                  className={`w-full text-left card-surface p-4 transition ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/40'
                      : 'hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-navy-900 text-white font-bold text-sm flex items-center justify-center">
                        {comp.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-navy-900">{comp.name}</p>
                        <p className="text-[11px] text-slate-500">{comp.category}</p>
                      </div>
                    </div>
                    {isTarget && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                        Your Target
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detailed Company View */}
          <div className="card-surface p-6 lg:col-span-2 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-navy-900 to-blue-700 text-white flex items-center justify-center font-bold text-lg">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-navy-900">{activeCompany.name}</h3>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Sample Profile
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{activeCompany.category}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Example Job Roles
              </p>
              <div className="flex flex-wrap gap-2">
                {activeCompany.sampleRoles.map((role) => (
                  <span
                    key={role}
                    className="text-xs font-semibold px-3 py-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-100"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <Cpu className="w-4 h-4 text-blue-600" /> Required Technical Skills (Sample)
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                  {activeCompany.technicalSkills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <Code2 className="w-4 h-4 text-emerald-600" /> Common Programming Languages
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCompany.languages.map((lang) => (
                    <span
                      key={lang}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <Brain className="w-4 h-4 text-indigo-600" /> Aptitude Preparation Areas
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                  {activeCompany.aptitudeAreas.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                  <Building2 className="w-4 h-4 text-amber-600" /> Interview Preparation Topics
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                  {activeCompany.interviewTopics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                <MessageSquare className="w-4 h-4 text-blue-600" /> Communication Expectations
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeCompany.communicationExpectations}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
