// Helper to generate ISO date strings relative to today so demo data always feels current
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

const daysAhead = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Trees',
  'Graphs',
  'Searching',
  'Sorting',
  'Recursion',
  'Dynamic Programming',
];

export const APTITUDE_CATEGORIES = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
];

export const COMMUNICATION_TOPICS = [
  'English speaking practice',
  'Vocabulary practice',
  'Group discussion',
  'Presentation practice',
  'Reading practice',
  'Interview communication',
];

export const INTERVIEW_TYPES = [
  'Technical interview',
  'HR interview',
  'Communication assessment',
  'Problem-solving assessment',
];

export const APTITUDE_QUESTION_BANK = [
  {
    id: 'aq-1',
    category: 'Quantitative Aptitude',
    question: 'A train 150 m long passes a pole in 15 seconds. What is the speed of the train in km/hr?',
    options: ['32 km/hr', '36 km/hr', '40 km/hr', '45 km/hr'],
    correctIndex: 1,
    explanation: 'Speed = Distance / Time = 150 / 15 = 10 m/s. Converting to km/hr: 10 × (18 / 5) = 36 km/hr.',
  },
  {
    id: 'aq-2',
    category: 'Quantitative Aptitude',
    question: 'If the cost price of 12 pens is equal to the selling price of 10 pens, what is the profit percentage?',
    options: ['16.67%', '20%', '22%', '25%'],
    correctIndex: 1,
    explanation: 'Let CP of 1 pen = 1. CP of 10 pens = 10, SP of 10 pens = CP of 12 pens = 12. Profit = 2 on 10 => (2/10) × 100 = 20%.',
  },
  {
    id: 'aq-3',
    category: 'Quantitative Aptitude',
    question: 'A can finish a task in 12 days and B can finish it in 18 days. Working together, how many days will they take?',
    options: ['6.5 days', '7.2 days', '7.5 days', '8 days'],
    correctIndex: 1,
    explanation: 'Combined 1-day work = 1/12 + 1/18 = 5/36. Total days = 36/5 = 7.2 days.',
  },
  {
    id: 'aq-4',
    category: 'Quantitative Aptitude',
    question: 'What is the probability of getting a sum of 9 when two fair six-sided dice are rolled together?',
    options: ['1/9', '1/8', '1/6', '5/36'],
    correctIndex: 0,
    explanation: 'Favorable outcomes for sum 9: (3,6), (4,5), (5,4), (6,3) = 4 outcomes out of 36. Probability = 4/36 = 1/9.',
  },
  {
    id: 'aq-5',
    category: 'Logical Reasoning',
    question: 'Find the next term in the series: 3, 9, 21, 45, 93, ?',
    options: ['185', '187', '189', '191'],
    correctIndex: 2,
    explanation: 'Pattern: ×2 + 3. 3×2+3=9, 9×2+3=21, 21×2+3=45, 45×2+3=93, 93×2+3 = 189.',
  },
  {
    id: 'aq-6',
    category: 'Logical Reasoning',
    question: 'Pointing to a photograph, Rohan said, "She is the daughter of my grandfather’s only son." How is the girl related to Rohan?',
    options: ['Cousin', 'Sister', 'Aunt', 'Niece'],
    correctIndex: 1,
    explanation: 'Grandfather’s only son is Rohan’s father. His daughter is Rohan’s sister.',
  },
  {
    id: 'aq-7',
    category: 'Logical Reasoning',
    question: 'If CODING is coded as DPEJOH, how is MATRIX coded in the same pattern?',
    options: ['NBUJYZ', 'NBUSJY', 'NBSUJY', 'MCUSJY'],
    correctIndex: 1,
    explanation: 'Each letter shifts forward by +1: M→N, A→B, T→U, R→S, I→J, X→Y => NBUSJY.',
  },
  {
    id: 'aq-8',
    category: 'Logical Reasoning',
    question: 'Statements: All laptops are devices. Some devices are wireless. Conclusion I: Some laptops are wireless. Conclusion II: All devices are laptops.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both I and II follow',
      'Neither I nor II follows',
    ],
    correctIndex: 3,
    explanation: 'No direct link guarantees laptops are wireless, and "All laptops are devices" does not imply the converse. Neither follows.',
  },
  {
    id: 'aq-9',
    category: 'Verbal Ability',
    question: 'Choose the word closest in meaning to "CONCISE":',
    options: ['Verbose', 'Succinct', 'Ambiguous', 'Redundant'],
    correctIndex: 1,
    explanation: '"Succinct" means briefly and clearly expressed, matching "concise".',
  },
  {
    id: 'aq-10',
    category: 'Verbal Ability',
    question: 'Identify the grammatically correct sentence:',
    options: [
      'Neither the manager nor the developers was aware of the bug.',
      'Neither the manager nor the developers were aware of the bug.',
      'Neither the manager or the developers were aware of the bug.',
      'Neither the manager nor the developers is aware of the bug.',
    ],
    correctIndex: 1,
    explanation: 'With "neither...nor", the verb agrees with the nearer subject ("developers" — plural), so "were" is correct.',
  },
  {
    id: 'aq-11',
    category: 'Verbal Ability',
    question: 'Fill in the blank: "The engineer’s explanation was so ____ that even non-technical stakeholders understood the architecture."',
    options: ['lucid', 'esoteric', 'cryptic', 'pedantic'],
    correctIndex: 0,
    explanation: '"Lucid" means expressed clearly and easy to understand.',
  },
  {
    id: 'aq-12',
    category: 'Verbal Ability',
    question: 'Choose the antonym of "MITIGATE":',
    options: ['Alleviate', 'Aggravate', 'Moderate', 'Assuage'],
    correctIndex: 1,
    explanation: '"Mitigate" means to make less severe; "Aggravate" means to make worse.',
  },
];

