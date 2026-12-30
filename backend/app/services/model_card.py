import json
from pathlib import Path
from typing import Any

from app.core.config import settings
from app.schemas.assessment import ComponentCode


class ModelCardService:
    def __init__(self, card_path: str | Path | None = None) -> None:
        self.card_path = Path(card_path or settings.model_card_path)
        self._cache: dict[str, Any] | None = None

    def get_model_card(self) -> dict[str, Any]:
        if self._cache is None:
            if not self.card_path.exists():
                raise FileNotFoundError(f"Model card JSON not found at {self.card_path}")
            self._cache = json.loads(self.card_path.read_text(encoding="utf-8"))
        return self._cache

    def get_cohort_component_means(self) -> dict[ComponentCode, float] | None:
        try:
            card = self.get_model_card()
        except FileNotFoundError:
            return None
        stats = card.get("cohort_stats", {}).get("component_stats", [])
        if not stats:
            return None
        return {row["component"]: float(row["mean"]) for row in stats}


model_card_service = ModelCardService()
