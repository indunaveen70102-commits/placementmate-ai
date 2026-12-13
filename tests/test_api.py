"""Unit and API tests for PlacementMate AI backend."""

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert "numpy" in data["libraries"]
    assert "scikit_learn" in data["libraries"]


def test_matrix_addition_and_multiplication():
    add_res = client.post(
        "/api/math/matrix-operations",
        json={
            "operation": "add",
            "matrix_a": [[90, 80], [70, 60]],
            "matrix_b": [[5, 10], [15, 20]],
        },
    )
    assert add_res.status_code == 200
    assert add_res.json()["result"] == [[95.0, 90.0], [85.0, 80.0]]

    mul_res = client.post(
        "/api/math/matrix-operations",
        json={
            "operation": "multiply",
            "matrix_a": [[1, 2, 3], [4, 5, 6]],
            "matrix_b": [[7, 8], [9, 10], [11, 12]],
        },
    )
    assert mul_res.status_code == 200
    assert mul_res.json()["result"] == [[58.0, 64.0], [139.0, 154.0]]


def test_matrix_dimension_error():
    res = client.post(
        "/api/math/matrix-operations",
        json={
            "operation": "add",
            "matrix_a": [[1, 2]],
            "matrix_b": [[1], [2]],
        },
    )
    assert res.status_code == 400
    assert "identical dimensions" in res.json()["detail"]


def test_eigen_analysis_symmetric():
    res = client.post(
        "/api/math/eigen",
        json={"matrix": [[1.0, 0.8], [0.8, 1.0]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_symmetric"] is True
    assert len(data["pairs"]) == 2
    assert abs(data["pairs"][0]["eigenvalue"] - 1.8) < 1e-3
    assert abs(data["pairs"][1]["eigenvalue"] - 0.2) < 1e-3
    assert data["pairs"][0]["verification_error"] < 1e-5


def test_eigen_non_square_error():
    res = client.post("/api/math/eigen", json={"matrix": [[1, 2, 3], [4, 5, 6]]})
    assert res.status_code == 400


def test_pca_analysis_and_missing_data_handling():
    res = client.post(
        "/api/math/pca",
        json={
            "student_names": ["Student A", "Student B", "Student C", "Student D"],
            "skill_names": ["Coding", "Aptitude", "Communication"],
            "scores_matrix": [
                [90, 80, 70],
                [85, 90, 85],
                [50, 60, 45],
                [72, 75, 68],
            ],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["students_included"]) == 4
    assert len(data["covariance_matrix"]) == 3
    assert len(data["components"]) == 3
    assert abs(sum(c["variance_percent"] for c in data["components"]) - 100.0) < 0.2
    assert "does not predict" in data["disclaimer"].lower()


def test_pca_insufficient_students():
    res = client.post(
        "/api/math/pca",
        json={
            "student_names": ["Student A", "Student B"],
            "skill_names": ["Coding", "Aptitude"],
            "scores_matrix": [[90, 80], [85, 90]],
        },
    )
    assert res.status_code == 400
    assert "at least 3" in res.json()["detail"]


def test_ai_analyzer_rule_based():
    res = client.post(
        "/api/ai/analyze",
        json={
            "coding_score": 85,
            "aptitude_score": 55,
            "communication_score": 45,
            "technical_score": 75,
            "mock_interview_score": 68,
            "active_days_last_7": 4,
            "weak_dsa_topics": ["Dynamic Programming", "Graphs"],
            "weak_aptitude_areas": ["Quantitative Aptitude"],
            "target_role": "Software Engineer",
            "target_company": "Amazon",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["engine"] == "rule-based"
    assert data["external_ai_used"] is False
    assert "Coding & DSA" in data["summary"]["strong"]
    assert "Communication" in data["summary"]["weak"]
    assert "Aptitude" in data["summary"]["needs_improvement"]
    assert len(data["recommendations"]) >= 2
    assert len(data["suggested_tasks"]) >= 2
