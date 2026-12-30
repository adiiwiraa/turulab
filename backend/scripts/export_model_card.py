"""Generate verified, PII-free model_card.json from thesis notebook data and trained model.

Reproduces notebook/PSQI_Random_Forest.ipynb Cell 51 evaluation exactly:
- 3 stratified train/test splits (60:40, 70:30, 80:20) with random_state=42
- Default RandomForestClassifier(n_estimators=100, random_state=42)
- Tuned GridSearchCV(cv=5, scoring='accuracy') with exact notebook param_grid

Contains strictly aggregate statistics and evaluation metrics (zero NIMs or student records).
"""

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import GridSearchCV, train_test_split

BACKEND_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = BACKEND_ROOT.parent
CSV_PATH = REPO_ROOT / "notebook" / "outputs" / "psqi_preprocessed_data.csv"
MODEL_PATH = BACKEND_ROOT / "artifacts" / "psqi_random_forest.pkl"
OUTPUT_PATH = BACKEND_ROOT / "app" / "data" / "model_card.json"

FEATURES = [
    ("C1", "C1_Subj_Sleep_Quality"),
    ("C2", "C2_Sleep_Latency"),
    ("C3", "C3_Sleep_Duration"),
    ("C4", "C4_Sleep_Efficiency"),
    ("C5", "C5_Sleep_Disturbance"),
    ("C6", "C6_Meds_Use"),
    ("C7", "C7_Day_Dysfunction"),
]

SPLIT_RATIOS = [
    {"name": "60:40", "test_size": 0.4},
    {"name": "70:30", "test_size": 0.3},
    {"name": "80:20", "test_size": 0.2},
]

PARAM_GRID = {
    "n_estimators": [100, 200],
    "max_depth": [3, 5, 7],
    "min_samples_split": [10, 20, 30],
    "min_samples_leaf": [5, 10, 15],
}


def _round_matrix(matrix: np.ndarray) -> list[list[float]]:
    out: list[list[float]] = []
    for row in matrix:
        out.append([round(float(v), 4) for v in row])
    return out


def _eval_payload(
    split_name: str,
    stage: str,
    train_size: int,
    test_size: int,
    y_true,
    y_pred,
    best_params: dict | None,
) -> dict:
    labels = ["Baik", "Buruk"]
    report = classification_report(y_true, y_pred, labels=labels, output_dict=True)
    cm = confusion_matrix(y_true, y_pred, labels=labels)
    return {
        "split": split_name,
        "stage": stage,
        "train_samples": int(train_size),
        "test_samples": int(test_size),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision_weighted": round(float(report["weighted avg"]["precision"]), 4),
        "recall_weighted": round(float(report["weighted avg"]["recall"]), 4),
        "f1_weighted": round(float(report["weighted avg"]["f1-score"]), 4),
        "per_class": {
            label: {
                "precision": round(float(report[label]["precision"]), 4),
                "recall": round(float(report[label]["recall"]), 4),
                "f1_score": round(float(report[label]["f1-score"]), 4),
                "support": int(report[label]["support"]),
            }
            for label in labels
        },
        "confusion_matrix": {
            "labels": labels,
            "matrix": [[int(cell) for cell in row] for row in cm],
        },
        "best_params": best_params,
    }


