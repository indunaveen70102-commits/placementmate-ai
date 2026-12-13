import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from 'recharts';
import { Sigma, Plus, Trash2, Play, Calculator, AlertTriangle, UserPlus } from 'lucide-react';
import { runMatrixOperation, runEigenAnalysis, runPcaAnalysis } from '../utils/api';

function MatrixDisplay({ title, matrix, rowLabels, colLabels }) {
  if (!matrix || matrix.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 overflow-x-auto">
      {title && <p className="text-xs font-bold text-navy-900 mb-2">{title}</p>}
      <table className="font-mono text-xs border-collapse">
        {colLabels && (
          <thead>
            <tr>
              {rowLabels && <th className="pr-3 pb-1.5 text-left text-slate-400"></th>}
              {colLabels.map((c, idx) => (
                <th key={idx} className="px-2.5 pb-1.5 text-center text-blue-700 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {matrix.map((row, rIdx) => (
            <tr key={rIdx}>
              {rowLabels && (
                <td className="pr-3 py-1 text-slate-600 font-sans font-semibold whitespace-nowrap">
                  {rowLabels[rIdx]}
                </td>
              )}
              {row.map((val, cIdx) => (
                <td
                  key={cIdx}
                  className="px-2.5 py-1 text-center bg-white border border-slate-200 text-navy-900 font-semibold"
                >
                  {val === null || val === '' ? '—' : val}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SCATTER_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#7c3aed', '#ef4444', '#0891b2'];

export default function MathAnalysisPage({
  state,
  metrics,
  onUpdateMathData,
}) {
  const [activeTab, setActiveTab] = useState('matrix'); // 'matrix' | 'operations' | 'eigen' | 'pca'

  // Tab A: Student Matrix state
  const students = state.mathStudentRecords || [];
  const skillCols = state.mathSkillColumns || ['Coding', 'Aptitude', 'Communication'];
  const [newStudentName, setNewStudentName] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [studentError, setStudentError] = useState('');

  // Tab B: Matrix Operations state
  const [opType, setOpType] = useState('add');
  const [matA, setMatA] = useState([
    [90, 80, 70],
    [85, 90, 85],
    [50, 60, 45],
  ]);
  const [matB, setMatB] = useState([
    [5, 10, 5],
    [5, 0, 5],
    [10, 5, 15],
  ]);
  const [opResult, setOpResult] = useState(null);
  const [opError, setOpError] = useState('');
  const [opLoading, setOpLoading] = useState(false);

  // Tab C: Eigenvalues & Eigenvectors state
  const [eigenMatrix, setEigenMatrix] = useState([
    [1, 0.8],
    [0.8, 1],
  ]);
  const [eigenResult, setEigenResult] = useState(null);
  const [eigenError, setEigenError] = useState('');
  const [eigenLoading, setEigenLoading] = useState(false);

  // Tab D: PCA state
  const [pcaResult, setPcaResult] = useState(null);
  const [pcaError, setPcaError] = useState('');
  const [pcaLoading, setPcaLoading] = useState(false);

  // --- Handlers for Tab A (Student Matrix) ---
  const handleScoreChange = (studentId, skill, value) => {
    const updated = students.map((s) => {
      if (s.id !== studentId) return s;
      const parsed = value === '' ? null : Number(value);
      return {
        ...s,
        scores: { ...s.scores, [skill]: Number.isNaN(parsed) ? null : parsed },
      };
    });
    onUpdateMathData(updated, skillCols);
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudentName.trim()) {
      setStudentError('Enter a student name.');
      return;
    }
    setStudentError('');
    const initialScores = {};
    skillCols.forEach((col) => {
      initialScores[col] = 70;
    });
    const next = [
      ...students,
      { id: `ms-${Date.now()}`, name: newStudentName.trim(), scores: initialScores },
    ];
    onUpdateMathData(next, skillCols);
    setNewStudentName('');
  };

  const handleDeleteStudent = (id) => {
    onUpdateMathData(
      students.filter((s) => s.id !== id),
      skillCols
    );
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const cleaned = newSkillName.trim();
    if (!cleaned) return;
    if (skillCols.includes(cleaned)) {
      setStudentError('That skill column already exists.');
      return;
    }
    setStudentError('');
    const nextCols = [...skillCols, cleaned];
    const nextStudents = students.map((s) => ({
      ...s,
      scores: { ...s.scores, [cleaned]: 70 },
    }));
    onUpdateMathData(nextStudents, nextCols);
    setNewSkillName('');
  };

  const handleRemoveSkill = (col) => {
    if (skillCols.length <= 2) {
      setStudentError('Keep at least 2 skill columns for matrix and PCA analysis.');
      return;
    }
    setStudentError('');
    const nextCols = skillCols.filter((c) => c !== col);
    onUpdateMathData(students, nextCols);
  };

  const handleSyncMyScores = () => {
    const label = state.profile.name?.trim() ? `${state.profile.name.trim()} (You)` : 'My Current Scores';
    const myScores = {};
    skillCols.forEach((col) => {
      const lower = col.toLowerCase();
      if (lower.includes('cod')) myScores[col] = metrics.codingScore;
      else if (lower.includes('apt')) myScores[col] = metrics.aptitudeScore;
      else if (lower.includes('comm')) myScores[col] = metrics.communicationScore;
      else if (lower.includes('tech')) myScores[col] = metrics.technicalScore;
      else if (lower.includes('mock') || lower.includes('int')) myScores[col] = metrics.mockInterviewScore;
      else myScores[col] = metrics.overallProgress;
    });
    const existingIdx = students.findIndex((s) => s.id === 'ms-me');
    const nextStudents =
      existingIdx >= 0
        ? students.map((s, idx) => (idx === existingIdx ? { ...s, name: label, scores: myScores } : s))
        : [{ id: 'ms-me', name: label, scores: myScores }, ...students];
    onUpdateMathData(nextStudents, skillCols);
  };

  // --- Handlers for Tab B (Matrix Operations) ---
  const resizeMatrix = (setter, mat, newRows, newCols) => {
    const r = Math.max(1, Math.min(5, newRows));
    const c = Math.max(1, Math.min(5, newCols));
    const next = Array.from({ length: r }, (_, i) =>
      Array.from({ length: c }, (_, j) => (mat[i]?.[j] !== undefined ? mat[i][j] : 0))
    );
    setter(next);
  };

  const handleRunOperation = async () => {
    setOpError('');
    setOpLoading(true);
    try {
      const res = await runMatrixOperation(
        opType,
        matA.map((r) => r.map(Number)),
        matB.map((r) => r.map(Number))
      );
      setOpResult(res);
    } catch (err) {
      setOpResult(null);
      setOpError(err.message);
    } finally {
      setOpLoading(false);
    }
  };

  const loadMultiplyPreset = () => {
    setOpType('multiply');
    setMatA([
      [90, 80, 70],
      [85, 90, 85],
      [50, 60, 45],
    ]);
    setMatB([
      [0.5],
      [0.3],
      [0.2],
    ]);
    setOpError('');
    setOpResult(null);
  };

  // --- Handlers for Tab C (Eigenvalues & Eigenvectors) ---
  const resizeEigenMatrix = (n) => {
    const size = Math.max(2, Math.min(5, n));
    const next = Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) =>
        eigenMatrix[i]?.[j] !== undefined ? eigenMatrix[i][j] : i === j ? 1 : 0
      )
    );
    setEigenMatrix(next);
    setEigenResult(null);
    setEigenError('');
  };

  const handleRunEigen = async () => {
    setEigenError('');
    setEigenLoading(true);
    try {
      const res = await runEigenAnalysis(eigenMatrix.map((r) => r.map(Number)));
      setEigenResult(res);
    } catch (err) {
      setEigenResult(null);
      setEigenError(err.message);
    } finally {
      setEigenLoading(false);
    }
  };

  // --- Handlers for Tab D (PCA) ---
  const handleRunPca = async () => {
    setPcaError('');
    setPcaLoading(true);
    try {
      const studentNames = students.map((s) => s.name);
      const scoresMatrix = students.map((s) =>
        skillCols.map((col) => {
          const val = s.scores?.[col];
          return val === '' || val === undefined || val === null ? null : Number(val);
        })
      );
      const res = await runPcaAnalysis(studentNames, skillCols, scoresMatrix);
      setPcaResult(res);
    } catch (err) {
      setPcaResult(null);
      setPcaError(err.message);
    } finally {
      setPcaLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Title & Syllabus Scope */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">
            MATHEMATICAL PERFORMANCE ANALYSIS
          </h2>
          <p className="text-xs text-slate-500">
            Powered by Python &amp; NumPy / Scikit-learn — strictly built around{' '}
            <span className="font-semibold text-navy-800">
              1. Matrices, 2. Eigenvalues, and 3. Eigenvectors
            </span>{' '}
            (with PCA as an applied use of eigenvalues and eigenvectors).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-xl">
          {[
            { id: 'matrix', label: 'A. Matrix Data' },
            { id: 'operations', label: 'B. Matrix Operations' },
            { id: 'eigen', label: 'C. Eigenvalues & Vectors' },
            { id: 'pca', label: 'D. PCA Application' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Core Syllabus Concept Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-surface p-4 border-l-4 border-l-blue-600">
          <p className="text-xs font-bold uppercase text-blue-700">Concept 1 · Matrices</p>
          <p className="text-xs text-slate-600 mt-1">
            Structured rectangular tables of numbers where rows represent students and columns represent skill scores.
          </p>
        </div>
        <div className="card-surface p-4 border-l-4 border-l-indigo-600">
          <p className="text-xs font-bold uppercase text-indigo-700">Concept 2 · Eigenvalues (λ)</p>
          <p className="text-xs text-slate-600 mt-1">
            Scalar multipliers showing how much variance or stretch occurs along a principal skill direction.
          </p>
        </div>
        <div className="card-surface p-4 border-l-4 border-l-emerald-600">
          <p className="text-xs font-bold uppercase text-emerald-700">Concept 3 · Eigenvectors (v)</p>
          <p className="text-xs text-slate-600 mt-1">
            Special directions that do not rotate under a matrix transformation: <code className="font-mono font-bold">Av = λv</code>.
          </p>
        </div>
      </div>

      {/* TAB A: MATRIX ANALYSIS */}
      {activeTab === 'matrix' && (
        <div className="space-y-6">
          <div className="card-surface p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-navy-900">
                  Student Performance Matrix Representation
                </h3>
                <p className="text-xs text-slate-500">
                  Rows represent students, columns represent skills, and each cell represents a performance score (0–100).
                </p>
              </div>
              <button onClick={handleSyncMyScores} className="btn-secondary text-xs">
                <UserPlus className="w-4 h-4 text-blue-600" /> Import My Current Scores
              </button>
            </div>

            {studentError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
                {studentError}
              </div>
            )}

            {/* Editable Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-3">Student (Row)</th>
                    {skillCols.map((col) => (
                      <th key={col} className="py-2.5 px-2 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="text-navy-900">{col}</span>
                          {skillCols.length > 2 && (
                            <button
                              onClick={() => handleRemoveSkill(col)}
                              className="text-slate-400 hover:text-rose-600"
                              title={`Remove ${col}`}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="py-2.5 pl-2 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((st) => (
                    <tr key={st.id}>
                      <td className="py-2.5 pr-3 font-semibold text-navy-900 whitespace-nowrap">
                        {st.name}
                      </td>
                      {skillCols.map((col) => (
                        <td key={col} className="py-2 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            className="w-20 text-center rounded-lg border border-slate-200 px-2 py-1 text-xs font-mono focus:border-blue-500 focus:outline-none"
                            value={st.scores?.[col] ?? ''}
                            onChange={(e) => handleScoreChange(st.id, col, e.target.value)}
                          />
                        </td>
                      ))}
                      <td className="py-2 pl-2 text-right">
                        <button
                          onClick={() => handleDeleteStudent(st.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add Student & Add Skill Forms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <form onSubmit={handleAddStudent} className="flex gap-2">
                <input
                  type="text"
                  className="input-field"
                  placeholder="New student name (e.g., Student F)"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                />
                <button type="submit" className="btn-primary shrink-0">
                  <Plus className="w-4 h-4" /> Add Student
                </button>
              </form>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  className="input-field"
                  placeholder="New skill column (e.g., Mock Interview)"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                />
                <button type="submit" className="btn-secondary shrink-0">
                  <Plus className="w-4 h-4" /> Add Skill
                </button>
              </form>
            </div>

            {/* Resulting Matrix A Preview */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-navy-900">
                Resulting Matrix A ({students.length} × {skillCols.length}):
              </p>
              <MatrixDisplay
                matrix={students.map((s) => skillCols.map((c) => s.scores?.[c] ?? null))}
                rowLabels={students.map((s) => s.name)}
                colLabels={skillCols}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB B: MATRIX OPERATIONS */}
      {activeTab === 'operations' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Matrix Addition, Subtraction &amp; Multiplication
              </h3>
              <p className="text-xs text-slate-500">
                Edit Matrix A and Matrix B below and compute exact results via Python &amp; NumPy.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={loadMultiplyPreset} className="btn-secondary text-xs">
                Load Weighted Multiplication Example
              </button>
              <button onClick={handleRunOperation} disabled={opLoading} className="btn-primary text-xs">
                <Calculator className="w-4 h-4" /> {opLoading ? 'Computing...' : 'Compute Result'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'add', label: 'Addition (A + B)' },
              { id: 'subtract', label: 'Subtraction (A - B)' },
              { id: 'multiply', label: 'Multiplication (A × B)' },
            ].map((op) => (
              <button
                key={op.id}
                onClick={() => setOpType(op.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  opType === op.id
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>

          {/* Input Matrix Editors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { label: 'Matrix A', mat: matA, setter: setMatA },
              { label: 'Matrix B', mat: matB, setter: setMatB },
            ].map(({ label, mat, setter }) => (
              <div key={label} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900">
                    {label} ({mat.length}×{mat[0].length})
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <label className="text-slate-500">Rows:</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={mat.length}
                      onChange={(e) =>
                        resizeMatrix(setter, mat, Number(e.target.value), mat[0].length)
                      }
                      className="w-12 rounded border border-slate-200 px-1.5 py-0.5 text-center bg-white"
                    />
                    <label className="text-slate-500">Cols:</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={mat[0].length}
                      onChange={(e) =>
                        resizeMatrix(setter, mat, mat.length, Number(e.target.value))
                      }
                      className="w-12 rounded border border-slate-200 px-1.5 py-0.5 text-center bg-white"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="border-collapse">
                    <tbody>
                      {mat.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((val, cIdx) => (
                            <td key={cIdx} className="p-1">
                              <input
                                type="number"
                                step="any"
                                value={val}
                                onChange={(e) => {
                                  const next = mat.map((r, ri) =>
                                    r.map((cell, ci) =>
                                      ri === rIdx && ci === cIdx ? e.target.value : cell
                                    )
                                  );
                                  setter(next);
                                }}
                                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs focus:border-blue-500 focus:outline-none"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {opError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700 font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {opError}
            </div>
          )}

          {opResult && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-navy-900">
                  {opResult.operation} Result ({opResult.dimensions.result[0]}×
                  {opResult.dimensions.result[1]})
                </h4>
                <span className="text-xs font-mono bg-white border border-blue-200 px-2.5 py-1 rounded-lg text-blue-700">
                  A {opResult.symbol} B = C
                </span>
              </div>
              <p className="text-xs text-slate-700">{opResult.explanation}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MatrixDisplay title="Input Matrix A" matrix={opResult.matrix_a} />
                <MatrixDisplay title="Input Matrix B" matrix={opResult.matrix_b} />
                <MatrixDisplay title="Result Matrix C" matrix={opResult.result} />
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs font-bold text-navy-900 mb-1.5">Step-by-Step Sample Calculations</p>
                <div className="font-mono text-xs text-slate-700 space-y-1">
                  {opResult.steps.map((s, idx) => (
                    <div key={idx}>{s}</div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB C: EIGENVALUES & EIGENVECTORS */}
      {activeTab === 'eigen' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Eigenvalues (λ) &amp; Eigenvectors (v) Calculator
              </h3>
              <p className="text-xs text-slate-500">
                Solves <code className="font-mono font-bold">Av = λv</code> for any square matrix using NumPy.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                className="input-field w-32 text-xs"
                value={eigenMatrix.length}
                onChange={(e) => resizeEigenMatrix(Number(e.target.value))}
              >
                <option value={2}>2 × 2 Matrix</option>
                <option value={3}>3 × 3 Matrix</option>
                <option value={4}>4 × 4 Matrix</option>
              </select>
              <button
                onClick={() => {
                  setEigenMatrix([
                    [1, 0.8],
                    [0.8, 1],
                  ]);
                  setEigenResult(null);
                  setEigenError('');
                }}
                className="btn-secondary text-xs"
              >
                Correlation Example
              </button>
              <button onClick={handleRunEigen} disabled={eigenLoading} className="btn-primary text-xs">
                <Play className="w-4 h-4" /> {eigenLoading ? 'Calculating...' : 'Compute Eigenpairs'}
              </button>
            </div>
          </div>

          {/* Square Matrix Editor */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 inline-block">
            <p className="text-xs font-bold text-navy-900 mb-2">
              Square Matrix A ({eigenMatrix.length}×{eigenMatrix.length}):
            </p>
            <table className="border-collapse">
              <tbody>
                {eigenMatrix.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((val, cIdx) => (
                      <td key={cIdx} className="p-1">
                        <input
                          type="number"
                          step="any"
                          value={val}
                          onChange={(e) => {
                            const next = eigenMatrix.map((r, ri) =>
                              r.map((cell, ci) =>
                                ri === rIdx && ci === cIdx ? e.target.value : cell
                              )
                            );
                            setEigenMatrix(next);
                          }}
                          className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center font-mono text-xs focus:border-blue-500 focus:outline-none"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {eigenError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700 font-medium">
              {eigenError}
            </div>
          )}

          {eigenResult && (
            <div className="space-y-4">
              <div className="rounded-xl bg-navy-900 text-white p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-bold text-blue-300">Formula: {eigenResult.formula}</p>
                  <p className="mt-1 text-slate-200">{eigenResult.explanations.relation}</p>
                </div>
                <div>
                  <p className="font-bold text-blue-300">What is an Eigenvalue (λ)?</p>
                  <p className="mt-1 text-slate-200">{eigenResult.explanations.eigenvalue}</p>
                </div>
                <div>
                  <p className="font-bold text-blue-300">What is an Eigenvector (v)?</p>
                  <p className="mt-1 text-slate-200">{eigenResult.explanations.eigenvector}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {eigenResult.pairs.map((pair) => (
                  <div key={pair.index} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-navy-900">
                        Eigenpair #{pair.index}
                      </span>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800">
                        λ{pair.index} = {pair.eigenvalue_display}
                      </span>
                    </div>
                    <div className="font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1">
                      <div>
                        <span className="text-slate-500">v{pair.index} = </span>
                        [{pair.eigenvector_display.join(', ')}]
                      </div>
                      <div>
                        <span className="text-slate-500">A × v = </span>
                        [{pair.av_result.join(', ')}]
                      </div>
                      <div>
                        <span className="text-slate-500">λ × v = </span>
                        [{pair.lambda_v_result.join(', ')}]
                      </div>
                      <div className="text-emerald-700">
                        Verification ||Av - λv|| = {pair.verification_error}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{pair.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB D: PCA APPLICATION */}
      {activeTab === 'pca' && (
        <div className="space-y-6">
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-navy-900">
                  PCA Application (Using Matrices, Eigenvalues &amp; Eigenvectors)
                </h3>
                <p className="text-xs text-slate-500">
                  Runs directly on your {students.length} student records from Tab A using Python NumPy &amp; Scikit-learn.
                </p>
              </div>
              <button onClick={handleRunPca} disabled={pcaLoading} className="btn-primary">
                <Sigma className="w-4 h-4" /> {pcaLoading ? 'Running PCA...' : 'Run PCA on Student Data'}
              </button>
            </div>

            {pcaError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 font-medium flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Cannot Run PCA:</p>
                  <p className="mt-0.5">{pcaError}</p>
                </div>
              </div>
            )}

            {!pcaResult && !pcaError && (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                Click <span className="font-semibold text-navy-900">&ldquo;Run PCA on Student Data&rdquo;</span> above to standardize your student score matrix, calculate the covariance matrix, extract eigenvalues &amp; eigenvectors, and plot 2D student performance variation.
              </div>
            )}

            {pcaResult && (
              <div className="space-y-6">
                {pcaResult.students_excluded?.length > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                    <span className="font-bold">Missing Data Handled:</span> Excluded incomplete rows ({pcaResult.students_excluded.join(', ')}).
                  </div>
                )}

                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-1">
                  <p className="text-sm font-bold text-navy-900">{pcaResult.summary_explanation}</p>
                  <p className="text-xs text-slate-600">{pcaResult.disclaimer}</p>
                </div>

                {/* Matrices Step: Covariance & Eigenvectors */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <MatrixDisplay
                    title="Step 4: Covariance Matrix (of Standardized Scores)"
                    matrix={pcaResult.covariance_matrix}
                    rowLabels={pcaResult.skill_names}
                    colLabels={pcaResult.skill_names}
                  />
                  <MatrixDisplay
                    title="Step 5: Eigenvectors Matrix (Principal Component Loadings)"
                    matrix={pcaResult.eigenvectors}
                    rowLabels={pcaResult.skill_names}
                    colLabels={pcaResult.components.map((c) => c.component)}
                  />
                </div>

                {/* Principal Components Table + Variance Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <h4 className="text-sm font-bold text-navy-900">
                      Eigenvalues &amp; Principal Component Contributions
                    </h4>
                    <div className="space-y-2.5">
                      {pcaResult.components.map((comp) => (
                        <div key={comp.component} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                          <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                            <span>{comp.component} (λ = {comp.eigenvalue})</span>
                            <span className="text-blue-700">{comp.variance_percent}% variance</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{comp.interpretation}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h4 className="text-sm font-bold text-navy-900 mb-3">
                      Percentage of Variation Captured by Component
                    </h4>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={pcaResult.components}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="component" tick={{ fontSize: 12 }} />
                          <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar
                            dataKey="variance_percent"
                            name="Variance Explained (%)"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* 2D Student Performance Visualization */}
                <div className="rounded-xl border border-slate-200 p-5">
                  <h4 className="text-sm font-bold text-navy-900">
                    2D Student Performance Projection (PC1 vs PC2)
                  </h4>
                  <p className="text-xs text-slate-500 mb-3">
                    Each point represents a student projected onto the top two eigenvector directions.
                  </p>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 10, right: 20, bottom: 15, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          type="number"
                          dataKey="pc1"
                          name="PC1"
                          tick={{ fontSize: 11 }}
                          label={{ value: 'PC1', position: 'insideBottom', offset: -8, fontSize: 11 }}
                        />
                        <YAxis
                          type="number"
                          dataKey="pc2"
                          name="PC2"
                          tick={{ fontSize: 11 }}
                          label={{ value: 'PC2', angle: -90, position: 'insideLeft', fontSize: 11 }}
                        />
                        <ZAxis type="number" dataKey="average_score" range={[120, 320]} name="Avg Score" />
                        <Tooltip
                          cursor={{ strokeDasharray: '3 3' }}
                          formatter={(value, name) => [value, name]}
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const pt = payload[0].payload;
                            return (
                              <div className="bg-white border border-slate-200 rounded-xl p-2.5 shadow-md text-xs">
                                <p className="font-bold text-navy-900">{pt.student}</p>
                                <p className="text-slate-600">PC1: {pt.pc1} | PC2: {pt.pc2}</p>
                                <p className="text-blue-700 font-semibold">Avg Score: {pt.average_score}</p>
                              </div>
                            );
                          }}
                        />
                        <Scatter name="Students" data={pcaResult.student_projections}>
                          {pcaResult.student_projections.map((entry, idx) => (
                            <Cell
                              key={entry.student}
                              fill={SCATTER_COLORS[idx % SCATTER_COLORS.length]}
                            />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
