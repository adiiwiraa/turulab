"""Opt-in local development seed script. Never runs automatically on server startup.

Creates:
- Local dev admin: admin@turulab.dev / Admin1234!
- 12 synthetic FIK UPNVJ student accounts (demo@turulab.dev + student01..student11@turulab.dev)
  with 28 total assessments spanning 8 months, both semesters, all 4 study programs, and cohorts 2021-2024.
"""

import argparse
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_ROOT))

from sqlalchemy import func, select  # noqa: E402

from app.core.database import SessionLocal, init_db  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.models.entities import Assessment, User  # noqa: E402
from app.schemas.assessment import PSQIInput  # noqa: E402
from app.services.ml import ml_service  # noqa: E402
from app.services.psqi import score_psqi  # noqa: E402


def _entry(days_ago: int, p1: str, p2: int, p3: str, p4: float, p5: tuple[int, ...], p6: int, p7: int, p8: int, p9: int, note: str | None = None) -> dict:
    return {
        "days_ago": days_ago,
        "payload": PSQIInput(
            p1=p1, p2=p2, p3=p3, p4=p4,
            p5_1=p5[0], p5_2=p5[1], p5_3=p5[2], p5_4=p5[3], p5_5=p5[4],
            p5_6=p5[5], p5_7=p5[6], p5_8=p5[7], p5_9=p5[8], p5_10=p5[9],
            answer_p5_10=note,
            p6=p6, p7=p7, p8=p8, p9=p9,
        ),
    }


