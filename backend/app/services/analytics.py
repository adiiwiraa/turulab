import csv
import io
import json
import math
from collections import defaultdict
from datetime import datetime, timezone

import numpy as np
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.entities import Assessment, User
from app.schemas.analytics import (
    AdminAnalyticsResponse,
    AdminAssessmentRow,
    AdminKPIs,
    AdminUserRow,
    ComponentAverage,
    CorrelationMatrix,
    GroupSleepBreakdown,
    LabelCount,
    MonthlySleepTrend,
    PaginatedAdminAssessments,
    PaginatedAdminUsers,
    PSQIPercentiles,
    ScatterPoint,
)
from app.schemas.assessment import ComponentCode, SleepLabel
from app.services.psqi import COMPONENT_KEYS

CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def sanitize_csv_cell(value: object) -> str:
    """Prefix spreadsheet formula triggers so exported CSV cells open safely."""
    if value is None:
        return ""
    text = str(value)
    if text and text[0] in CSV_FORMULA_PREFIXES:
        return f"'{text}"
    return text


def get_academic_date_range(
    academic_year: str | None, semester: str | None
) -> tuple[datetime | None, datetime | None, str]:
    """Map academic year strings to UTC bounds (Ganjil: Aug 1-Jan 31, Genap: Feb 1-Jul 31)."""
    if not academic_year:
        return None, None, "All Time"
    try:
        start_year_str, end_year_str = academic_year.split("/")
        start_year, end_year = int(start_year_str), int(end_year_str)
    except ValueError:
        return None, None, "All Time"

    if semester == "Genap":
        return (
            datetime(end_year, 2, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(end_year, 7, 31, 23, 59, 59, tzinfo=timezone.utc),
            f"Even {academic_year}",
        )
    if semester == "Ganjil":
        return (
            datetime(start_year, 8, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(end_year, 1, 31, 23, 59, 59, tzinfo=timezone.utc),
            f"Odd {academic_year}",
        )
    return (
        datetime(start_year, 8, 1, 0, 0, 0, tzinfo=timezone.utc),
        datetime(end_year, 7, 31, 23, 59, 59, tzinfo=timezone.utc),
        f"AY {academic_year}",
    )


def _matches_calendar_filter(
    dt: datetime, years: list[int] | None, months: list[int] | None
) -> bool:
    if years and dt.year not in years:
        return False
    if months and dt.month not in months:
        return False
    return True


def _load_filtered_assessments(
    db: Session,
    *,
    filter_mode: str = "all",
    academic_year: str | None = None,
    semester: str | None = None,
    years: list[int] | None = None,
    months: list[int] | None = None,
    search: str | None = None,
) -> tuple[list[Assessment], str]:
    stmt = (
        select(Assessment)
        .options(joinedload(Assessment.user))
        .order_by(Assessment.created_at.desc())
    )

    period_label = "All Time"
    if filter_mode == "academic" and academic_year:
        start_dt, end_dt, period_label = get_academic_date_range(academic_year, semester)
        if start_dt and end_dt:
            stmt = stmt.where(Assessment.created_at >= start_dt, Assessment.created_at <= end_dt)
    elif filter_mode == "calendar" and (years or months):
        if years:
            min_y, max_y = min(years), max(years)
            stmt = stmt.where(
                Assessment.created_at >= datetime(min_y, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
                Assessment.created_at <= datetime(max_y, 12, 31, 23, 59, 59, tzinfo=timezone.utc),
            )
            year_label = ",".join(str(y) for y in sorted(years))
            period_label = f"Calendar {year_label}"
        if months:
            month_label = ",".join(f"{m:02d}" for m in sorted(months))
            period_label = (
                f"{period_label} (M: {month_label})" if years else f"Months {month_label}"
            )

    rows = list(db.execute(stmt).scalars().all())

    if filter_mode == "calendar" and (years or months):
        rows = [r for r in rows if _matches_calendar_filter(r.created_at, years, months)]

    if search and search.strip():
        term = search.strip().lower()
        rows = [
            r
            for r in rows
            if term in (r.user.full_name or "").lower()
            or term in (r.user.email or "").lower()
            or term in (r.user.nim or "").lower()
            or term in (r.user.program_studi or "").lower()
        ]

    return rows, period_label


def _group_breakdown(
    rows: list[Assessment], key_fn
) -> list[GroupSleepBreakdown]:
    buckets: dict[str, dict[str, list[int] | int]] = defaultdict(
        lambda: {"good": 0, "poor": 0, "scores": []}
    )
    for row in rows:
        label = key_fn(row) or "Unspecified"
        if row.predicted_result == "Baik":
            buckets[label]["good"] += 1  # type: ignore[operator]
        else:
            buckets[label]["poor"] += 1  # type: ignore[operator]
        buckets[label]["scores"].append(row.global_psqi_score)  # type: ignore[union-attr]

    result: list[GroupSleepBreakdown] = []
    for group in sorted(buckets.keys()):
        good = int(buckets[group]["good"])  # type: ignore[arg-type]
        poor = int(buckets[group]["poor"])  # type: ignore[arg-type]
        scores: list[int] = buckets[group]["scores"]  # type: ignore[assignment]
        total = good + poor
        mean_psqi = round(float(np.mean(scores)), 2) if scores else 0.0
        result.append(
            GroupSleepBreakdown(
                group=group, good=good, poor=poor, total=total, mean_psqi=mean_psqi
            )
        )
    return result


def build_admin_analytics(
    db: Session,
    *,
    filter_mode: str = "all",
    academic_year: str | None = None,
    semester: str | None = None,
    years: list[int] | None = None,
    months: list[int] | None = None,
) -> AdminAnalyticsResponse:
    rows, period_label = _load_filtered_assessments(
        db,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=years,
        months=months,
    )

    total_students_stmt = select(func.count(User.id)).where(User.role != "admin")
    if filter_mode == "academic" and academic_year:
        start_dt, end_dt, _ = get_academic_date_range(academic_year, semester)
        if start_dt and end_dt:
            total_students_stmt = total_students_stmt.where(
                User.created_at >= start_dt, User.created_at <= end_dt
            )
    total_students = int(db.execute(total_students_stmt).scalar_one())

    total_assessments = len(rows)
    good_count = sum(1 for r in rows if r.predicted_result == "Baik")
    poor_count = total_assessments - good_count
    poor_rate = round((poor_count / total_assessments) * 100.0, 1) if total_assessments else 0.0
    all_scores = [r.global_psqi_score for r in rows]
    mean_psqi = round(float(np.mean(all_scores)), 2) if all_scores else 0.0

    # Monthly trend
    monthly_buckets: dict[str, list[Assessment]] = defaultdict(list)
    for row in rows:
        period_key = row.created_at.strftime("%Y-%m")
        monthly_buckets[period_key].append(row)

    monthly_trend: list[MonthlySleepTrend] = []
    for period in sorted(monthly_buckets.keys()):
        bucket = monthly_buckets[period]
        m_good = sum(1 for r in bucket if r.predicted_result == "Baik")
        m_poor = len(bucket) - m_good
        m_mean = round(float(np.mean([r.global_psqi_score for r in bucket])), 2)
        monthly_trend.append(
            MonthlySleepTrend(
                period=period,
                good=m_good,
                poor=m_poor,
                total=len(bucket),
                mean_psqi=m_mean,
            )
        )

    # Component averages & correlation matrix
    matrix_labels = [*COMPONENT_KEYS, "Global"]
    component_averages: list[ComponentAverage] = []
    matrix_values: list[list[float]] = []

    if total_assessments > 0:
        cols: list[np.ndarray] = [
            np.array([getattr(r, f"c{i}") for r in rows], dtype=np.float64)
            for i in range(1, 8)
        ]
        for idx, code in enumerate(COMPONENT_KEYS):
            std_val = float(np.std(cols[idx], ddof=1)) if total_assessments > 1 else 0.0
            component_averages.append(
                ComponentAverage(
                    component=code,
                    mean=round(float(np.mean(cols[idx])), 2),
                    std=round(std_val, 2),
                )
            )
        global_col = np.array(all_scores, dtype=np.float64)
        all_cols = [*cols, global_col]
        if total_assessments >= 2:
            corr = np.corrcoef(all_cols)
            for r_idx in range(len(matrix_labels)):
                row_vals: list[float] = []
                for c_idx in range(len(matrix_labels)):
                    val = float(corr[r_idx, c_idx])
                    row_vals.append(0.0 if math.isnan(val) else round(val, 2))
                matrix_values.append(row_vals)
        else:
            matrix_values = [
                [1.0 if r == c else 0.0 for c in range(len(matrix_labels))]
                for r in range(len(matrix_labels))
            ]
    else:
        for code in COMPONENT_KEYS:
            component_averages.append(ComponentAverage(component=code, mean=0.0, std=0.0))
        matrix_values = [
            [0.0 for _ in range(len(matrix_labels))]
            for _ in range(len(matrix_labels))
        ]

    # Scatter points
    scatter = [
        ScatterPoint(
            duration_hours=round(float(r.p4_sleep_duration), 2),
            efficiency_pct=round(float(r.sleep_efficiency_pct), 1),
            global_psqi_score=int(r.global_psqi_score),
            predicted_result="Buruk" if r.predicted_result == "Buruk" else "Baik",
        )
        for r in rows
    ]

    if all_scores:
        arr = np.array(all_scores, dtype=np.float64)
        percentiles = PSQIPercentiles(
            min=round(float(np.min(arr)), 1),
            p25=round(float(np.percentile(arr, 25)), 1),
            p50=round(float(np.percentile(arr, 50)), 1),
            p75=round(float(np.percentile(arr, 75)), 1),
            max=round(float(np.max(arr)), 1),
            mean=mean_psqi,
        )
    else:
        percentiles = PSQIPercentiles(min=0, p25=0, p50=0, p75=0, max=0, mean=0)

    return AdminAnalyticsResponse(
        kpis=AdminKPIs(
            total_students=total_students,
            total_assessments=total_assessments,
            poor_sleep_count=poor_count,
            good_sleep_count=good_count,
            poor_sleep_rate_pct=poor_rate,
            mean_global_psqi=mean_psqi,
            period_label=period_label,
        ),
        result_distribution=[
            LabelCount(label="Baik", count=good_count),
            LabelCount(label="Buruk", count=poor_count),
        ],
        by_program=_group_breakdown(rows, lambda r: r.user.program_studi),
        by_angkatan=_group_breakdown(rows, lambda r: r.user.angkatan),
        by_gender=_group_breakdown(rows, lambda r: r.user.jenis_kelamin),
        monthly_trend=monthly_trend,
        component_averages=component_averages,
        correlation_matrix=CorrelationMatrix(labels=matrix_labels, values=matrix_values),
        duration_efficiency_scatter=scatter,
        psqi_percentiles=percentiles,
    )


def list_admin_assessments(
    db: Session,
    *,
    page: int = 1,
    page_size: int = 10,
    filter_mode: str = "all",
    academic_year: str | None = None,
    semester: str | None = None,
    years: list[int] | None = None,
    months: list[int] | None = None,
    search: str | None = None,
) -> PaginatedAdminAssessments:
    rows, _ = _load_filtered_assessments(
        db,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=years,
        months=months,
        search=search,
    )
    total = len(rows)
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
    safe_page = min(max(1, page), total_pages)
    start = (safe_page - 1) * page_size
    page_rows = rows[start : start + page_size]

    items: list[AdminAssessmentRow] = []
    for r in page_rows:
        top_list_raw = json.loads(r.highest_score_components_json or "[]")
        top_list: list[ComponentCode] = [
            c for c in top_list_raw if c in COMPONENT_KEYS
        ]
        items.append(
            AdminAssessmentRow(
                id=r.id,
                user_id=r.user_id,
                user_full_name=r.user.full_name,
                user_email=r.user.email,
                user_nim=r.user.nim,
                user_program_studi=r.user.program_studi,
                user_angkatan=r.user.angkatan,
                user_jenis_kelamin=r.user.jenis_kelamin,
                created_at=r.created_at,
                c1=r.c1,
                c2=r.c2,
                c3=r.c3,
                c4=r.c4,
                c5=r.c5,
                c6=r.c6,
                c7=r.c7,
                global_psqi_score=r.global_psqi_score,
                clinical_result="Buruk" if r.clinical_result == "Buruk" else "Baik",
                predicted_result="Buruk" if r.predicted_result == "Buruk" else "Baik",
                ml_probability_poor=r.ml_probability_poor,
                highest_score_component=(
                    r.highest_score_component
                    if r.highest_score_component in COMPONENT_KEYS
                    else None
                ),
                highest_score_components=top_list,
                sleep_duration_hours=r.p4_sleep_duration,
                sleep_efficiency_pct=r.sleep_efficiency_pct,
            )
        )

    return PaginatedAdminAssessments(
        items=items,
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
    )


def list_admin_users(
    db: Session,
    *,
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    angkatan: str | None = None,
    program_studi: str | None = None,
) -> PaginatedAdminUsers:
    stmt = (
        select(User)
        .options(joinedload(User.assessments))
        .where(User.role != "admin")
        .order_by(User.created_at.desc())
    )
    if angkatan:
        stmt = stmt.where(User.angkatan == angkatan)
    if program_studi:
        stmt = stmt.where(User.program_studi == program_studi)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                User.full_name.ilike(pattern),
                User.email.ilike(pattern),
                User.nim.ilike(pattern),
                User.program_studi.ilike(pattern),
            )
        )

    users = list(db.execute(stmt).unique().scalars().all())
    total = len(users)
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
    safe_page = min(max(1, page), total_pages)
    start = (safe_page - 1) * page_size
    page_users = users[start : start + page_size]

    items: list[AdminUserRow] = []
    for u in page_users:
        sorted_a = sorted(u.assessments, key=lambda a: a.created_at, reverse=True)
        latest = sorted_a[0] if sorted_a else None
        latest_result: SleepLabel | None = None
        if latest is not None:
            latest_result = "Buruk" if latest.predicted_result == "Buruk" else "Baik"
        items.append(
            AdminUserRow(
                id=u.id,
                email=u.email,
                full_name=u.full_name,
                nim=u.nim,
                jenis_kelamin=u.jenis_kelamin,
                angkatan=u.angkatan,
                program_studi=u.program_studi,
                role=u.role,
                assessment_count=len(sorted_a),
                latest_psqi_score=latest.global_psqi_score if latest else None,
                latest_result=latest_result,
                created_at=u.created_at,
            )
        )

    return PaginatedAdminUsers(
        items=items,
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
    )


def export_assessments_csv(
    db: Session,
    *,
    filter_mode: str = "all",
    academic_year: str | None = None,
    semester: str | None = None,
    years: list[int] | None = None,
    months: list[int] | None = None,
    search: str | None = None,
) -> tuple[str, str]:
    rows, _ = _load_filtered_assessments(
        db,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=years,
        months=months,
        search=search,
    )

    buffer = io.StringIO()
    writer = csv.writer(buffer, quoting=csv.QUOTE_MINIMAL)
    writer.writerow(
        [
            "assessment_id",
            "full_name",
            "email",
            "nim",
            "gender",
            "phone",
            "cohort_year",
            "study_program",
            "p1_bed_time",
            "p2_latency_minutes",
            "p3_wake_time",
            "p4_sleep_duration_hours",
            "time_in_bed_hours",
            "sleep_efficiency_pct",
            "p5_1",
            "p5_2",
            "p5_3",
            "p5_4",
            "p5_5",
            "p5_6",
            "p5_7",
            "p5_8",
            "p5_9",
            "p5_10",
            "p5_10_detail",
            "p6",
            "p7",
            "p8",
            "p9",
            "c1",
            "c2",
            "c3",
            "c4",
            "c5",
            "c6",
            "c7",
            "global_psqi_score",
            "clinical_result",
            "ml_predicted_result",
            "ml_probability_poor",
            "highest_components",
            "created_at",
        ]
    )

    for r in rows:
        highest_list = json.loads(r.highest_score_components_json or "[]")
        writer.writerow(
            [
                sanitize_csv_cell(r.id),
                sanitize_csv_cell(r.user.full_name),
                sanitize_csv_cell(r.user.email),
                sanitize_csv_cell(r.user.nim),
                sanitize_csv_cell(r.user.jenis_kelamin),
                sanitize_csv_cell(r.user.no_telepon),
                sanitize_csv_cell(r.user.angkatan),
                sanitize_csv_cell(r.user.program_studi),
                sanitize_csv_cell(r.p1_usual_bed_time),
                r.p2_sleep_latency,
                sanitize_csv_cell(r.p3_usual_wake_time),
                r.p4_sleep_duration,
                r.time_in_bed_hours,
                r.sleep_efficiency_pct,
                r.p5_1,
                r.p5_2,
                r.p5_3,
                r.p5_4,
                r.p5_5,
                r.p5_6,
                r.p5_7,
                r.p5_8,
                r.p5_9,
                r.p5_10,
                sanitize_csv_cell(r.answer_p5_10),
                r.p6,
                r.p7,
                r.p8,
                r.p9,
                r.c1,
                r.c2,
                r.c3,
                r.c4,
                r.c5,
                r.c6,
                r.c7,
                r.global_psqi_score,
                sanitize_csv_cell(r.clinical_result),
                sanitize_csv_cell(r.predicted_result),
                round(r.ml_probability_poor, 4),
                sanitize_csv_cell(";".join(highest_list)),
                sanitize_csv_cell(r.created_at.isoformat()),
            ]
        )

    filename = "turulab_assessments"
    if filter_mode == "academic" and academic_year:
        safe_ay = academic_year.replace("/", "-")
        sem = f"_{semester.lower()}" if semester else "_full"
        filename += f"_ay_{safe_ay}{sem}"
    elif filter_mode == "calendar":
        filename += "_calendar"
    filename += ".csv"

    return buffer.getvalue(), filename
