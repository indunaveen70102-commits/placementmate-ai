# Open-Source Publishing (GitHub) & Cloud Deployment (Render)

## 1. Publish to GitHub

From inside `placementmate-ai/`:

```bash
git remote add origin https://github.com/<your-username>/placementmate-ai.git
git push -u origin main
```

*(Replace `<your-username>` with your GitHub username after creating an empty repository named `placementmate-ai` on GitHub.)*

GitHub Actions (`.github/workflows/ci.yml`) will automatically run backend `pytest` tests and the frontend Vite production build on every push.

---

## 2. Deploy Free on Render (Using `render.yaml` Blueprint)

1. Go to [https://dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
2. Click **New +** → **Blueprint** (or **Web Service**).
3. Select your `placementmate-ai` GitHub repository.
4. Render automatically reads `render.yaml`:
   - **Runtime**: Python `3.11.9` (with Node `22.14.0` for building the React frontend)
   - **Build Command**: `cd frontend && rm -rf node_modules package-lock.json && npm install --include=optional && npm run build && cd .. && pip install -r requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
5. Click **Apply** / **Create Web Service**. Within a few minutes, Render provides a live public HTTPS URL (e.g. `https://placementmate-ai.onrender.com`).

> **Note:** You can also deploy via the included `Dockerfile` on Render (Docker runtime), Railway, or any container host.
