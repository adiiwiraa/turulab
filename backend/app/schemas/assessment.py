import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

TIME_PATTERN = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$")
ComponentCode = Literal["C1", "C2", "C3", "C4", "C5", "C6", "C7"]
SleepLabel = Literal["Baik", "Buruk"]


class PSQIInput(BaseModel):
    p1: str = Field(description="Usual bedtime in 24-hour HH:MM format.")
    p2: int = Field(ge=0, le=600, description="Minutes usually taken to fall asleep.")
    p3: str = Field(description="Usual wake time in 24-hour HH:MM format.")
    p4: float = Field(ge=0.0, le=24.0, description="Actual hours of sleep per night.")

    p5_1: int = Field(ge=0, le=3)
    p5_2: int = Field(ge=0, le=3)
    p5_3: int = Field(ge=0, le=3)
    p5_4: int = Field(ge=0, le=3)
    p5_5: int = Field(ge=0, le=3)
    p5_6: int = Field(ge=0, le=3)
    p5_7: int = Field(ge=0, le=3)
    p5_8: int = Field(ge=0, le=3)
    p5_9: int = Field(ge=0, le=3)
    p5_10: int = Field(ge=0, le=3)
    answer_p5_10: str | None = Field(default=None, max_length=200)

    p6: int = Field(ge=0, le=3)
    p7: int = Field(ge=0, le=3)
    p8: int = Field(ge=0, le=3)
    p9: int = Field(ge=0, le=3)

    @field_validator("p1", "p3")
    @classmethod
    def validate_and_normalize_time(cls, value: str) -> str:
        match = TIME_PATTERN.match(value.strip())
        if not match:
            raise ValueError("Time must be in valid 24-hour HH:MM format (e.g. 23:00).")
        return f"{match.group(1)}:{match.group(2)}"

    @model_validator(mode="after")
    def validate_cross_fields(self) -> "PSQIInput":
        if self.p1 == self.p3:
            raise ValueError("Bedtime (p1) and wake time (p3) cannot be identical.")
        if self.p5_10 == 0:
            self.answer_p5_10 = None
        elif self.answer_p5_10 is not None:
            cleaned = self.answer_p5_10.strip()
            self.answer_p5_10 = cleaned or None
        return self


class PSQIAudit(BaseModel):
    bed_time: str
    wake_time: str
    time_in_bed_hours: float
    actual_sleep_hours: float
    sleep_efficiency_pct: float
    efficiency_over_100_flag: bool
    latency_minutes: int
    p2_subscore: int
    latency_sum: int
    disturbance_sum: int
    daytime_dysfunction_sum: int
    c1_rule: str
    c2_rule: str
    c3_rule: str
    c4_rule: str
    c5_rule: str
    c6_rule: str
    c7_rule: str
    clinical_cutoff_note: str


class FeatureContributionItem(BaseModel):
    component: ComponentCode
    feature_name: str
    score: int
    contribution: float
    direction: Literal["increases_poor_risk", "decreases_poor_risk", "neutral"]


class MLProbabilities(BaseModel):
    good: float
    poor: float


class PredictionResult(BaseModel):
    scores: dict[ComponentCode, int]
    global_psqi_score: int
    clinical_result: SleepLabel
    predicted_result: SleepLabel
    clinical_ml_agreement: bool
    probabilities: MLProbabilities
    base_value_poor: float
    highest_score_component: ComponentCode | None
    highest_score_components: list[ComponentCode]
    highest_score_value: int
    feature_contributions: list[FeatureContributionItem]
    audit: PSQIAudit
    cohort_component_means: dict[ComponentCode, float] | None = None


class AssessmentRecord(BaseModel):
    id: str
    user_id: str
    created_at: datetime
    inputs: PSQIInput
    result: PredictionResult


class UserHistorySummary(BaseModel):
    total_assessments: int
    latest_global_score: int | None = None
    average_global_score: float | None = None
    score_delta_vs_previous: int | None = None


class UserHistoryResponse(BaseModel):
    summary: UserHistorySummary
    items: list[AssessmentRecord]
