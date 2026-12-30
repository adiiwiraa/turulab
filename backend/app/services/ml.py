from dataclasses import dataclass
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd

from app.core.config import settings
from app.schemas.assessment import ComponentCode, FeatureContributionItem, SleepLabel

FEATURE_COLUMNS: tuple[tuple[ComponentCode, str], ...] = (
    ("C1", "C1_Subj_Sleep_Quality"),
    ("C2", "C2_Sleep_Latency"),
    ("C3", "C3_Sleep_Duration"),
    ("C4", "C4_Sleep_Efficiency"),
    ("C5", "C5_Sleep_Disturbance"),
    ("C6", "C6_Meds_Use"),
    ("C7", "C7_Day_Dysfunction"),
)


@dataclass(frozen=True)
class MLPredictionOutput:
    predicted_result: SleepLabel
    prob_good: float
    prob_poor: float
    base_value_poor: float
    feature_contributions: list[FeatureContributionItem]


class SleepModelService:
    def __init__(self, model_path: str | Path | None = None) -> None:
        self.model_path = Path(model_path or settings.model_path)
        self._model = None

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def load(self) -> None:
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found at {self.model_path}")
        self._model = joblib.load(self.model_path)

    def _ensure_loaded(self):
        if self._model is None:
            self.load()
        return self._model

    def predict_with_contributions(
        self, scores: dict[ComponentCode, int]
    ) -> MLPredictionOutput:
        """Predict class probabilities and Saabas path attributions summing to prob_poor.

        Expects C1-C7 scores mapped in FEATURE_COLUMNS order.
        """
        model = self._ensure_loaded()
        feature_names = [feat for _, feat in FEATURE_COLUMNS]
        ordered_values = [int(scores[code]) for code, _ in FEATURE_COLUMNS]

        X_df = pd.DataFrame([ordered_values], columns=feature_names)
        X_np = X_df.to_numpy(dtype=np.float32)

        raw_prediction = str(model.predict(X_df)[0])
        predicted_result: SleepLabel = "Buruk" if raw_prediction == "Buruk" else "Baik"

        classes = [str(c) for c in model.classes_]
        good_idx = classes.index("Baik")
        poor_idx = classes.index("Buruk")

        probs = model.predict_proba(X_df)[0]
        prob_good = float(probs[good_idx])
        prob_poor = float(probs[poor_idx])

        n_features = len(FEATURE_COLUMNS)
        contrib_sum = np.zeros(n_features, dtype=np.float64)
        base_values: list[float] = []

        for estimator in model.estimators_:
            tree = estimator.tree_
            node_values = tree.value[:, 0, :]
            row_totals = node_values.sum(axis=1)
            probs_poor = np.where(row_totals > 0, node_values[:, poor_idx] / row_totals, 0.0)

            base_values.append(float(probs_poor[0]))

            node_indices = estimator.decision_path(X_np).indices
            for i in range(len(node_indices) - 1):
                parent = int(node_indices[i])
                child = int(node_indices[i + 1])
                feature_idx = int(tree.feature[parent])
                if feature_idx >= 0:
                    contrib_sum[feature_idx] += float(probs_poor[child] - probs_poor[parent])

        n_trees = len(model.estimators_)
        base_value_poor = float(np.mean(base_values))
        mean_contribs = contrib_sum / n_trees

        items: list[FeatureContributionItem] = []
        for idx, (code, feat_name) in enumerate(FEATURE_COLUMNS):
            value = float(mean_contribs[idx])
            if value > 1e-6:
                direction: Literal["increases_poor_risk", "decreases_poor_risk", "neutral"] = (
                    "increases_poor_risk"
                )
            elif value < -1e-6:
                direction = "decreases_poor_risk"
            else:
                direction = "neutral"

            items.append(
                FeatureContributionItem(
                    component=code,
                    feature_name=feat_name,
                    score=int(scores[code]),
                    contribution=round(value, 6),
                    direction=direction,
                )
            )

        items.sort(key=lambda item: abs(item.contribution), reverse=True)

        return MLPredictionOutput(
            predicted_result=predicted_result,
            prob_good=round(prob_good, 6),
            prob_poor=round(prob_poor, 6),
            base_value_poor=round(base_value_poor, 6),
            feature_contributions=items,
        )


ml_service = SleepModelService()
