import React, { useState } from 'react';
import { TerminalSquare, Copy, Check, Info } from 'lucide-react';
import { MATLAB_LESSONS } from '../data/demoData';

export default function MatlabDemoPage() {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback copy
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-navy-900">MATLAB MATHEMATICAL DEMONSTRATION</h2>
        <p className="text-xs text-slate-500">
          Learn how MATLAB (<span className="font-semibold">Matrix Laboratory</span>) expresses matrices, matrix operations, eigenvalues, eigenvectors, and PCA.
        </p>
      </div>

      {/* Honest Execution Notice */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/90 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-navy-900 leading-relaxed space-y-1">
          <p>
            <span className="font-bold">Educational Reference &amp; Code Examples:</span> MATLAB stands for <span className="font-semibold">Matrix Laboratory</span>, a numerical computing environment widely taught in engineering mathematics.
          </p>
          <p className="text-slate-600">
            This page teaches MATLAB syntax and lets you copy ready-to-run MATLAB scripts for MATLAB Desktop / MATLAB Online. Live in-browser mathematical computations in PlacementMate AI run via our <span className="font-semibold">Python + NumPy</span> backend in the Mathematical Analysis tab (no MATLAB runtime is claimed or embedded here).
          </p>
        </div>
      </div>

      {/* Quick Featured Snippet: [V, D] = eig(A) */}
      <div className="card-surface p-5 bg-navy-900 text-white border-none space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TerminalSquare className="w-5 h-5 text-blue-300" />
            <h3 className="text-sm font-bold">Core MATLAB Eigenvalue Snippet</h3>
          </div>
          <button
            onClick={() =>
              handleCopy(
                'featured',
                `A = [1 0.8; 0.8 1];\n[V,D] = eig(A);\ndisp(V);\ndisp(D);`
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
          >
            {copiedId === 'featured' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy MATLAB Code
              </>
            )}
          </button>
        </div>
        <pre className="font-mono text-xs bg-navy-950/70 rounded-xl p-4 overflow-x-auto text-blue-100">
{`A = [1 0.8; 0.8 1];
[V,D] = eig(A);
disp(V);
disp(D);`}
        </pre>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-blue-100 pt-1">
          <div className="bg-white/5 rounded-lg p-2.5">
            <span className="font-mono font-bold text-white">A</span> is the square input matrix.
          </div>
          <div className="bg-white/5 rounded-lg p-2.5">
            <span className="font-mono font-bold text-white">V</span> contains the eigenvectors as columns.
          </div>
          <div className="bg-white/5 rounded-lg p-2.5">
            <span className="font-mono font-bold text-white">D</span> is a diagonal matrix containing the eigenvalues.
          </div>
        </div>
      </div>

      {/* Full MATLAB Lessons */}
      <div className="space-y-5">
        {MATLAB_LESSONS.map((lesson) => (
          <div key={lesson.id} className="card-surface p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                  {lesson.concept}
                </span>
                <h3 className="text-base font-bold text-navy-900 mt-1.5">{lesson.title}</h3>
              </div>
              <button
                onClick={() => handleCopy(lesson.id, lesson.code)}
                className="btn-secondary text-xs shrink-0"
              >
                {copiedId === lesson.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{lesson.summary}</p>

            <pre className="font-mono text-xs bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto">
              {lesson.code}
            </pre>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <p className="text-xs font-bold text-navy-900 mb-1.5">Line-by-Line Explanation</p>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                {lesson.explanation.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
