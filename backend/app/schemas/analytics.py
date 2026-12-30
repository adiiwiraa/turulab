from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.schemas.assessment import ComponentCode, SleepLabel


class LabelCount(BaseModel):
    label: str
    count: int


class GroupSleepBreakdown(BaseModel):
    group: str
    good: int
    poor: int
    total: int
    mean_psqi: float


class MonthlySleepTrend(BaseModel):
    period: str
    good: int
    poor: int
    total: int
    mean_psqi: float


class ComponentAverage(BaseModel):
    component: ComponentCode
    mean: float
    std: float


class CorrelationMatrix(BaseModel):
    labels: list[str]
    values: list[list[float]]


class ScatterPoint(BaseModel):
    duration_hours: float
    efficiency_pct: float
    global_psqi_score: int
    predicted_result: SleepLabel


class PSQIPercentiles(BaseModel):
    min: float
    p25: float
    p50: float
    p75: float
    max: float
    mean: float


class AdminKPIs(BaseModel):
    total_students: int
    total_assessments: int
    poor_sleep_count: int
    good_sleep_count: int
    poor_sleep_rate_pct: float
    mean_global_psqi: float
    period_label: str


class AdminAnalyticsResponse(BaseModel):
    kpis: AdminKPIs
    result_distribution: list[LabelCount]
    by_program: list[GroupSleepBreakdown]
    by_angkatan: list[GroupSleepBreakdown]
    by_gender: list[GroupSleepBreakdown]
    monthly_trend: list[MonthlySleepTrend]
    component_averages: list[ComponentAverage]
    correlation_matrix: CorrelationMatrix
    duration_efficiency_scatter: list[ScatterPoint]
    psqi_percentiles: PSQIPercentiles


class AdminAssessmentRow(BaseModel):
    id: str
    user_id: str
    user_full_name: str
    user_email: str
    user_nim: str | None = None
    user_program_studi: str | None = None
    user_angkatan: str | None = None
    user_jenis_kelamin: str | None = None
    created_at: datetime
    c1: int
    c2: int
    c3: int
    c4: int
    c5: int
    c6: int
    c7: int
    global_psqi_score: int
    clinical_result: SleepLabel
    predicted_result: SleepLabel
    ml_probability_poor: float
    highest_score_component: ComponentCode | None = None
    highest_score_components: list[ComponentCode]
    sleep_duration_hours: float
    sleep_efficiency_pct: float


class PaginatedAdminAssessments(BaseModel):
    items: list[AdminAssessmentRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class AdminUserRow(BaseModel):
    id: str
    email: str
    full_name: str
    nim: str | None = None
    jenis_kelamin: str | None = None
    angkatan: str | None = None
    program_studi: str | None = None
    role: str
    assessment_count: int
    latest_psqi_score: int | None = None
    latest_result: SleepLabel | None = None
    created_at: datetime


class PaginatedAdminUsers(BaseModel):
    items: list[AdminUserRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class HealthResponse(BaseModel):
    status: Literal["ok"]
    model_loaded: bool
    database: Literal["ok", "error"]
    version: str
