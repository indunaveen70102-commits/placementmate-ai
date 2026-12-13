# Contributing to PlacementMate AI

Thank you for helping make **PlacementMate AI** better for students preparing for campus placements!

## Project Principles

1. **No Login / Zero Paywall**: Keep PlacementMate AI immediately usable in the browser with `localStorage` persistence and no required external paid API keys.
2. **Transparent Analytics**: Rule-based diagnostics and mathematical outputs (Matrices, Eigenvalues, Eigenvectors, PCA) must stay accurate and clearly explained.
3. **Clean Code**: Keep React components modular and Python endpoints covered by tests in `tests/`.

## Local Development

### Backend
```bash
python -m venv .venv
# Windows: .\.venv\Scripts\python.exe -m pip install -r requirements.txt
# macOS/Linux: source .venv/bin/activate && pip install -r requirements.txt
pytest -v
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Pull Request Checklist

- [ ] Backend unit & API tests pass (`pytest -v`)
- [ ] Frontend production build passes (`cd frontend && npm run build`)
- [ ] No API keys, secrets, or personal data committed