export const INTERVIEW_QUESTION_BANK = [
  {
    id: 'iq-1',
    type: 'Technical interview',
    topic: 'Data Structures & Algorithms',
    question: 'How would you detect a cycle in a singly linked list in O(1) extra space?',
    hint: 'Use Floyd’s Tortoise and Hare (slow & fast pointers). Explain why they must meet if a cycle exists.',
  },
  {
    id: 'iq-2',
    type: 'Technical interview',
    topic: 'DBMS & SQL',
    question: 'Explain database normalization (1NF, 2NF, 3NF) and when denormalization makes sense.',
    hint: 'Discuss eliminating redundancy and update anomalies vs. read-performance trade-offs in analytics.',
  },
  {
    id: 'iq-3',
    type: 'Technical interview',
    topic: 'Operating Systems',
    question: 'What is the difference between a process and a thread? How does context switching differ?',
    hint: 'Highlight separate address spaces vs. shared heap/code, IPC overhead, and stack/registers per thread.',
  },
  {
    id: 'iq-4',
    type: 'Technical interview',
    topic: 'OOP & System Design',
    question: 'Explain polymorphism with a practical backend example and compare composition vs. inheritance.',
    hint: 'Use payment gateways or notification strategies to illustrate interfaces and loose coupling.',
  },
  {
    id: 'iq-5',
    type: 'Problem-solving assessment',
    topic: 'Algorithms & Complexity',
    question: 'Given an unsorted integer array, how do you find the Kth largest element efficiently?',
    hint: 'Compare sorting O(n log n), min-heap of size K O(n log K), and Quickselect average O(n).',
  },
  {
    id: 'iq-6',
    type: 'HR interview',
    topic: 'Behavioral (STAR)',
    question: 'Tell me about a time your team disagreed on a technical approach. How did you resolve it?',
    hint: 'Structure with Situation, Task, Action (objective trade-offs/prototype), and measurable Result.',
  },
  {
    id: 'iq-7',
    type: 'HR interview',
    topic: 'Motivation & Fit',
    question: 'Why are you interested in this role and how have your projects prepared you for it?',
    hint: 'Connect specific skills from your projects to the engineering challenges of the role.',
  },
  {
    id: 'iq-8',
    type: 'Communication assessment',
    topic: 'Project Walkthrough',
    question: 'Explain your most complex college project in 2 minutes to someone unfamiliar with the codebase.',
    hint: 'Start with the user problem, then high-level architecture, your exact contribution, and measured outcome.',
  },
];

