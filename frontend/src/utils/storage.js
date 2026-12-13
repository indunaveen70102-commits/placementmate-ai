import { createDemoState, createEmptyState, DSA_TOPICS, APTITUDE_CATEGORIES } from '../data/demoData';

const STORAGE_KEY = 'placementmate_ai_v1';

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid state');
    }
    const fallback = createEmptyState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
    };
  } catch {
    const demo = createDemoState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
    return demo;
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist state to localStorage:', err);
  }
}

export function resetToDemoState() {
  const demo = createDemoState();
  saveAppState(demo);
  return demo;
}

export function resetToEmptyState() {
  const empty = createEmptyState();
  saveAppState(empty);
  return empty;
}

export function computeDashboardMetrics(state) {
  const coding = state.codingProblems || [];
  const apt = state.aptitudeHistory || [];
  const comm = state.communicationLogs || [];
  const mocks = state.mockInterviews || [];
  const tasks = state.studyTasks || [];

  const completedCoding = coding.filter((p) => p.status === 'Completed');
  const totalSolved = completedCoding.length;

  // Coding score combines solved volume (target 12 baseline for demo/progress) + difficulty weighting + completion rate
  const diffPoints = completedCoding.reduce((sum, p) => {
    if (p.difficulty === 'Hard') return sum + 14;
    if (p.difficulty === 'Medium') return sum + 10;
    return sum + 7;
  }, 0);
  const codingScore = coding.length === 0 ? 0 : Math.min(100, Math.round(diffPoints));

  // Aptitude score = average scorePercent across logged attempts
  const aptitudeScore =
    apt.length === 0
      ? 0
      : Math.round(apt.reduce((s, a) => s + Number(a.scorePercent || 0), 0) / apt.length);

  // Communication score = average self-assessment score
  const communicationScore =
    comm.length === 0
      ? 0
      : Math.round(comm.reduce((s, c) => s + Number(c.score || 0), 0) / comm.length);

  // Mock interview score = average performanceScore
  const mockInterviewScore =
    mocks.length === 0
      ? 0
      : Math.round(mocks.reduce((s, m) => s + Number(m.performanceScore || 0), 0) / mocks.length);

  // Technical knowledge score: stored base or derived from Technical mock interviews + DSA breadth
  const techMocks = mocks.filter((m) => m.type === 'Technical interview' || m.type === 'Problem-solving assessment');
  const derivedTech =
    techMocks.length > 0
      ? Math.round(
          0.6 * (techMocks.reduce((s, m) => s + Number(m.performanceScore || 0), 0) / techMocks.length) +
            0.4 * Math.min(100, new Set(completedCoding.map((c) => c.topic)).size * 11)
        )
      : Number(state.technicalKnowledgeScore || 0);
  const technicalScore =
    state.technicalKnowledgeScore > 0
      ? Math.round(Number(state.technicalKnowledgeScore))
      : derivedTech;

  const overallProgress = Math.round(
    (codingScore + aptitudeScore + communicationScore + technicalScore + mockInterviewScore) / 5
  );

  // Total preparation hours
  const codingMins = coding.reduce((s, c) => s + Number(c.timeSpentMins || 0), 0);
  const aptMins = apt.reduce((s, a) => s + Number(a.durationMins || 20), 0);
  const commMins = comm.reduce((s, c) => s + Number(c.durationMins || 0), 0);
  const mockMins = mocks.length * 45;
  const totalHours = Math.round(((codingMins + aptMins + commMins + mockMins) / 60) * 10) / 10;

  // Weekly preparation activity (last 7 days)
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyMap = {};
  const last7Dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    last7Dates.push(iso);
    weeklyMap[iso] = {
      date: iso,
      day: dayNames[d.getDay()],
      hours: 0,
      activities: 0,
      coding: 0,
      aptitude: 0,
      communication: 0,
    };
  }

  coding.forEach((c) => {
    if (weeklyMap[c.date]) {
      const hrs = Number(c.timeSpentMins || 0) / 60;
      weeklyMap[c.date].hours += hrs;
      weeklyMap[c.date].coding += hrs;
      weeklyMap[c.date].activities += 1;
    }
  });
  apt.forEach((a) => {
    if (weeklyMap[a.date]) {
      const hrs = Number(a.durationMins || 20) / 60;
      weeklyMap[a.date].hours += hrs;
      weeklyMap[a.date].aptitude += hrs;
      weeklyMap[a.date].activities += 1;
    }
  });
  comm.forEach((c) => {
    if (weeklyMap[c.date]) {
      const hrs = Number(c.durationMins || 0) / 60;
      weeklyMap[c.date].hours += hrs;
      weeklyMap[c.date].communication += hrs;
      weeklyMap[c.date].activities += 1;
    }
  });
  mocks.forEach((m) => {
    if (weeklyMap[m.date]) {
      weeklyMap[m.date].hours += 0.75;
      weeklyMap[m.date].activities += 1;
    }
  });

  const weeklyActivity = last7Dates.map((iso) => ({
    ...weeklyMap[iso],
    hours: Math.round(weeklyMap[iso].hours * 10) / 10,
    coding: Math.round(weeklyMap[iso].coding * 10) / 10,
    aptitude: Math.round(weeklyMap[iso].aptitude * 10) / 10,
    communication: Math.round(weeklyMap[iso].communication * 10) / 10,
  }));

  const activeDaysLast7 = weeklyActivity.filter((d) => d.activities > 0).length;

  // Weak DSA topics (topics with 0 completed problems)
  const topicCounts = {};
  DSA_TOPICS.forEach((t) => {
    topicCounts[t] = 0;
  });
  completedCoding.forEach((c) => {
    if (topicCounts[c.topic] !== undefined) topicCounts[c.topic] += 1;
  });
  const weakDsaTopics = DSA_TOPICS.filter((t) => topicCounts[t] === 0);

  // Weak Aptitude areas (< 65% average)
  const weakAptitudeAreas = APTITUDE_CATEGORIES.filter((cat) => {
    const items = apt.filter((a) => a.category === cat);
    if (items.length === 0) return true;
    const avg = items.reduce((s, i) => s + Number(i.scorePercent || 0), 0) / items.length;
    return avg < 65;
  });

  // Recent activities timeline across all modules
  const recentActivities = [
    ...coding.map((c) => ({
      id: `act-${c.id}`,
      date: c.date,
      type: 'Coding & DSA',
      title: `${c.status === 'Completed' ? 'Solved' : 'Practiced'} "${c.name}" (${c.topic} · ${c.difficulty})`,
      metric: `${c.timeSpentMins} mins`,
    })),
    ...apt.map((a) => ({
      id: `act-${a.id}`,
      date: a.date,
      type: 'Aptitude',
      title: `${a.title} (${a.category})`,
      metric: `${Math.round(a.scorePercent)}%`,
    })),
    ...comm.map((c) => ({
      id: `act-${c.id}`,
      date: c.date,
      type: 'Communication',
      title: `${c.topic}`,
      metric: `${c.score}/100`,
    })),
    ...mocks.map((m) => ({
      id: `act-${m.id}`,
      date: m.date,
      type: 'Mock Interview',
      title: `${m.type}`,
      metric: `${m.performanceScore}% perf`,
    })),
  ]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 8);

  const skillBreakdown = [
    { skill: 'Coding', score: codingScore, fullMark: 100 },
    { skill: 'Aptitude', score: aptitudeScore, fullMark: 100 },
    { skill: 'Communication', score: communicationScore, fullMark: 100 },
    { skill: 'Technical', score: technicalScore, fullMark: 100 },
    { skill: 'Mock Interview', score: mockInterviewScore, fullMark: 100 },
  ];

  const completedTasksCount = tasks.filter((t) => t.completed).length;

  return {
    overallProgress,
    totalHours,
    totalSolved,
    totalCodingEntries: coding.length,
    codingScore,
    aptitudeScore,
    communicationScore,
    technicalScore,
    mockInterviewScore,
    weeklyActivity,
    activeDaysLast7,
    weakDsaTopics,
    weakAptitudeAreas,
    recentActivities,
    skillBreakdown,
    completedTasksCount,
    totalTasksCount: tasks.length,
  };
}