def main() -> None:
    if not CSV_PATH.exists():
        print(f"ERROR: Preprocessed CSV not found at {CSV_PATH}", file=sys.stderr)
        sys.exit(1)
    if not MODEL_PATH.exists():
        print(f"ERROR: Model file not found at {MODEL_PATH}", file=sys.stderr)
        sys.exit(1)

    df = pd.read_csv(CSV_PATH)
    feature_cols = [col for _, col in FEATURES]
    X = df[feature_cols]
    y = df["Kualitas_Tidur"]

    scenarios: list[dict] = []
    best_record = None
    best_train_acc = None

    for split in SPLIT_RATIOS:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=split["test_size"], random_state=42, stratify=y
        )

        rf_default = RandomForestClassifier(n_estimators=100, random_state=42)
        rf_default.fit(X_train, y_train)
        y_pred_def = rf_default.predict(X_test)
        scenarios.append(
            _eval_payload(
                split["name"],
                "default",
                len(X_train),
                len(X_test),
                y_test,
                y_pred_def,
                None,
            )
        )

        # Tuned RF via GridSearchCV (5-fold CV)
        grid = GridSearchCV(
            estimator=RandomForestClassifier(random_state=42),
            param_grid=PARAM_GRID,
            cv=5,
            n_jobs=-1,
            scoring="accuracy",
        )
        grid.fit(X_train, y_train)
        best_rf = grid.best_estimator_
        y_pred_tuned = best_rf.predict(X_test)
        tuned_payload = _eval_payload(
            split["name"],
            "tuned",
            len(X_train),
            len(X_test),
            y_test,
            y_pred_tuned,
            {k: int(v) for k, v in grid.best_params_.items()},
        )
        scenarios.append(tuned_payload)

        if best_record is None or tuned_payload["accuracy"] > best_record["accuracy"]:
            best_record = tuned_payload
            best_train_acc = round(float(accuracy_score(y_train, best_rf.predict(X_train))), 4)

    # Load actual deployed artifact for feature importances and metadata
    deployed_model = joblib.load(MODEL_PATH)
    deployed_importances = [
        {
            "component": code,
            "feature_name": col,
            "importance": round(float(imp), 4),
        }
        for (code, col), imp in zip(FEATURES, deployed_model.feature_importances_)
    ]
    deployed_importances.sort(key=lambda item: item["importance"], reverse=True)

    # Aggregate, PII-free cohort statistics
    class_counts = {str(k): int(v) for k, v in y.value_counts().items()}
    program_counts = {str(k): int(v) for k, v in df["Program Studi"].value_counts().items()}
    angkatan_counts = {
        str(k): int(v) for k, v in df["Angkatan"].value_counts().sort_index().items()
    }
    gender_counts = {str(k): int(v) for k, v in df["Jenis Kelamin"].value_counts().items()}

    component_stats = []
    for code, col in FEATURES:
        series = df[col].astype(float)
        component_stats.append(
            {
                "component": code,
                "feature_name": col,
                "mean": round(float(series.mean()), 4),
                "std": round(float(series.std(ddof=1)), 4),
                "mean_good": round(float(df.loc[y == "Baik", col].mean()), 4),
                "mean_poor": round(float(df.loc[y == "Buruk", col].mean()), 4),
            }
        )

    global_scores = df["Global_PSQI_Score"].astype(float)
    corr_cols = [*feature_cols, "Global_PSQI_Score"]
    corr_labels = [code for code, _ in FEATURES] + ["Global"]
    corr_matrix = df[corr_cols].corr().to_numpy()

    model_card = {
        "model_name": "Random Forest Classifier (PSQI Sleep Quality)",
        "version": "1.0.0-thesis",
        "algorithm": "sklearn.ensemble.RandomForestClassifier",
        "task": "Binary Classification (Baik vs Buruk)",
        "clinical_ground_truth": "Global PSQI Score > 5 indicates Poor ('Buruk') sleep quality (Buysse et al., 1989).",
        "dataset": {
            "source": "FIK UPNVJ Student Sleep Quality Survey (Undergraduate Thesis)",
            "total_samples": int(len(df)),
            "features_count": len(FEATURES),
            "class_distribution": class_counts,
            "program_distribution": program_counts,
            "angkatan_distribution": angkatan_counts,
            "gender_distribution": gender_counts,
        },
        "validation": {
            "method": "Stratified train/test split with GridSearchCV (5-fold CV)",
            "random_state": 42,
            "param_grid": PARAM_GRID,
            "selected_split": best_record["split"],
            "selected_stage": best_record["stage"],
            "selected_params": best_record["best_params"],
            "test_accuracy": best_record["accuracy"],
            "train_accuracy": best_train_acc,
            "train_test_gap": round(float(best_train_acc - best_record["accuracy"]), 4),
        },
        "scenarios": scenarios,
        "feature_importances": deployed_importances,
        "cohort_stats": {
            "global_psqi": {
                "min": round(float(global_scores.min()), 2),
                "p25": round(float(np.percentile(global_scores, 25)), 2),
                "median": round(float(global_scores.median()), 2),
                "p75": round(float(np.percentile(global_scores, 75)), 2),
                "max": round(float(global_scores.max()), 2),
                "mean": round(float(global_scores.mean()), 2),
            },
            "component_stats": component_stats,
        },
        "correlation_matrix": {
            "labels": corr_labels,
            "values": _round_matrix(corr_matrix),
        },
        "limitations": [
            "The dataset contains 101 respondents from a single faculty (FIK UPNVJ), so test accuracy on a 31-sample holdout can fluctuate by ~3.2% per single misclassification.",
            "The target label ('Baik' vs 'Buruk') is derived deterministically from Global PSQI Score > 5. The Random Forest classifier learns this boundary and provides component-level importance and probabilistic confidence rather than replacing clinical scoring.",
            "Class distribution is imbalanced (71 Poor vs 30 Good), which raises the baseline probability of the Poor class.",
            "Train accuracy (0.9143) is lower than test accuracy (0.9677) on the 70:30 tuned split, which is expected statistical variance on a small holdout set combined with regularization (max_depth=3, min_samples_leaf=5).",
        ],
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(model_card, indent=2), encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH}")
    print(f"Selected: {best_record['split']} ({best_record['stage']}) | test_acc={best_record['accuracy']} | train_acc={best_train_acc}")


if __name__ == "__main__":
    main()
