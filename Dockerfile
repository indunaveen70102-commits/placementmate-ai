FROM python:3.11-slim AS backend
WORKDIR /app

# Install Node.js to build frontend
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && \
    apt-get install -y nodejs && \
    rm -rf /var/lib/apt/lists/*

COPY frontend/package.json ./frontend/
RUN cd frontend && npm install --include=optional

COPY frontend ./frontend
RUN cd frontend && npm run build

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY backend ./backend
COPY app.py ./

EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
