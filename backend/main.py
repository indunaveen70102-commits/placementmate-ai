"""
PlacementMate AI - FastAPI Backend Application.
Provides mathematical computation endpoints (Matrices, Eigenvalues, Eigenvectors, PCA),
the rule-based AI Skill Gap Analyzer endpoint, and static frontend serving.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np
import sklearn

try:
    import pandas as pd
    PANDAS_VERSION = pd.__version__
except Exception:
    PANDAS_VERSION = "unavailable (policy-restricted)"
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.ai_analyzer import analyzer_instance
from backend.math_engine import (
    compute_eigen_analysis,
    compute_matrix_operation,
    compute_pca_analysis,
)


class MatrixOperationRequest(BaseModel):
    operation: str = Field(..., description="add, subtract, or multiply")
    matrix_a: List[List[float]]
    matrix_b: List[List[float]]


class EigenRequest(BaseModel):
    matrix: List[List[float]]


class PCARequest(BaseModel):
    student_names: List[str]
    skill_names: List[str]
    scores_matrix: List[List[Optional[float]]]


class AIAnalyzeRequest(BaseModel):
    coding_score: float = Field(0, ge=0, le=100)
    aptitude_score: float = Field(0, ge=0, le=100)
    communication_score: float = Field(0, ge=0, le=100)
    technical_score: float = Field(0, ge=0, le=100)
    mock_interview_score: float = Field(0, ge=0, le=100)
    active_days_last_7: int = Field(0, ge=0, le=7)
    weak_dsa_topics: List[str] = Field(default_factory=list)
    weak_aptitude_areas: List[str] = Field(default_factory=list)
    target_role: str = "Software Engineer"
    target_company: str = "Target Tech Companies"


app = FastAPI(
    title="PlacementMate AI API",
    description="Mathematical Performance Analysis & Rule-Based Skill Gap Engine for PlacementMate AI",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": "PlacementMate AI",
        "libraries": {
            "numpy": np.__version__,
            "pandas": PANDAS_VERSION,
            "scikit_learn": sklearn.__version__,
        },
    }


@app.post("/api/math/matrix-operations")
def matrix_operations(req: MatrixOperationRequest) -> Dict[str, Any]:
    try:
        return compute_matrix_operation(req.operation, req.matrix_a, req.matrix_b)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/math/eigen")
def eigen_analysis(req: EigenRequest) -> Dict[str, Any]:
    try:
        return compute_eigen_analysis(req.matrix)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/math/pca")
def pca_analysis(req: PCARequest) -> Dict[str, Any]:
    try:
        return compute_pca_analysis(
            req.student_names,
            req.skill_names,
            req.scores_matrix,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/ai/analyze")
def ai_skill_gap_analyze(req: AIAnalyzeRequest) -> Dict[str, Any]:
    return analyzer_instance.analyze(req.model_dump())


# Serve built React frontend if available
ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = ROOT_DIR / "frontend" / "dist"

if FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        target = FRONTEND_DIST / full_path
        if full_path and target.exists() and target.is_file():
            return FileResponse(str(target))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
