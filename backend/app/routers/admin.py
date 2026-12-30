from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models.entities import Assessment, User
from app.schemas.analytics import (
    AdminAnalyticsResponse,
    PaginatedAdminAssessments,
    PaginatedAdminUsers,
)
from app.services.analytics import (
    build_admin_analytics,
    export_assessments_csv,
    list_admin_assessments,
    list_admin_users,
)

router = APIRouter(prefix="/admin", tags=["admin"])


def _parse_int_csv(raw: str | None) -> list[int] | None:
    if not raw or not raw.strip():
        return None
    values: list[int] = []
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        try:
            values.append(int(part))
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Invalid integer filter value: {part}",
            ) from exc
    return values or None


@router.get("/analytics", response_model=AdminAnalyticsResponse, summary="Get cohort analytics")
def get_admin_analytics(
    filter_mode: str = Query(default="all", pattern="^(all|academic|calendar)$"),
    academic_year: str | None = Query(default=None),
    semester: str | None = Query(default=None, pattern="^(Ganjil|Genap)$"),
    years: str | None = Query(default=None, description="Comma-separated years, e.g. 2025,2026"),
    months: str | None = Query(default=None, description="Comma-separated months 1-12"),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminAnalyticsResponse:
    return build_admin_analytics(
        db,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=_parse_int_csv(years),
        months=_parse_int_csv(months),
    )


@router.get("/assessments", response_model=PaginatedAdminAssessments, summary="List all assessments")
def get_admin_assessments(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    filter_mode: str = Query(default="all", pattern="^(all|academic|calendar)$"),
    academic_year: str | None = Query(default=None),
    semester: str | None = Query(default=None, pattern="^(Ganjil|Genap)$"),
    years: str | None = Query(default=None),
    months: str | None = Query(default=None),
    search: str | None = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> PaginatedAdminAssessments:
    return list_admin_assessments(
        db,
        page=page,
        page_size=page_size,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=_parse_int_csv(years),
        months=_parse_int_csv(months),
        search=search,
    )


@router.get("/assessments/export", summary="Export assessments as sanitized CSV")
def export_admin_assessments_csv(
    filter_mode: str = Query(default="all", pattern="^(all|academic|calendar)$"),
    academic_year: str | None = Query(default=None),
    semester: str | None = Query(default=None, pattern="^(Ganjil|Genap)$"),
    years: str | None = Query(default=None),
    months: str | None = Query(default=None),
    search: str | None = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    csv_body, filename = export_assessments_csv(
        db,
        filter_mode=filter_mode,
        academic_year=academic_year,
        semester=semester,
        years=_parse_int_csv(years),
        months=_parse_int_csv(months),
        search=search,
    )
    return Response(
        content=csv_body,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.delete(
    "/assessments/{assessment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an assessment record",
)
def delete_admin_assessment(
    assessment_id: str,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Assessment, assessment_id)
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assessment record not found.",
        )
    db.delete(row)
    db.commit()


@router.get("/users", response_model=PaginatedAdminUsers, summary="List registered student accounts")
def get_admin_users(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None),
    angkatan: str | None = Query(default=None),
    program_studi: str | None = Query(default=None),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> PaginatedAdminUsers:
    return list_admin_users(
        db,
        page=page,
        page_size=page_size,
        search=search,
        angkatan=angkatan,
        program_studi=program_studi,
    )


@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a student account",
)
def delete_admin_user(
    user_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot delete their own active account.",
        )
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found.",
        )
    db.delete(target)
    db.commit()
