"""
Mathematical Performance Analysis Engine for PlacementMate AI.

Covers ONLY the three required linear algebra concepts:
1. Matrices (representation & addition, subtraction, multiplication)
2. Eigenvalues
3. Eigenvectors

Includes Principal Component Analysis (PCA) strictly as an applied
demonstration of matrices, eigenvalues, and eigenvectors.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple
import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler


def _round_matrix(arr: np.ndarray, decimals: int = 4) -> List[List[float]]:
    return [[round(float(val), decimals) for val in row] for row in arr]


def _validate_numeric_matrix(matrix: List[List[Any]], name: str = "Matrix") -> np.ndarray:
    if not matrix or not isinstance(matrix, list):
        raise ValueError(f"{name} cannot be empty.")
    row_lengths = set()
    cleaned: List[List[float]] = []
    for r_idx, row in enumerate(matrix):
        if not isinstance(row, list) or len(row) == 0:
            raise ValueError(f"{name} row {r_idx + 1} is empty or invalid.")
        row_lengths.add(len(row))
        cleaned_row: List[float] = []
        for c_idx, val in enumerate(row):
            if val is None or val == "":
                raise ValueError(
                    f"{name} has a missing value at row {r_idx + 1}, column {c_idx + 1}."
                )
            try:
                num = float(val)
            except (TypeError, ValueError) as exc:
                raise ValueError(
                    f"{name} contains a non-numeric value at row {r_idx + 1}, column {c_idx + 1}."
                ) from exc
            if not np.isfinite(num):
                raise ValueError(
                    f"{name} contains a non-finite number at row {r_idx + 1}, column {c_idx + 1}."
                )
            cleaned_row.append(num)
        cleaned.append(cleaned_row)
    if len(row_lengths) != 1:
        raise ValueError(f"{name} must have the same number of columns in every row.")
    return np.array(cleaned, dtype=float)


def compute_matrix_operation(
    operation: str,
    matrix_a: List[List[float]],
    matrix_b: List[List[float]],
) -> Dict[str, Any]:
    """Perform matrix addition, subtraction, or multiplication with step-by-step explanations."""
    a = _validate_numeric_matrix(matrix_a, "Matrix A")
    b = _validate_numeric_matrix(matrix_b, "Matrix B")
    op = operation.strip().lower()

    rows_a, cols_a = a.shape
    rows_b, cols_b = b.shape

    steps: List[str] = []

    if op in ("add", "addition"):
        if a.shape != b.shape:
            raise ValueError(
                f"Matrix addition requires identical dimensions. "
                f"Matrix A is {rows_a}×{cols_a} and Matrix B is {rows_b}×{cols_b}."
            )
        result = a + b
        op_symbol = "+"
        op_name = "Matrix Addition"
        explanation = (
            f"Each entry C[i, j] is computed by adding the corresponding entries "
            f"A[i, j] + B[i, j]. Both matrices share dimensions {rows_a}×{cols_a}."
        )
        for i in range(min(rows_a, 4)):
            for j in range(min(cols_a, 4)):
                steps.append(
                    f"C[{i+1},{j+1}] = {round(float(a[i, j]), 3)} + {round(float(b[i, j]), 3)} = {round(float(result[i, j]), 3)}"
                )
    elif op in ("subtract", "subtraction"):
        if a.shape != b.shape:
            raise ValueError(
                f"Matrix subtraction requires identical dimensions. "
                f"Matrix A is {rows_a}×{cols_a} and Matrix B is {rows_b}×{cols_b}."
            )
        result = a - b
        op_symbol = "-"
        op_name = "Matrix Subtraction"
        explanation = (
            f"Each entry C[i, j] is computed by subtracting B[i, j] from A[i, j]. "
            f"Both matrices share dimensions {rows_a}×{cols_a}."
        )
        for i in range(min(rows_a, 4)):
            for j in range(min(cols_a, 4)):
                steps.append(
                    f"C[{i+1},{j+1}] = {round(float(a[i, j]), 3)} - {round(float(b[i, j]), 3)} = {round(float(result[i, j]), 3)}"
                )
    elif op in ("multiply", "multiplication"):
        if cols_a != rows_b:
            raise ValueError(
                f"Matrix multiplication requires columns of A ({cols_a}) to equal rows of B ({rows_b}). "
                f"Got A: {rows_a}×{cols_a} and B: {rows_b}×{cols_b}."
            )
        result = a @ b
        op_symbol = "×"
        op_name = "Matrix Multiplication"
        explanation = (
            f"Since A is {rows_a}×{cols_a} and B is {rows_b}×{cols_b}, the product C = A × B "
            f"has dimensions {rows_a}×{cols_b}. Each entry C[i, j] is the dot product of "
            f"row i of Matrix A and column j of Matrix B."
        )
        for i in range(min(rows_a, 3)):
            for j in range(min(cols_b, 3)):
                terms = [
                    f"({round(float(a[i, k]), 3)}×{round(float(b[k, j]), 3)})"
                    for k in range(cols_a)
                ]
                steps.append(
                    f"C[{i+1},{j+1}] = {' + '.join(terms)} = {round(float(result[i, j]), 3)}"
                )
    else:
        raise ValueError(f"Unsupported operation '{operation}'. Choose add, subtract, or multiply.")

    return {
        "operation": op_name,
        "symbol": op_symbol,
        "matrix_a": _round_matrix(a),
        "matrix_b": _round_matrix(b),
        "result": _round_matrix(result),
        "dimensions": {
            "a": [rows_a, cols_a],
            "b": [rows_b, cols_b],
            "result": [int(result.shape[0]), int(result.shape[1])],
        },
        "steps": steps,
        "explanation": explanation,
    }


def compute_eigen_analysis(matrix: List[List[float]]) -> Dict[str, Any]:
    """Compute eigenvalues and eigenvectors of a square matrix and verify Av = λv."""
    a = _validate_numeric_matrix(matrix, "Square Matrix A")
    rows, cols = a.shape
    if rows != cols:
        raise ValueError(
            f"Eigenvalues and eigenvectors are only defined for square matrices (n×n). "
            f"Received a {rows}×{cols} matrix."
        )
    if rows < 2 or rows > 10:
        raise ValueError("Please provide a square matrix between 2×2 and 10×10.")

    is_symmetric = bool(np.allclose(a, a.T, atol=1e-8))
    if is_symmetric:
        raw_vals, raw_vecs = np.linalg.eigh(a)
        order = np.argsort(raw_vals)[::-1]
        eigenvalues = raw_vals[order]
        eigenvectors = raw_vecs[:, order]
        has_complex = False
    else:
        raw_vals, raw_vecs = np.linalg.eig(a)
        order = np.argsort(np.real(raw_vals))[::-1]
        eigenvalues = raw_vals[order]
        eigenvectors = raw_vecs[:, order]
        has_complex = bool(np.any(np.abs(np.imag(eigenvalues)) > 1e-8))

    pairs: List[Dict[str, Any]] = []
    for idx in range(rows):
        lam = eigenvalues[idx]
        vec = eigenvectors[:, idx]

        if has_complex and (abs(np.imag(lam)) > 1e-8 or np.any(np.abs(np.imag(vec)) > 1e-8)):
            lam_str = f"{np.real(lam):.4f} {'+' if np.imag(lam) >= 0 else '-'} {abs(np.imag(lam)):.4f}i"
            vec_formatted = [
                f"{np.real(v):.4f} {'+' if np.imag(v) >= 0 else '-'} {abs(np.imag(v)):.4f}i"
                for v in vec
            ]
            av = a @ vec
            lv = lam * vec
            residual = float(np.linalg.norm(av - lv))
            pairs.append({
                "index": idx + 1,
                "eigenvalue": round(float(np.real(lam)), 4),
                "eigenvalue_display": lam_str,
                "is_complex": True,
                "eigenvector": [round(float(np.real(v)), 4) for v in vec],
                "eigenvector_display": vec_formatted,
                "av_result": [round(float(np.real(x)), 4) for x in av],
                "lambda_v_result": [round(float(np.real(x)), 4) for x in lv],
                "verification_error": round(residual, 8),
                "meaning": (
                    f"Complex eigenvalue ({lam_str}) indicates rotational scaling behavior "
                    "because this matrix is asymmetric."
                ),
            })
        else:
            lam_real = float(np.real(lam))
            vec_real = np.real(vec).astype(float)
            # Flip sign so largest-magnitude component is positive for readable presentation
            max_idx = int(np.argmax(np.abs(vec_real)))
            if vec_real[max_idx] < 0:
                vec_real = -vec_real
            av = a @ vec_real
            lv = lam_real * vec_real
            residual = float(np.linalg.norm(av - lv))
            pairs.append({
                "index": idx + 1,
                "eigenvalue": round(lam_real, 4),
                "eigenvalue_display": f"{round(lam_real, 4)}",
                "is_complex": False,
                "eigenvector": [round(float(v), 4) for v in vec_real],
                "eigenvector_display": [f"{round(float(v), 4)}" for v in vec_real],
                "av_result": [round(float(x), 4) for x in av],
                "lambda_v_result": [round(float(x), 4) for x in lv],
                "verification_error": round(residual, 8),
                "meaning": (
                    f"Applying matrix A to eigenvector v{idx + 1} keeps its direction unchanged "
                    f"and scales its length by λ{idx + 1} = {round(lam_real, 4)}."
                ),
            })

    return {
        "matrix": _round_matrix(a),
        "dimension": rows,
        "is_symmetric": is_symmetric,
        "has_complex": has_complex,
        "formula": "Av = λv",
        "pairs": pairs,
        "explanations": {
            "eigenvalue": (
                "An eigenvalue (λ) is the scaling factor showing how much a special direction "
                "(eigenvector) is stretched, shrunk, or flipped when multiplied by matrix A."
            ),
            "eigenvector": (
                "An eigenvector (v) is a non-zero vector whose direction stays on the exact same "
                "line after transformation by matrix A: multiplying A × v produces λ × v."
            ),
            "relation": (
                "Together, Av = λv proves that for each eigenvector v, the matrix multiplication A×v "
                "gives the exact same result as multiplying v by the single number λ."
            ),
        },
    }


def compute_pca_analysis(
    student_names: List[str],
    skill_names: List[str],
    scores_matrix: List[List[Optional[float]]],
) -> Dict[str, Any]:
    """
    Perform Principal Component Analysis (PCA) on student performance data
    as an applied demonstration of Matrices, Eigenvalues, and Eigenvectors.
    """
    if not student_names or not skill_names or not scores_matrix:
        raise ValueError("Please provide student records and skill columns for PCA analysis.")
    if len(student_names) != len(scores_matrix):
        raise ValueError("Number of student names must match number of rows in the matrix.")
    if len(skill_names) < 2:
        raise ValueError("PCA requires at least 2 skill columns to compare relationships.")

    # Check for missing data and drop incomplete rows explicitly while notifying user
    valid_students: List[str] = []
    valid_rows: List[List[float]] = []
    excluded_students: List[str] = []

    for name, row in zip(student_names, scores_matrix):
        if len(row) != len(skill_names):
            excluded_students.append(f"{name} (incomplete columns)")
            continue
        has_missing = False
        parsed_row: List[float] = []
        for val in row:
            if val is None or val == "":
                has_missing = True
                break
            try:
                num = float(val)
            except (TypeError, ValueError):
                has_missing = True
                break
            if not np.isfinite(num):
                has_missing = True
                break
            parsed_row.append(num)
        if has_missing:
            excluded_students.append(name or "Unnamed student")
        else:
            valid_students.append(name or f"Student {len(valid_students) + 1}")
            valid_rows.append(parsed_row)

    if len(valid_rows) < 3:
        raise ValueError(
            f"PCA needs at least 3 complete student records to compute meaningful covariance "
            f"and variance patterns. Currently have {len(valid_rows)} complete record(s)."
        )

    raw_matrix = np.array(valid_rows, dtype=float)
    stds = np.std(raw_matrix, axis=0, ddof=1)
    zero_var_skills = [skill_names[i] for i, s in enumerate(stds) if s < 1e-9]
    if zero_var_skills:
        raise ValueError(
            f"Skill column(s) {', '.join(zero_var_skills)} have identical scores for all students "
            "(zero variance). Vary at least one score so standardization and covariance are defined."
        )

    # Step 3: Standardize measurements (mean = 0, std = 1 using sample std or StandardScaler)
    scaler = StandardScaler()
    standardized = scaler.fit_transform(raw_matrix)

    # Step 4: Calculate covariance matrix of standardized data
    cov_matrix = np.cov(standardized, rowvar=False)

    # Step 5 & 6: Eigenvalues and eigenvectors of covariance matrix, sorted descending
    eig_vals, eig_vecs = np.linalg.eigh(cov_matrix)
    order = np.argsort(eig_vals)[::-1]
    eig_vals = np.maximum(eig_vals[order], 0.0)
    eig_vecs = eig_vecs[:, order]

    # Stabilize sign of each eigenvector (largest absolute loading positive)
    for k in range(eig_vecs.shape[1]):
        max_i = int(np.argmax(np.abs(eig_vecs[:, k])))
        if eig_vecs[max_i, k] < 0:
            eig_vecs[:, k] = -eig_vecs[:, k]

    total_var = float(np.sum(eig_vals))
    explained_pct = [
        round(float((val / total_var) * 100.0), 2) if total_var > 0 else 0.0
        for val in eig_vals
    ]

    cumulative_pct: List[float] = []
    running = 0.0
    for pct in explained_pct:
        running = round(running + pct, 2)
        cumulative_pct.append(min(running, 100.0))

    # Cross-check projection via scikit-learn PCA and align sign with our stabilized eigenvectors
    n_components = min(len(skill_names), len(valid_rows))
    sklearn_pca = PCA(n_components=n_components)
    sklearn_pca.fit(standardized)
    projected = standardized @ eig_vecs

    components_info: List[Dict[str, Any]] = []
    for k in range(len(skill_names)):
        loadings = {
            skill_names[j]: round(float(eig_vecs[j, k]), 4)
            for j in range(len(skill_names))
        }
        dominant = sorted(
            loadings.items(),
            key=lambda item: abs(item[1]),
            reverse=True,
        )[:2]
        dominant_text = ", ".join([f"{name} ({val:+.2f})" for name, val in dominant])
        components_info.append({
            "component": f"PC{k + 1}",
            "eigenvalue": round(float(eig_vals[k]), 4),
            "variance_percent": explained_pct[k],
            "cumulative_percent": cumulative_pct[k],
            "eigenvector": [round(float(eig_vecs[j, k]), 4) for j in range(len(skill_names))],
            "loadings": loadings,
            "interpretation": (
                f"PC{k + 1} captures {explained_pct[k]}% of total score variation and is driven most by {dominant_text}."
            ),
        })

    student_projections: List[Dict[str, Any]] = []
    for i, s_name in enumerate(valid_students):
        entry: Dict[str, Any] = {
            "student": s_name,
            "pc1": round(float(projected[i, 0]), 4),
            "pc2": round(float(projected[i, 1]), 4) if projected.shape[1] >= 2 else 0.0,
            "average_score": round(float(np.mean(raw_matrix[i])), 2),
        }
        student_projections.append(entry)

    return {
        "students_included": valid_students,
        "students_excluded": excluded_students,
        "skill_names": skill_names,
        "raw_matrix": _round_matrix(raw_matrix, 2),
        "standardized_matrix": _round_matrix(standardized, 4),
        "covariance_matrix": _round_matrix(cov_matrix, 4),
        "eigenvalues": [round(float(v), 4) for v in eig_vals],
        "eigenvectors": _round_matrix(eig_vecs, 4),
        "components": components_info,
        "student_projections": student_projections,
        "sklearn_explained_variance_ratio": [
            round(float(r * 100.0), 2) for r in sklearn_pca.explained_variance_ratio_
        ],
        "summary_explanation": (
            f"Using {len(valid_students)} student records across {len(skill_names)} skills, "
            f"the first two principal components (PC1 and PC2) together explain "
            f"{cumulative_pct[1] if len(cumulative_pct) >= 2 else cumulative_pct[0]}% of the variation in student scores."
        ),
        "disclaimer": (
            "Note: PCA is a mathematical dimensionality-reduction technique using matrices, "
            "eigenvalues, and eigenvectors to summarize variation in recorded scores. "
            "It does not predict actual campus placement outcomes."
        ),
    }