export const COMPANY_PROFILES = [
  {
    id: 'comp-google',
    name: 'Google',
    category: 'Product & Cloud',
    sampleRoles: ['Software Engineer (University Grad)', 'STEP / SWE Intern'],
    technicalSkills: ['Data Structures & Algorithms', 'System Design Basics', 'OS & Concurrency', 'Time/Space Complexity'],
    languages: ['C++', 'Java', 'Python', 'Go'],
    aptitudeAreas: ['Analytical & Algorithmic Problem Solving', 'Probability & Combinatorics'],
    interviewTopics: ['Graphs & Dynamic Programming', 'Trees & Tries', 'Clean Modular Code', 'Googleyness / Collaboration'],
    communicationExpectations: 'Clear thinking aloud while coding, asking clarifying constraints before jumping into solutions.',
  },
  {
    id: 'comp-microsoft',
    name: 'Microsoft',
    category: 'Product & Enterprise',
    sampleRoles: ['Software Engineer', 'Explore / SWE Intern'],
    technicalSkills: ['DSA & Problem Solving', 'Object-Oriented Design', 'DBMS & SQL', 'Operating Systems'],
    languages: ['C++', 'C#', 'Java', 'Python', 'TypeScript'],
    aptitudeAreas: ['Logical Puzzles', 'Quantitative Reasoning', 'Debugging Scenarios'],
    interviewTopics: ['Linked Lists & Trees', 'String Manipulation', 'Design Patterns', 'Project Deep-Dive'],
    communicationExpectations: 'Structured problem decomposition, handling edge cases calmly, and collaborative discussion.',
  },
  {
    id: 'comp-amazon',
    name: 'Amazon',
    category: 'Product & E-Commerce',
    sampleRoles: ['SDE-1 (Software Development Engineer)', 'Cloud Support Associate'],
    technicalSkills: ['Trees, Graphs & Heaps', 'Greedy & DP', 'OOP & Scalability Basics', 'Linux & Networking'],
    languages: ['Java', 'Python', 'C++'],
    aptitudeAreas: ['Work-style Assessments', 'Debugging & Logical Reasoning'],
    interviewTopics: ['Leadership Principles (STAR stories)', 'Sliding Window & BFS/DFS', 'Low-Level Design'],
    communicationExpectations: 'Metric-backed behavioral stories aligned with ownership, customer obsession, and concise trade-offs.',
  },
  {
    id: 'comp-infosys',
    name: 'Infosys',
    category: 'IT Services & Consulting',
    sampleRoles: ['Systems Engineer', 'Specialist Programmer (Sample Track)'],
    technicalSkills: ['Core Programming Fundamentals', 'SQL & DBMS', 'OOP Concepts', 'Web Basics'],
    languages: ['Python', 'Java', 'C'],
    aptitudeAreas: ['Quantitative Aptitude', 'Logical Reasoning & Syllogisms', 'Verbal Ability'],
    interviewTopics: ['Arrays & Strings', 'Normalization & Joins', 'Academic Project Explanation', 'Teamwork'],
    communicationExpectations: 'Clear spoken English, professional etiquette, and ability to explain projects simply.',
  },
  {
    id: 'comp-tcs',
    name: 'TCS',
    category: 'IT Services & Consulting',
    sampleRoles: ['Ninja / Digital / Prime Developer (Sample Tracks)'],
    technicalSkills: ['Programming Logic', 'Data Structures Basics', 'DBMS & Networking', 'SDLC'],
    languages: ['C', 'C++', 'Java', 'Python'],
    aptitudeAreas: ['Numerical Ability', 'Verbal Reasoning', 'Analytical Logic'],
    interviewTopics: ['Number & String Programs', 'Sorting & Searching', 'Resume Projects', 'Adaptability'],
    communicationExpectations: 'Polite, confident articulation and readiness to learn new enterprise technologies.',
  },
  {
    id: 'comp-wipro',
    name: 'Wipro',
    category: 'IT Services & Consulting',
    sampleRoles: ['Project Engineer', 'Turbo Hiring Engineer (Sample Track)'],
    technicalSkills: ['Core Java / Python', 'SQL Queries', 'Computer Networks', 'Basic DSA'],
    languages: ['Java', 'Python', 'C++'],
    aptitudeAreas: ['Quantitative Aptitude', 'Logical Reasoning', 'Essay / Written Communication'],
    interviewTopics: ['Basic Algorithms', 'OOP Pillars', 'Final-Year Project Demo', 'Situational HR'],
    communicationExpectations: 'Strong written clarity and structured verbal responses during HR and technical rounds.',
  },
  {
    id: 'comp-accenture',
    name: 'Accenture',
    category: 'Consulting & Technology',
    sampleRoles: ['Associate Software Engineer', 'Advanced ASE'],
    technicalSkills: ['Pseudocode & Flowcharts', 'Cloud & Networking Basics', 'DBMS', 'Software Testing Basics'],
    languages: ['Java', 'Python', 'JavaScript'],
    aptitudeAreas: ['Cognitive Assessment', 'Verbal & Abstract Reasoning', 'Pseudocode Tracing'],
    interviewTopics: ['Team Conflict Resolution', 'Agile & SDLC', 'Debugging Logic', 'Client Communication'],
    communicationExpectations: 'Empathetic, client-ready communication and clear articulation in group/panel settings.',
  },
  {
    id: 'comp-capgemini',
    name: 'Capgemini',
    category: 'Consulting & Engineering',
    sampleRoles: ['Analyst / Software Engineer', 'Senior Analyst (Sample Track)'],
    technicalSkills: ['Pseudocode & Data Structures', 'SQL & RDBMS', 'OOP & Exception Handling', 'Web Fundamentals'],
    languages: ['Java', 'Python', 'C++'],
    aptitudeAreas: ['Game-Based Cognitive Tests', 'English Communication & Grammar', 'Pseudocode Logic'],
    interviewTopics: ['Collections Framework / STL', 'Database Joins', 'Project Ownership', 'Relocation & Flexibility'],
    communicationExpectations: 'Fluent spoken English, active listening, and concise explanation of technical fundamentals.',
  },
];

