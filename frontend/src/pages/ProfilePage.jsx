import React, { useRef, useState } from 'react';
import {
  UserCircle,
  Save,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { exportJsonBackup } from '../utils/exportReports';
import ConfirmModal from '../components/ConfirmModal';

export default function ProfilePage({
  state,
  onUpdateProfile,
  onUpdateTechScore,
  onImportState,
  onResetDemo,
  onStartFresh,
}) {
  const [form, setForm] = useState(state.profile);
  const [techScore, setTechScore] = useState(state.technicalKnowledgeScore || 0);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmMode, setConfirmMode] = useState(null); // 'reset-demo' | 'clear-all'
  const fileInputRef = useRef(null);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrorMsg('Please enter the student name before saving.');
      return;
    }
    const parsedTech = Number(techScore);
    if (Number.isNaN(parsedTech) || parsedTech < 0 || parsedTech > 100) {
      setErrorMsg('Technical Knowledge Score must be between 0 and 100.');
      return;
    }
    setErrorMsg('');
    onUpdateProfile({ ...form });
    onUpdateTechScore(parsedTech);
    setSavedMsg('Profile saved locally to your browser!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
          throw new Error('Invalid PlacementMate backup JSON file.');
        }
        onImportState(parsed);
        setForm(parsed.profile);
        setTechScore(parsed.technicalKnowledgeScore || 0);
        setSavedMsg('Backup data imported successfully!');
        setErrorMsg('');
      } catch (err) {
        setErrorMsg(err.message || 'Could not parse JSON backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Privacy Banner */}
      <div className="card-surface p-5 bg-gradient-to-r from-navy-900 to-navy-800 text-white border-none">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-blue-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Local Student Profile & Data Privacy</h2>
            <p className="text-xs text-blue-100/90 mt-1 leading-relaxed">
              No login, email, password, or Google authentication is required. Your profile and preparation records are saved strictly inside this browser&apos;s <code className="bg-white/10 px-1.5 py-0.5 rounded">localStorage</code> on this device. Clearing browser storage removes stored data, so use Export Data below anytime for backups.
            </p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="card-surface p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <UserCircle className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-navy-900">Academic & Career Details</h3>
          </div>
          {savedMsg && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> {savedMsg}
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Student Name *
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Aarav Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              College Name
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., National Institute of Technology"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Department
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Computer Science & Engineering"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Branch
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., CSE / IT / ECE"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Semester
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., 7"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Graduation Year
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., 2027"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Company
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Amazon, Google, TCS"
              value={form.targetCompany}
              onChange={(e) => setForm({ ...form, targetCompany: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Job Role
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Software Development Engineer"
              value={form.targetJobRole}
              onChange={(e) => setForm({ ...form, targetJobRole: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Technical Knowledge Self-Rating (0–100%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              className="input-field"
              value={techScore}
              onChange={(e) => setTechScore(e.target.value)}
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Covers OS, DBMS, CN, OOP readiness (0 uses derived score from technical mock interviews).
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" /> Save Profile Locally
          </button>
        </div>
      </form>

      {/* Data Backup, Import & Reset */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-base font-bold text-navy-900">Data Management (Export, Import & Reset)</h3>
        <p className="text-xs text-slate-500">
          Export your complete PlacementMate AI dataset as JSON, import a previous backup, restore realistic demo data, or wipe all records to start fresh.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => exportJsonBackup(state)}
            className="btn-secondary"
          >
            <Download className="w-4 h-4 text-blue-600" /> Export Data (JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary"
          >
            <Upload className="w-4 h-4 text-emerald-600" /> Import Data (JSON)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmMode('reset-demo')}
            className="btn-secondary"
          >
            <RotateCcw className="w-4 h-4 text-amber-600" /> Reset to Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmMode('clear-all')}
            className="btn-danger"
          >
            <Trash2 className="w-4 h-4" /> Clear All & Start Fresh
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmMode === 'reset-demo'}
        title="Restore Demo Data?"
        message="This will replace your current local browser records with the default PlacementMate AI sample dataset."
        confirmLabel="Restore Demo Data"
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => {
          const next = onResetDemo();
          setForm(next.profile);
          setTechScore(next.technicalKnowledgeScore || 0);
          setConfirmMode(null);
          setSavedMsg('Demo data restored.');
        }}
      />

      <ConfirmModal
        open={confirmMode === 'clear-all'}
        title="Clear All Local Data?"
        message="This will permanently erase your local profile, coding logs, aptitude scores, communication sessions, mock interviews, and planner tasks from this browser."
        confirmLabel="Yes, Clear Everything"
        danger
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => {
          const empty = onStartFresh();
          setForm(empty.profile);
          setTechScore(0);
          setConfirmMode(null);
          setSavedMsg('All local data cleared. Ready for a fresh start!');
        }}
      />
    </div>
  );
}
