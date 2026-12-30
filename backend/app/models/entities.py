import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _uuid_str() -> str:
    return str(uuid.uuid4())


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    nim: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    jenis_kelamin: Mapped[str | None] = mapped_column(String(20), nullable=True)
    angkatan: Mapped[str | None] = mapped_column(String(10), nullable=True, index=True)
    program_studi: Mapped[str | None] = mapped_column(String(80), nullable=True, index=True)
    no_telepon: Mapped[str | None] = mapped_column(String(30), nullable=True)
    role: Mapped[str] = mapped_column(String(20), default="user", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False, index=True
    )

    assessments: Mapped[list["Assessment"]] = relationship(
        "Assessment",
        back_populates="user",
        cascade="all, delete-orphan",
    )


class Assessment(Base):
    __tablename__ = "predictions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid_str)
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Raw PSQI responses (Buysse et al., 1989)
    p1_usual_bed_time: Mapped[str] = mapped_column(String(8), nullable=False)
    p2_sleep_latency: Mapped[int] = mapped_column(Integer, nullable=False)
    p3_usual_wake_time: Mapped[str] = mapped_column(String(8), nullable=False)
    p4_sleep_duration: Mapped[float] = mapped_column(Float, nullable=False)

    p5_1: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_2: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_3: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_4: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_5: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_6: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_7: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_8: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_9: Mapped[int] = mapped_column(Integer, nullable=False)
    p5_10: Mapped[int] = mapped_column(Integer, nullable=False)
    answer_p5_10: Mapped[str | None] = mapped_column(String(200), nullable=True)

    p6: Mapped[int] = mapped_column(Integer, nullable=False)
    p7: Mapped[int] = mapped_column(Integer, nullable=False)
    p8: Mapped[int] = mapped_column(Integer, nullable=False)
    p9: Mapped[int] = mapped_column(Integer, nullable=False)

    # Computed clinical PSQI component scores (0-3)
    c1: Mapped[int] = mapped_column(Integer, nullable=False)
    c2: Mapped[int] = mapped_column(Integer, nullable=False)
    c3: Mapped[int] = mapped_column(Integer, nullable=False)
    c4: Mapped[int] = mapped_column(Integer, nullable=False)
    c5: Mapped[int] = mapped_column(Integer, nullable=False)
    c6: Mapped[int] = mapped_column(Integer, nullable=False)
    c7: Mapped[int] = mapped_column(Integer, nullable=False)

    global_psqi_score: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    clinical_result: Mapped[str] = mapped_column(String(16), nullable=False)
    predicted_result: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    ml_probability_good: Mapped[float] = mapped_column(Float, nullable=False)
    ml_probability_poor: Mapped[float] = mapped_column(Float, nullable=False)
    highest_score_component: Mapped[str | None] = mapped_column(String(4), nullable=True)
    highest_score_components_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)

    time_in_bed_hours: Mapped[float] = mapped_column(Float, nullable=False)
    sleep_efficiency_pct: Mapped[float] = mapped_column(Float, nullable=False)
    feature_contributions_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False, index=True
    )

    user: Mapped[User] = relationship("User", back_populates="assessments")

    __table_args__ = (
        Index("idx_predictions_created_result", "created_at", "predicted_result"),
    )