export const MATLAB_LESSONS = [
  {
    id: 'ml-intro',
    title: '1. What is MATLAB & Creating Matrices',
    concept: 'Matrices',
    summary:
      'MATLAB stands for Matrix Laboratory. Every numeric variable in MATLAB is treated as a matrix (even a single number is a 1×1 matrix). Rows are separated by semicolons (;) and elements in a row by spaces or commas.',
    code: `% Student Performance Matrix A (Rows = Students, Columns = [Coding, Aptitude, Comm])
A = [90 80 70;
     85 90 85;
     50 60 45];

disp('Student Performance Matrix A:');
disp(A);
disp(['Size of A: ', num2str(size(A))]);`,
    explanation: [
      'Semicolons (;) start a new row in the matrix.',
      'A(1, 2) accesses row 1, column 2 (Student 1 Aptitude = 80).',
      'size(A) returns [3 3], meaning 3 students and 3 skills.',
    ],
  },
  {
    id: 'ml-ops',
    title: '2. Matrix Addition, Subtraction & Multiplication',
    concept: 'Matrices',
    summary:
      'Matrix addition (+) and subtraction (-) operate element-by-element on matrices of identical size. Matrix multiplication (*) computes row-by-column dot products when cols(A) == rows(B).',
    code: `A = [85 78; 72 88];
B = [5  4;  8  2];

% Addition & Subtraction (same dimensions)
C_add = A + B;
C_sub = A - B;

% Matrix Multiplication (weighted skill score calculation)
W = [0.6; 0.4]; % 60% first skill, 40% second skill
WeightedScores = A * W;

disp('A + B ='); disp(C_add);
disp('A - B ='); disp(C_sub);
disp('Weighted Scores (A * W) ='); disp(WeightedScores);`,
    explanation: [
      'A + B adds matching student-skill entries.',
      'A - B computes score differences between two assessments.',
      'A * W multiplies a 2×2 score matrix by a 2×1 weight vector to yield a 2×1 weighted score column.',
    ],
  },
  {
    id: 'ml-eigen',
    title: '3. Eigenvalues and Eigenvectors using eig(A)',
    concept: 'Eigenvalues & Eigenvectors',
    summary:
      'For a square matrix A, MATLAB computes eigenvectors V and eigenvalues D with a single command: [V, D] = eig(A), satisfying A * V = V * D (each column satisfies Av = λv).',
    code: `A = [1 0.8; 0.8 1];

[V, D] = eig(A);

disp('Eigenvectors (columns of V):');
disp(V);

disp('Eigenvalues (diagonal of D):');
disp(D);

% Verify Av = lambda * v for column 2
v2 = V(:, 2);
lambda2 = D(2, 2);
disp('Residual ||A*v2 - lambda2*v2||:');
disp(norm(A*v2 - lambda2*v2));`,
    explanation: [
      'A is the square input matrix (e.g., a correlation matrix between two skills).',
      'V contains the eigenvectors as columns — directions unchanged by transformation A.',
      'D is a diagonal matrix containing the corresponding eigenvalues λ on the main diagonal.',
    ],
  },
  {
    id: 'ml-pca',
    title: '4. PCA Application via Eigenvalues & Eigenvectors',
    concept: 'Applied PCA',
    summary:
      'Principal Component Analysis (PCA) standardizes the student score matrix, forms its covariance matrix, and finds eigenvalues & eigenvectors to capture maximum score variation.',
    code: `% 4 students x 3 skills: [Coding, Aptitude, Communication]
X = [90 80 70;
     85 90 85;
     50 60 45;
     72 75 68];

% Step 1: Standardize columns (mean 0, std 1)
Z = zscore(X);

% Step 2: Covariance matrix
Sigma = cov(Z);

% Step 3: Eigenvalues and Eigenvectors of Covariance Matrix
[V, D] = eig(Sigma);
eigenvalues = diag(D);
[sortedVals, idx] = sort(eigenvalues, 'descend');
V_sorted = V(:, idx);

% Step 4: Explained variance percentage
variancePct = (sortedVals / sum(sortedVals)) * 100;
disp('Principal Component Variance %:');
disp(variancePct);`,
    explanation: [
      'zscore(X) centers and scales each skill so different scales do not dominate.',
      'cov(Z) produces a square symmetric covariance matrix.',
      'eig(Sigma) extracts the eigenvectors (principal component directions) and eigenvalues (variance captured).',
    ],
  },
];

