import json

import numpy as np
from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import Assessment, User
from app.schemas.assessment import (
    AssessmentRecord,
    ComponentCode,
    FeatureContributionItem,
    MLProbabilities,
    PredictionResult,
    PSQIInput,
    UserHistoryResponse,
    UserHistorySummary,
)
from app.services.ml import ml_service
from app.services.model_card import model_card_service
from app.services.psqi import COMPONENT_KEYS, score_psqi

router = APIRouter(prefix="/assessments", tags=["assessments"])


def _run_pipeline(payload: PSQIInput) -> PredictionResult:
    scoring = score_psqi(payload)
    ml_out = ml_service.predict_with_contributions(scoring.scores)
    cohort_means = model_card_service.get_cohort_component_means()

    return PredictionResult(
        scores=scoring.scores,
        global_psqi_score=scoring.global_psqi_score,
        clinical_result=scoring.clinical_result,
        predicted_result=ml_out.predicted_result,
        clinical_ml_agreement=(scoring.clinical_result == ml_out.predicted_result),
        probabilities=MLProbabilities(good=ml_out.prob_good, poor=ml_out.prob_poor),
        base_value_poor=ml_out.base_value_poor,
        highest_score_component=scoring.highest_score_component,
        highest_score_components=scoring.highest_score_components,
        highest_score_value=scoring.highest_score_value,
        feature_contributions=ml_out.feature_contributions,
        audit=scoring.audit,
        cohort_component_means=cohort_means,
    )


def _record_from_orm(row: Assessment) -> AssessmentRecord:
    raw_input = PSQIInput(
        p1=row.p1_usual_bed_time,
        p2=row.p2_sleep_latency,
        p3=row.p3_usual_wake_time,
        p4=row.p4_sleep_duration,
        p5_1=row.p5_1,
        p5_2=row.p5_2,
        p5_3=row.p5_3,
        p5_4=row.p5_4,
        p5_5=row.p5_5,
        p5_6=row.p5_6,
        p5_7=row.p5_7,
        p5_8=row.p5_8,
        p5_9=row.p5_9,
        p5_10=row.p5_10,
        answer_p5_10=row.answer_p5_10,
        p6=row.p6,
        p7=row.p7,
        p8=row.p8,
        p9=row.p9,
    )
    scoring = score_psqi(raw_input)
    contrib_blob = json.loads(row.feature_contributions_json or "{}")
    stored_items = contrib_blob.get("items", [])
    contributions = [FeatureContributionItem(**item) for item in stored_items]
    base_value_poor = float(contrib_blob.get("base_value_poor", 0.703))

    top_raw = json.loads(row.highest_score_components_json or "[]")
    top_list: list[ComponentCode] = [c for c in top_raw if c in COMPONENT_KEYS]
    cohort_means = model_card_service.get_cohort_component_means()

    return AssessmentRecord(
        id=row.id,
        user_id=row.user_id,
        created_at=row.created_at,
        inputs=raw_input,
        result=PredictionResult(
            scores=scoring.scores,
            global_psqi_score=row.global_psqi_score,
            clinical_result="Buruk" if row.clinical_result == "Buruk" else "Baik",
            predicted_result="Buruk" if row.predicted_result == "Buruk" else "Baik",
            clinical_ml_agreement=(row.clinical_result == row.predicted_result),
            probabilities=MLProbabilities(
                good=round(row.ml_probability_good, 6),
                poor=round(row.ml_probability_poor, 6),
            ),
            base_value_poor=round(base_value_poor, 6),
            highest_score_component=(
                row.highest_score_component
                if row.highest_score_component in COMPONENT_KEYS
                else None
            ),
            highest_score_components=top_list,
            highest_score_value=max(scoring.scores.values()),
            feature_contributions=contributions,
            audit=scoring.audit,
            cohort_component_means=cohort_means,
        ),
    )


@router.post("/simulate", response_model=PredictionResult, summary="Run guest PSQI simulation")
def simulate_assessment(payload: PSQIInput) -> PredictionResult:
    return _run_pipeline(payload)


@router.post(
    "",
    response_model=AssessmentRecord,
    status_code=status.HTTP_201_CREATED,
    summary="Submit and store PSQI assessment",
)
def create_assessment(
    payload: PSQIInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssessmentRecord:
    result = _run_pipeline(payload)
    contrib_blob = {
        "base_value_poor": result.base_value_poor,
        "items": [item.model_dump() for item in result.feature_contributions],
    }

    row = Assessment(
        user_id=current_user.id,
        p1_usual_bed_time=payload.p1,
        p2_sleep_latency=payload.p2,
        p3_usual_wake_time=payload.p3,
        p4_sleep_duration=payload.p4,
        p5_1=payload.p5_1,
        p5_2=payload.p5_2,
        p5_3=payload.p5_3,
        p5_4=payload.p5_4,
        p5_5=payload.p5_5,
        p5_6=payload.p5_6,
        p5_7=payload.p5_7,
        p5_8=payload.p5_8,
        p5_9=payload.p5_9,
        p5_10=payload.p5_10,
        answer_p5_10=payload.answer_p5_10,
        p6=payload.p6,
        p7=payload.p7,
        p8=payload.p8,
        p9=payload.p9,
        c1=result.scores["C1"],
        c2=result.scores["C2"],
        c3=result.scores["C3"],
        c4=result.scores["C4"],
        c5=result.scores["C5"],
        c6=result.scores["C6"],
        c7=result.scores["C7"],
        global_psqi_score=result.global_psqi_score,
        clinical_result=result.clinical_result,
        predicted_result=result.predicted_result,
        ml_probability_good=result.probabilities.good,
        ml_probability_poor=result.probabilities.poor,
        highest_score_component=result.highest_score_component,
        highest_score_components_json=json.dumps(result.highest_score_components),
        time_in_bed_hours=result.audit.time_in_bed_hours,
        sleep_efficiency_pct=result.audit.sleep_efficiency_pct,
        feature_contributions_json=json.dumps(contrib_blob),
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    return AssessmentRecord(
        id=row.id,
        user_id=row.user_id,
        created_at=row.created_at,
        inputs=payload,
        result=result,
    )


@router.get("/me", response_model=UserHistoryResponse, summary="List current user assessments")
def get_my_assessments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserHistoryResponse:
    rows = list(
        db.execute(
            select(Assessment)
            .where(Assessment.user_id == current_user.id)
            .order_by(Assessment.created_at.desc())
        )
        .scalars()
        .all()
    )
    items = [_record_from_orm(r) for r in rows]
    total = len(items)
    latest_score = items[0].result.global_psqi_score if total >= 1 else None
    avg_score = (
        round(float(np.mean([i.result.global_psqi_score for i in items])), 2)
        if total >= 1
        else None
    )
    delta = (
        items[0].result.global_psqi_score - items[1].result.global_psqi_score
        if total >= 2
        else None
    )

    return UserHistoryResponse(
        summary=UserHistorySummary(
            total_assessments=total,
            latest_global_score=latest_score,
            average_global_score=avg_score,
            score_delta_vs_previous=delta,
        ),
        items=items,
    )
