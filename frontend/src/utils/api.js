const API_BASE = '';

export async function checkBackendHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error('Backend health check failed');
  return res.json();
}

export async function runMatrixOperation(operation, matrixA, matrixB) {
  const res = await fetch(`${API_BASE}/api/math/matrix-operations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      operation,
      matrix_a: matrixA,
      matrix_b: matrixB,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Matrix calculation failed');
  }
  return data;
}

export async function runEigenAnalysis(matrix) {
  const res = await fetch(`${API_BASE}/api/math/eigen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ matrix }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Eigenvalue calculation failed');
  }
  return data;
}

export async function runPcaAnalysis(studentNames, skillNames, scoresMatrix) {
  const res = await fetch(`${API_BASE}/api/math/pca`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      student_names: studentNames,
      skill_names: skillNames,
      scores_matrix: scoresMatrix,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'PCA calculation failed');
  }
  return data;
}

export function localRuleBasedAnalyze(payload) {
  const classify = (score) => {
    if (score >= 80) return { status: 'Strong', tone: 'emerald' };
    if (score >= 65) return { status: 'Good', tone: 'blue' };
    if (score >= 50) return { status: 'Needs Improvement', tone: 'amber' };
    return { status: 'Weak', tone: 'rose' };
  };

  const pillars = [
    { key: 'coding', label: 'Coding & DSA', score: Number(payload.coding_score || 0) },
    { key: 'aptitude', label: 'Aptitude', score: Number(payload.aptitude_score || 0) },
    { key: 'communication', label: 'Communication', score: Number(payload.communication_score || 0) },
    { key: 'technical', label: 'Technical Knowledge', score: Number(payload.technical_score || 0) },
    { key: 'mock_interview', label: 'Mock Interviews', score: Number(payload.mock_interview_score || 0) },
  ].map((p) => ({ ...p, ...classify(p.score) }));

  const summary = {
    strong: pillars.filter((p) => p.status === 'Strong').map((p) => p.label),
    good: pillars.filter((p) => p.status === 'Good').map((p) => p.label),
    needs_improvement: pillars.filter((p) => p.status === 'Needs Improvement').map((p) => p.label),
    weak: pillars.filter((p) => p.status === 'Weak').map((p) => p.label),
  };

  const recommendations = [];
  const suggested_tasks = [];

  if (payload.coding_score < 65) {
    const topic = (payload.weak_dsa_topics || [])[0] || 'Arrays & Dynamic Programming';
    recommendations.push({
      priority: payload.coding_score < 50 ? 'High' : 'Medium',
      area: 'Coding & DSA',
      diagnosis: `Coding score is ${Math.round(payload.coding_score)}% (${classify(payload.coding_score).status}).`,
      action: `Practice 2 structured DSA problems daily focusing on ${topic}.`,
    });
    suggested_tasks.push({
      title: `Solve 2 Medium DSA problems (${topic})`,
      category: 'Coding',
      priority: 'High',
      goal_type: 'daily',
    });
  }

  if (payload.aptitude_score < 65) {
    const area = (payload.weak_aptitude_areas || [])[0] || 'Quantitative Aptitude';
    recommendations.push({
      priority: payload.aptitude_score < 50 ? 'High' : 'Medium',
      area: 'Aptitude',
      diagnosis: `Aptitude score is ${Math.round(payload.aptitude_score)}% (${classify(payload.aptitude_score).status}).`,
      action: `Take a 20-minute timed mini-quiz in ${area} and review solution explanations.`,
    });
    suggested_tasks.push({
      title: `Complete timed 15-question ${area} drill`,
      category: 'Aptitude',
      priority: 'High',
      goal_type: 'daily',
    });
  }

  if (payload.communication_score < 65) {
    recommendations.push({
      priority: payload.communication_score < 50 ? 'High' : 'Medium',
      area: 'Communication',
      diagnosis: `Communication score is ${Math.round(payload.communication_score)}% (${classify(payload.communication_score).status}).`,
      action: 'Practice 15 minutes of STAR-method speaking and project explanations daily.',
    });
    suggested_tasks.push({
      title: '15-min STAR method speaking & project explanation drill',
      category: 'Communication',
      priority: 'Medium',
      goal_type: 'daily',
    });
  }

  if (payload.technical_score < 70) {
    recommendations.push({
      priority: 'Medium',
      area: 'Technical Knowledge',
      diagnosis: `Technical Knowledge is ${Math.round(payload.technical_score)}% (${classify(payload.technical_score).status}).`,
      action: `Revise core CS subjects (DBMS, OS, CN, OOP) aligned with ${payload.target_role || 'Software Engineer'}.`,
    });
    suggested_tasks.push({
      title: 'Revise DBMS normalization & OS scheduling notes',
      category: 'Technical',
      priority: 'Medium',
      goal_type: 'weekly',
    });
  }

  if (payload.mock_interview_score < 70) {
    recommendations.push({
      priority: 'Medium',
      area: 'Mock Interviews',
      diagnosis: `Mock Interview performance is ${Math.round(payload.mock_interview_score)}% (${classify(payload.mock_interview_score).status}).`,
      action: 'Complete at least 1 technical and 1 HR mock interview using the question bank.',
    });
    suggested_tasks.push({
      title: 'Complete 1 simulated Technical + HR Mock Interview',
      category: 'Mock Interview',
      priority: 'Medium',
      goal_type: 'weekly',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'Low',
      area: 'Maintenance & Stretch Goals',
      diagnosis: 'All five preparation pillars are at 70% or above.',
      action: `Focus on timed Hard DSA problems and ${payload.target_company || 'company-specific'} mock interviews.`,
    });
    suggested_tasks.push({
      title: 'Attempt 1 Hard DSA problem & system walkthrough',
      category: 'Coding',
      priority: 'Medium',
      goal_type: 'weekly',
    });
  }

  const activeDays = Number(payload.active_days_last_7 || 0);
  return {
    engine: 'rule-based',
    external_ai_used: false,
    engine_note:
      'Generated locally by PlacementMate rule-based analyzer (no paid external AI API required).',
    overall_readiness: Math.round(pillars.reduce((s, p) => s + p.score, 0) / pillars.length),
    consistency: {
      active_days_last_7: activeDays,
      consistency_percent: Math.round((activeDays / 7) * 100),
      label: activeDays >= 5 ? 'Consistent' : activeDays >= 3 ? 'Moderate' : 'Irregular',
    },
    pillars,
    summary,
    recommendations,
    suggested_tasks,
  };
}

export async function runSkillGapAnalysis(payload) {
  try {
    const res = await fetch(`${API_BASE}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API analyze error');
    return await res.json();
  } catch {
    return localRuleBasedAnalyze(payload);
  }
}