export function createDemoState() {
  return {
    isDemoData: true,
    version: 1,
    profile: {
      name: 'Aarav Sharma',
      college: 'National Institute of Technology',
      department: 'Computer Science & Engineering',
      branch: 'CSE',
      semester: '7',
      graduationYear: '2027',
      targetCompany: 'Amazon',
      targetJobRole: 'Software Development Engineer (SDE-1)',
    },
    technicalKnowledgeScore: 75,
    codingProblems: [
      {
        id: 'cp-1',
        name: 'Two Sum & HashMap Lookup',
        topic: 'Arrays',
        difficulty: 'Easy',
        status: 'Completed',
        timeSpentMins: 25,
        notes: 'Used O(n) single-pass hash map; handled duplicate complements cleanly.',
        date: daysAgo(6),
      },
      {
        id: 'cp-2',
        name: 'Longest Substring Without Repeating Characters',
        topic: 'Strings',
        difficulty: 'Medium',
        status: 'Completed',
        timeSpentMins: 40,
        notes: 'Sliding window with last-seen index map.',
        date: daysAgo(5),
      },
      {
        id: 'cp-3',
        name: 'Detect Cycle in Linked List',
        topic: 'Linked Lists',
        difficulty: 'Easy',
        status: 'Completed',
        timeSpentMins: 20,
        notes: 'Floyd slow/fast pointer algorithm in O(1) space.',
        date: daysAgo(5),
      },
      {
        id: 'cp-4',
        name: 'Valid Parentheses & Min Stack',
        topic: 'Stacks',
        difficulty: 'Easy',
        status: 'Completed',
        timeSpentMins: 30,
        notes: 'Practiced auxiliary stack pattern for O(1) getMin.',
        date: daysAgo(4),
      },
      {
        id: 'cp-5',
        name: 'Binary Tree Level Order Traversal',
        topic: 'Trees',
        difficulty: 'Medium',
        status: 'Completed',
        timeSpentMins: 35,
        notes: 'BFS queue traversal tracking level size per wave.',
        date: daysAgo(3),
      },
      {
        id: 'cp-6',
        name: 'Number of Islands (BFS/DFS)',
        topic: 'Graphs',
        difficulty: 'Medium',
        status: 'Completed',
        timeSpentMins: 45,
        notes: 'Grid DFS flood-fill; need to revisit Disjoint Set approach.',
        date: daysAgo(2),
      },
      {
        id: 'cp-7',
        name: 'Binary Search on Rotated Sorted Array',
        topic: 'Searching',
        difficulty: 'Medium',
        status: 'Completed',
        timeSpentMins: 35,
        notes: 'Checked which half is sorted at each mid split.',
        date: daysAgo(1),
      },
      {
        id: 'cp-8',
        name: 'Merge Intervals',
        topic: 'Sorting',
        difficulty: 'Medium',
        status: 'Completed',
        timeSpentMins: 30,
        notes: 'Sort by start time, merge overlapping bounds.',
        date: daysAgo(1),
      },
      {
        id: 'cp-9',
        name: '0/1 Knapsack & Coin Change',
        topic: 'Dynamic Programming',
        difficulty: 'Hard',
        status: 'In Progress',
        timeSpentMins: 55,
        notes: 'Understand 2D tabulation, optimizing to 1D space next.',
        date: daysAgo(0),
      },
    ],
    aptitudeHistory: [
      {
        id: 'ah-1',
        category: 'Quantitative Aptitude',
        title: 'Time, Speed & Percentages Set',
        totalQuestions: 20,
        correctAnswers: 12,
        scorePercent: 60,
        durationMins: 25,
        date: daysAgo(6),
        source: 'Manual Log',
      },
      {
        id: 'ah-2',
        category: 'Logical Reasoning',
        title: 'Number Series & Syllogisms Drill',
        totalQuestions: 15,
        correctAnswers: 10,
        scorePercent: 66.7,
        durationMins: 20,
        date: daysAgo(3),
        source: 'Practice Quiz',
      },
      {
        id: 'ah-3',
        category: 'Verbal Ability',
        title: 'Grammar & Vocabulary Check',
        totalQuestions: 10,
        correctAnswers: 5,
        scorePercent: 50,
        durationMins: 15,
        date: daysAgo(1),
        source: 'Manual Log',
      },
    ],
    communicationLogs: [
      {
        id: 'cl-1',
        date: daysAgo(6),
        durationMins: 25,
        topic: 'English speaking practice',
        score: 52,
        notes: 'Practiced 2-minute self-introduction and project overview.',
        improvementAreas: 'Reduce filler words ("um", "like") and pause clearly between points.',
      },
      {
        id: 'cl-2',
        date: daysAgo(4),
        durationMins: 30,
        topic: 'Group discussion',
        score: 58,
        notes: 'Campus GD practice on AI adoption in software engineering.',
        improvementAreas: 'Jump in earlier with structured examples.',
      },
      {
        id: 'cl-3',
        date: daysAgo(2),
        durationMins: 20,
        topic: 'Interview communication',
        score: 64,
        notes: 'Explained binary search & tree traversal trade-offs aloud.',
        improvementAreas: 'Summarize complexity upfront before writing code.',
      },
      {
        id: 'cl-4',
        date: daysAgo(0),
        durationMins: 20,
        topic: 'Vocabulary practice',
        score: 62,
        notes: 'Reviewed technical transition phrases for behavioral answers.',
        improvementAreas: 'Use more concise action verbs in STAR responses.',
      },
    ],
    mockInterviews: [
      {
        id: 'mi-1',
        date: daysAgo(5),
        type: 'Technical interview',
        questionsAsked: 'Cycle in Linked List, SQL Joins, Process vs Thread',
        performanceScore: 74,
        confidenceScore: 70,
        feedback: 'Solid DSA logic; OS scheduling explanation could be crisper.',
        areasToImprove: 'Revise deadlock conditions and SQL indexing.',
      },
      {
        id: 'mi-2',
        date: daysAgo(2),
        type: 'HR interview',
        questionsAsked: 'Tell me about yourself, conflict in team project, why SDE?',
        performanceScore: 66,
        confidenceScore: 64,
        feedback: 'Good honesty and attitude, but stories ran slightly over 3 minutes.',
        areasToImprove: 'Keep STAR answers under 2 minutes with clear outcome metrics.',
      },
      {
        id: 'mi-3',
        date: daysAgo(1),
        type: 'Problem-solving assessment',
        questionsAsked: 'Kth Largest Element & Merge Intervals variation',
        performanceScore: 78,
        confidenceScore: 76,
        feedback: 'Identified min-heap complexity quickly and tested edge cases.',
        areasToImprove: 'Practice verbalizing brute-force before optimal approach.',
      },
    ],
    studyTasks: [
      {
        id: 'st-1',
        title: 'Solve 2 Medium Tree/Graph DSA Problems',
        category: 'Coding',
        goalType: 'daily',
        deadline: daysAhead(0),
        priority: 'High',
        completed: true,
      },
      {
        id: 'st-2',
        title: 'Complete 15-min Quantitative Aptitude Speed Quiz',
        category: 'Aptitude',
        goalType: 'daily',
        deadline: daysAhead(1),
        priority: 'High',
        completed: false,
      },
      {
        id: 'st-3',
        title: 'Practice 2 STAR Behavioral Answers Aloud',
        category: 'Communication',
        goalType: 'daily',
        deadline: daysAhead(1),
        priority: 'Medium',
        completed: false,
      },
      {
        id: 'st-4',
        title: 'Finish Dynamic Programming 1D Space Optimization Notes',
        category: 'Coding',
        goalType: 'weekly',
        deadline: daysAhead(4),
        priority: 'High',
        completed: false,
      },
      {
        id: 'st-5',
        title: 'Revise DBMS Normalization & Indexing for Technical Round',
        category: 'Technical',
        goalType: 'weekly',
        deadline: daysAhead(5),
        priority: 'Medium',
        completed: true,
      },
    ],
    mathStudentRecords: [
      { id: 'ms-1', name: 'Student A (Aarav)', scores: { Coding: 90, Aptitude: 80, Communication: 70, Technical: 85 } },
      { id: 'ms-2', name: 'Student B (Diya)', scores: { Coding: 85, Aptitude: 90, Communication: 85, Technical: 88 } },
      { id: 'ms-3', name: 'Student C (Kabir)', scores: { Coding: 50, Aptitude: 60, Communication: 45, Technical: 55 } },
      { id: 'ms-4', name: 'Student D (Meera)', scores: { Coding: 78, Aptitude: 72, Communication: 82, Technical: 76 } },
      { id: 'ms-5', name: 'Student E (Rohan)', scores: { Coding: 64, Aptitude: 84, Communication: 58, Technical: 68 } },
    ],
    mathSkillColumns: ['Coding', 'Aptitude', 'Communication', 'Technical'],
  };
}

export function createEmptyState() {
  return {
    isDemoData: false,
    version: 1,
    profile: {
      name: '',
      college: '',
      department: '',
      branch: '',
      semester: '',
      graduationYear: '',
      targetCompany: '',
      targetJobRole: '',
    },
    technicalKnowledgeScore: 0,
    codingProblems: [],
    aptitudeHistory: [],
    communicationLogs: [],
    mockInterviews: [],
    studyTasks: [],
    mathStudentRecords: [
      { id: 'ms-1', name: 'Student A', scores: { Coding: 90, Aptitude: 80, Communication: 70 } },
      { id: 'ms-2', name: 'Student B', scores: { Coding: 85, Aptitude: 90, Communication: 85 } },
      { id: 'ms-3', name: 'Student C', scores: { Coding: 50, Aptitude: 60, Communication: 45 } },
    ],
    mathSkillColumns: ['Coding', 'Aptitude', 'Communication'],
  };
}
