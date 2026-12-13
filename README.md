# PlacementMate AI

**Your Smart Placement Preparation Companion**

PlacementMate AI is a full-stack web application designed for college students preparing for campus placements. It opens directly on the main dashboard without any login, registration, email, password, or Google authentication, and works without paid AI API keys.

## Key Features

- **Zero-Login Instant Access**: Opens directly on the dashboard; all student data is stored locally in browser `localStorage` with JSON export/import and reset options.
- **Interactive Dashboard**: Overall readiness progress, total prep hours, coding solved, aptitude accuracy, communication score, technical knowledge, mock interview performance, weekly activity chart, skill radar chart, recent activity timeline, and personalized recommendations.
- **Local Student Profile**: Edit student name, college, department, branch, semester, graduation year, target company, and target role locally.
- **Coding & DSA Tracker**: Covers Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, Searching, Sorting, Recursion, and Dynamic Programming with add/edit/delete, search/filter, topic bars, and difficulty breakdown.
- **Aptitude Tracker**: Interactive practice quizzes with explanations + manual score logging across Quantitative Aptitude, Logical Reasoning, and Verbal Ability.
- **Communication Skill Tracker**: Track speaking, vocabulary, group discussion, presentation, reading, and interview communication with progress charts.
- **Mock Interview Module**: Log Technical, HR, Communication, and Problem-Solving assessments with performance & confidence charts plus a Technical & HR Question Bank.
- **AI Skill Gap Analyzer**: Transparent, rule-based analyzer (structured behind `BaseSkillAnalyzer` for future API integration) classifying strengths, weak areas, consistency, and actionable recommendations.
- **Personalized Study Planner**: Daily and weekly goals with deadlines, completion progress, and one-click task suggestions from weak skills.
- **Company Preparation Module**: Searchable sample preparation profiles for Google, Microsoft, Amazon, Infosys, TCS, Wipro, Accenture, and Capgemini (clearly labelled as sample requirements).
- **Mathematical Performance Analysis** (Python + NumPy + Scikit-learn):
  - Covers **Matrices**, **Eigenvalues**, and **Eigenvectors**
  - Editable Student Performance Matrix $A$
  - Matrix Addition, Subtraction, and Multiplication with step-by-step explanations
  - Square matrix Eigenvalues & Eigenvectors ($Av = \lambda v$) with verification residuals
  - Applied PCA (standardized matrix, covariance matrix, eigenvalues/eigenvectors, variance %, and 2D scatter plot)
- **MATLAB Mathematical Demonstration**: Educational guide with copyable MATLAB code snippets for matrices, matrix operations, `[V,D] = eig(A)`, and PCA.
- **Reports & Analytics**: Daily/weekly/monthly charts and working **CSV**, **PDF**, and **JSON** exports.

## Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Recharts, Lucide Icons, jsPDF
- **Backend**: Python 3.11, FastAPI, Uvicorn, NumPy, Scikit-learn, Pydantic
- **Storage**: Browser `localStorage`

## Running Locally

### 1. Backend Setup (Python)

```bash
python -m venv .venv
# Windows:
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

When `frontend/dist` is already built, running `python app.py` serves both the FastAPI backend and the compiled React frontend at `http://127.0.0.1:8000`.

### 2. Frontend Development (Optional / Hot Reload)

```bash
cd frontend
npm install
npm run dev
```

Vite runs on `http://localhost:5173` and proxies `/api/*` requests to `http://127.0.0.1:8000`.

### 3. Production Frontend Build

```bash
cd frontend
npm run build
```

## Running Backend Tests

```bash
.\.venv\Scripts\python.exe -m pytest -v
```

## Open Source & Deployment

- **License**: [MIT License](LICENSE)
- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md)
- **GitHub + Render Deployment**: Follow [DEPLOYMENT.md](DEPLOYMENT.md) (uses [render.yaml](render.yaml) and [CI workflow](.github/workflows/ci.yml))
