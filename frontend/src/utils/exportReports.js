import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPerformanceCsv(state, metrics) {
  const rows = [
    ['PlacementMate AI - Student Performance Report'],
    ['Generated At', new Date().toISOString().slice(0, 10)],
    ['Student Name', state.profile.name || 'Not set'],
    ['College', state.profile.college || 'Not set'],
    ['Target Company', state.profile.targetCompany || 'Not set'],
    ['Target Role', state.profile.targetJobRole || 'Not set'],
    [],
    ['Summary Metric', 'Value'],
    ['Overall Readiness (%)', metrics.overallProgress],
    ['Total Prep Hours', metrics.totalHours],
    ['Coding Problems Solved', metrics.totalSolved],
    ['Coding Score (%)', metrics.codingScore],
    ['Aptitude Score (%)', metrics.aptitudeScore],
    ['Communication Score (%)', metrics.communicationScore],
    ['Technical Knowledge (%)', metrics.technicalScore],
    ['Mock Interview Score (%)', metrics.mockInterviewScore],
    [],
    ['Coding & DSA Records'],
    ['Date', 'Problem Name', 'Topic', 'Difficulty', 'Status', 'Time (mins)', 'Notes'],
    ...state.codingProblems.map((p) => [
      p.date,
      p.name,
      p.topic,
      p.difficulty,
      p.status,
      p.timeSpentMins,
      p.notes,
    ]),
    [],
    ['Aptitude Practice History'],
    ['Date', 'Category', 'Title', 'Correct', 'Total', 'Score (%)', 'Duration (mins)'],
    ...state.aptitudeHistory.map((a) => [
      a.date,
      a.category,
      a.title,
      a.correctAnswers,
      a.totalQuestions,
      a.scorePercent,
      a.durationMins,
    ]),
    [],
    ['Communication Practice Logs'],
    ['Date', 'Topic', 'Duration (mins)', 'Score', 'Improvement Areas'],
    ...state.communicationLogs.map((c) => [
      c.date,
      c.topic,
      c.durationMins,
      c.score,
      c.improvementAreas,
    ]),
    [],
    ['Mock Interview History'],
    ['Date', 'Type', 'Performance (%)', 'Confidence (%)', 'Questions', 'Areas to Improve'],
    ...state.mockInterviews.map((m) => [
      m.date,
      m.type,
      m.performanceScore,
      m.confidenceScore,
      m.questionsAsked,
      m.areasToImprove,
    ]),
  ];

  const csvContent = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `PlacementMate_Report_${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportPerformancePdf(state, metrics) {
  const doc = new jsPDF();
  const studentName = state.profile.name || 'Student';

  // Navy Header Banner
  doc.setFillColor(11, 25, 46);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('PlacementMate AI — Performance Report', 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(191, 219, 254);
  doc.text(
    `Your Smart Placement Preparation Companion | Generated: ${new Date().toISOString().slice(0, 10)}`,
    14,
    24
  );

  // Student Profile Summary
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Student Profile & Target', 14, 42);
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${studentName}   |   College: ${state.profile.college || 'N/A'}`, 14, 49);
  doc.text(
    `Branch/Dept: ${state.profile.branch || 'N/A'} (${state.profile.department || 'N/A'})   |   Sem: ${state.profile.semester || 'N/A'}   |   Grad: ${state.profile.graduationYear || 'N/A'}`,
    14,
    55
  );
  doc.text(
    `Target Company: ${state.profile.targetCompany || 'N/A'}   |   Target Role: ${state.profile.targetJobRole || 'N/A'}`,
    14,
    61
  );

  // Skill Scores Table
  autoTable(doc, {
    startY: 68,
    head: [['Preparation Pillar', 'Score / Metric', 'Status']],
    body: [
      ['Overall Placement Readiness', `${metrics.overallProgress}%`, metrics.overallProgress >= 75 ? 'On Track' : 'In Progress'],
      ['Total Preparation Hours', `${metrics.totalHours} hrs`, `${metrics.activeDaysLast7}/7 active days`],
      ['Coding & DSA', `${metrics.codingScore}% (${metrics.totalSolved} solved)`, metrics.codingScore >= 75 ? 'Strong' : 'Practice Needed'],
      ['Aptitude Performance', `${metrics.aptitudeScore}%`, metrics.aptitudeScore >= 70 ? 'Good' : 'Needs Improvement'],
      ['Communication Skill', `${metrics.communicationScore}%`, metrics.communicationScore >= 70 ? 'Good' : 'Needs Improvement'],
      ['Technical Knowledge', `${metrics.technicalScore}%`, metrics.technicalScore >= 70 ? 'Good' : 'Needs Improvement'],
      ['Mock Interview Performance', `${metrics.mockInterviewScore}%`, metrics.mockInterviewScore >= 70 ? 'Good' : 'Needs Improvement'],
    ],
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
  });

  // Coding History Table
  const nextY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Recent Coding & DSA Practice', 14, nextY);

  autoTable(doc, {
    startY: nextY + 4,
    head: [['Date', 'Problem', 'Topic', 'Difficulty', 'Status', 'Mins']],
    body:
      state.codingProblems.length > 0
        ? state.codingProblems.slice(0, 12).map((p) => [
            p.date,
            p.name,
            p.topic,
            p.difficulty,
            p.status,
            p.timeSpentMins,
          ])
        : [['-', 'No coding problems recorded yet', '-', '-', '-', '-']],
    headStyles: { fillColor: [19, 39, 67] },
    styles: { fontSize: 8.5 },
  });

  // Mock Interview Summary
  const mockY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(11);
  doc.text('Mock Interview History', 14, mockY);

  autoTable(doc, {
    startY: mockY + 4,
    head: [['Date', 'Type', 'Perf %', 'Conf %', 'Areas to Improve']],
    body:
      state.mockInterviews.length > 0
        ? state.mockInterviews.slice(0, 8).map((m) => [
            m.date,
            m.type,
            `${m.performanceScore}%`,
            `${m.confidenceScore}%`,
            m.areasToImprove || '-',
          ])
        : [['-', 'No mock interviews recorded yet', '-', '-', '-']],
    headStyles: { fillColor: [19, 39, 67] },
    styles: { fontSize: 8.5 },
  });

  doc.save(`PlacementMate_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportJsonBackup(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  triggerDownload(blob, `PlacementMate_Backup_${new Date().toISOString().slice(0, 10)}.json`);
}