SAMPLE_STUDENTS: list[dict] = [
    {
        "email": "demo@turulab.dev",
        "full_name": "Sample Student (Local Demo)",
        "nim": "2110512000",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2023",
        "program_studi": "S1 Sains Data",
        "assessments": [
            _entry(150, "02:00", 55, "06:30", 4.0, (3, 2, 1, 0, 0, 0, 1, 1, 0, 0), 3, 1, 2, 2),
            _entry(115, "01:30", 45, "06:30", 4.5, (3, 2, 1, 0, 0, 0, 1, 1, 0, 0), 2, 0, 2, 2),
            _entry(80, "00:30", 30, "06:45", 5.5, (2, 1, 0, 0, 0, 0, 0, 0, 0, 0), 2, 0, 1, 1),
            _entry(40, "23:45", 20, "06:45", 6.5, (1, 1, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 1, 1),
            _entry(5, "23:00", 10, "06:30", 7.0, (0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 0, 0, 0, 0),
        ],
    },
    {
        "email": "student01@turulab.dev",
        "full_name": "Sample 01 (SI 2021)",
        "nim": "2110512001",
        "jenis_kelamin": "Laki-laki",
        "angkatan": "2021",
        "program_studi": "S1 Sistem Informasi",
        "assessments": [
            _entry(210, "01:00", 40, "06:00", 4.5, (2, 2, 1, 0, 1, 0, 1, 0, 0, 0), 2, 0, 2, 2),
            _entry(95, "00:30", 25, "06:30", 5.5, (1, 1, 1, 0, 0, 0, 1, 0, 0, 0), 2, 0, 1, 1),
            _entry(20, "23:30", 15, "06:30", 6.5, (1, 0, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 1, 0),
        ],
    },
    {
        "email": "student02@turulab.dev",
        "full_name": "Sample 02 (SI 2022)",
        "nim": "2210512002",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2022",
        "program_studi": "S1 Sistem Informasi",
        "assessments": [
            _entry(190, "22:45", 10, "06:15", 7.5, (0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 0, 0, 0, 0),
            _entry(70, "23:15", 15, "06:30", 7.0, (0, 1, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 0, 1),
        ],
    },
    {
        "email": "student03@turulab.dev",
        "full_name": "Sample 03 (IF 2021)",
        "nim": "2110511003",
        "jenis_kelamin": "Laki-laki",
        "angkatan": "2021",
        "program_studi": "S1 Informatika",
        "assessments": [
            _entry(225, "02:30", 65, "07:00", 4.0, (3, 3, 1, 0, 0, 1, 2, 1, 0, 2), 3, 1, 3, 3, "Bising lalu lintas"),
            _entry(130, "01:45", 50, "07:00", 4.8, (3, 2, 0, 0, 0, 0, 1, 1, 0, 0), 2, 0, 2, 2),
            _entry(35, "01:15", 35, "07:00", 5.2, (2, 1, 1, 0, 0, 0, 1, 0, 0, 0), 2, 0, 2, 1),
        ],
    },
    {
        "email": "student04@turulab.dev",
        "full_name": "Sample 04 (IF 2023)",
        "nim": "2310511004",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2023",
        "program_studi": "S1 Informatika",
        "assessments": [
            _entry(170, "23:30", 20, "06:30", 6.5, (1, 1, 0, 0, 0, 1, 0, 0, 0, 0), 1, 0, 0, 1),
            _entry(50, "23:00", 12, "06:30", 7.2, (0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 0, 0),
        ],
    },
    {
        "email": "student05@turulab.dev",
        "full_name": "Sample 05 (SD 2024)",
        "nim": "2410514005",
        "jenis_kelamin": "Laki-laki",
        "angkatan": "2024",
        "program_studi": "S1 Sains Data",
        "assessments": [
            _entry(160, "00:45", 35, "06:30", 5.5, (2, 1, 0, 0, 0, 0, 0, 1, 0, 0), 2, 0, 1, 2),
            _entry(25, "00:15", 30, "06:45", 6.0, (2, 1, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 1, 1),
        ],
    },
    {
        "email": "student06@turulab.dev",
        "full_name": "Sample 06 (D3 SI 2022)",
        "nim": "2210501006",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2022",
        "program_studi": "D3 Sistem Informasi",
        "assessments": [
            _entry(200, "01:00", 40, "06:30", 5.0, (2, 2, 1, 0, 0, 0, 2, 1, 0, 0), 2, 0, 2, 2),
            _entry(85, "00:00", 25, "06:15", 5.8, (1, 1, 1, 0, 0, 0, 1, 0, 0, 0), 2, 0, 1, 1),
        ],
    },
    {
        "email": "student07@turulab.dev",
        "full_name": "Sample 07 (SI 2024)",
        "nim": "2410512007",
        "jenis_kelamin": "Laki-laki",
        "angkatan": "2024",
        "program_studi": "S1 Sistem Informasi",
        "assessments": [
            _entry(140, "01:30", 55, "06:45", 4.5, (3, 2, 0, 0, 1, 0, 1, 0, 0, 0), 2, 0, 2, 2),
            _entry(12, "01:00", 40, "06:45", 5.0, (2, 2, 0, 0, 0, 0, 1, 1, 0, 0), 2, 0, 2, 1),
        ],
    },
    {
        "email": "student08@turulab.dev",
        "full_name": "Sample 08 (IF 2022)",
        "nim": "2210511008",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2022",
        "program_studi": "S1 Informatika",
        "assessments": [
            _entry(180, "00:15", 30, "06:30", 6.0, (2, 1, 1, 0, 0, 0, 1, 0, 1, 0), 2, 1, 1, 1),
            _entry(60, "23:45", 20, "06:30", 6.5, (1, 1, 0, 0, 0, 0, 0, 0, 0, 0), 1, 0, 1, 1),
        ],
    },
    {
        "email": "student09@turulab.dev",
        "full_name": "Sample 09 (D3 SI 2023)",
        "nim": "2310501009",
        "jenis_kelamin": "Laki-laki",
        "angkatan": "2023",
        "program_studi": "D3 Sistem Informasi",
        "assessments": [
            _entry(105, "22:30", 10, "06:30", 8.0, (0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 0, 0, 0, 0),
            _entry(18, "23:00", 15, "06:30", 7.3, (0, 0, 1, 0, 0, 0, 0, 0, 0, 0), 1, 0, 0, 0),
        ],
    },
    {
        "email": "student10@turulab.dev",
        "full_name": "Sample 10 (SI 2023)",
        "nim": "2310512010",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2023",
        "program_studi": "S1 Sistem Informasi",
        "assessments": [
            _entry(125, "02:00", 70, "07:15", 4.2, (3, 2, 1, 1, 0, 0, 1, 2, 0, 1), 3, 2, 3, 2, "Cemas tugas akhir"),
            _entry(30, "01:15", 45, "07:00", 5.0, (2, 2, 0, 0, 0, 0, 1, 1, 0, 0), 2, 1, 2, 2),
        ],
    },
    {
        "email": "student11@turulab.dev",
        "full_name": "Sample 11 (SD 2024)",
        "nim": "2410514011",
        "jenis_kelamin": "Perempuan",
        "angkatan": "2024",
        "program_studi": "S1 Sains Data",
        "assessments": [
            _entry(45, "23:15", 10, "06:45", 7.5, (0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 0, 0, 0, 1),
        ],
    },
]

SAMPLE_EMAILS = [s["email"] for s in SAMPLE_STUDENTS]


def _build_assessment(user_id: str, item: dict, now: datetime) -> Assessment:
    p = item["payload"]
    scoring = score_psqi(p)
    ml_out = ml_service.predict_with_contributions(scoring.scores)
    return Assessment(
        user_id=user_id,
        p1_usual_bed_time=p.p1,
        p2_sleep_latency=p.p2,
        p3_usual_wake_time=p.p3,
        p4_sleep_duration=p.p4,
        p5_1=p.p5_1,
        p5_2=p.p5_2,
        p5_3=p.p5_3,
        p5_4=p.p5_4,
        p5_5=p.p5_5,
        p5_6=p.p5_6,
        p5_7=p.p5_7,
        p5_8=p.p5_8,
        p5_9=p.p5_9,
        p5_10=p.p5_10,
        answer_p5_10=p.answer_p5_10,
        p6=p.p6,
        p7=p.p7,
        p8=p.p8,
        p9=p.p9,
        c1=scoring.scores["C1"],
        c2=scoring.scores["C2"],
        c3=scoring.scores["C3"],
        c4=scoring.scores["C4"],
        c5=scoring.scores["C5"],
        c6=scoring.scores["C6"],
        c7=scoring.scores["C7"],
        global_psqi_score=scoring.global_psqi_score,
        clinical_result=scoring.clinical_result,
        predicted_result=ml_out.predicted_result,
        ml_probability_good=ml_out.prob_good,
        ml_probability_poor=ml_out.prob_poor,
        highest_score_component=scoring.highest_score_component,
        highest_score_components_json=json.dumps(scoring.highest_score_components),
        time_in_bed_hours=scoring.audit.time_in_bed_hours,
        sleep_efficiency_pct=scoring.audit.sleep_efficiency_pct,
        feature_contributions_json=json.dumps(
            {
                "base_value_poor": ml_out.base_value_poor,
                "items": [c.model_dump() for c in ml_out.feature_contributions],
            }
        ),
        created_at=now - timedelta(days=item["days_ago"]),
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed local TuruLab SQLite database.")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Delete and recreate only synthetic sample student accounts (@turulab.dev).",
    )
    args = parser.parse_args()

    init_db()
    ml_service.load()
    db = SessionLocal()

    try:
        admin = db.execute(select(User).where(User.email == "admin@turulab.dev")).scalar_one_or_none()
        if admin is None:
            admin = User(
                email="admin@turulab.dev",
                password_hash=hash_password("Admin1234!"),
                full_name="Local Admin (Dev)",
                nim="0000000000",
                jenis_kelamin="Laki-laki",
                angkatan="2021",
                program_studi="S1 Sistem Informasi",
                role="admin",
            )
            db.add(admin)
            db.commit()
            print("Created local dev admin: admin@turulab.dev")

        if args.reset:
            existing_samples = list(
                db.execute(select(User).where(User.email.in_(SAMPLE_EMAILS))).scalars().all()
            )
            for user in existing_samples:
                db.delete(user)
            db.commit()
            print(f"Reset {len(existing_samples)} synthetic sample student account(s).")

        now = datetime.now(timezone.utc)
        password_hash = hash_password("Student1234!")
        created_users = 0
        added_assessments = 0

        for spec in SAMPLE_STUDENTS:
            user = db.execute(select(User).where(User.email == spec["email"])).scalar_one_or_none()
            if user is None:
                user = User(
                    email=spec["email"],
                    password_hash=password_hash,
                    full_name=spec["full_name"],
                    nim=spec["nim"],
                    jenis_kelamin=spec["jenis_kelamin"],
                    angkatan=spec["angkatan"],
                    program_studi=spec["program_studi"],
                    role="user",
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                created_users += 1

            existing_count = db.execute(
                select(func.count(Assessment.id)).where(Assessment.user_id == user.id)
            ).scalar_one()
            target_items = spec["assessments"]
            if existing_count < len(target_items):
                # Top up only the missing oldest entries so re-running stays idempotent.
                for item in target_items[existing_count:]:
                    db.add(_build_assessment(user.id, item, now))
                    added_assessments += 1
                db.commit()

        total_students = db.execute(
            select(func.count(User.id)).where(User.role == "user")
        ).scalar_one()
        total_assessments = db.execute(select(func.count(Assessment.id))).scalar_one()
        print(
            f"Seed complete: +{created_users} student(s), +{added_assessments} assessment(s). "
            f"DB totals: {total_students} student(s), {total_assessments} assessment(s)."
        )
    finally:
        db.close()


if __name__ == "__main__":
    main()
