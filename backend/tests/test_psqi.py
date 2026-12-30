import pytest
from pydantic import ValidationError

from app.schemas.assessment import PSQIInput
from app.services.psqi import calculate_c3, score_psqi


def _base_payload(**overrides) -> dict:
    data = {
        "p1": "23:00",
        "p2": 10,
        "p3": "06:30",
        "p4": 7.0,
        "p5_1": 0,
        "p5_2": 0,
        "p5_3": 0,
        "p5_4": 0,
        "p5_5": 0,
        "p5_6": 0,
        "p5_7": 0,
        "p5_8": 0,
        "p5_9": 0,
        "p5_10": 0,
        "answer_p5_10": None,
        "p6": 0,
        "p7": 0,
        "p8": 0,
        "p9": 0,
    }
    data.update(overrides)
    return data


def test_c3_duration_thresholds_match_notebook():
    assert calculate_c3(7.0) == 0
    assert calculate_c3(8.5) == 0
    assert calculate_c3(6.5) == 1
    assert calculate_c3(6.0) == 1
    assert calculate_c3(5.5) == 2
    assert calculate_c3(5.0) == 2
    assert calculate_c3(4.9) == 3


def test_midnight_crossing_and_efficiency():
    out = score_psqi(PSQIInput(**_base_payload(p1="23:00", p3="06:00", p4=6.0)))
    assert out.audit.time_in_bed_hours == 7.0
    assert out.audit.sleep_efficiency_pct == pytest.approx(85.71, abs=0.01)
    assert out.scores["C4"] == 0
    assert out.audit.efficiency_over_100_flag is False


def test_same_morning_bedtime_and_wake_time():
    out = score_psqi(PSQIInput(**_base_payload(p1="01:00", p3="07:30", p4=5.0)))
    assert out.audit.time_in_bed_hours == 6.5
    assert out.scores["C4"] == 1
    assert out.scores["C3"] == 2


def test_efficiency_over_100_flag():
    out = score_psqi(PSQIInput(**_base_payload(p1="02:00", p3="06:00", p4=6.0)))
    assert out.audit.time_in_bed_hours == 4.0
    assert out.audit.efficiency_over_100_flag is True
    assert out.scores["C4"] == 0


def test_all_zero_scores_return_empty_highest_components():
    out = score_psqi(PSQIInput(**_base_payload()))
    assert out.global_psqi_score == 0
    assert out.clinical_result == "Baik"
    assert out.highest_score_component is None
    assert out.highest_score_components == []
    assert out.highest_score_value == 0


def test_tied_highest_components_are_all_reported():
    out = score_psqi(PSQIInput(**_base_payload(p6=3, p7=3, p4=6.0)))
    assert out.scores["C1"] == 3
    assert out.scores["C6"] == 3
    assert out.highest_score_value == 3
    assert out.highest_score_component == "C1"
    assert out.highest_score_components == ["C1", "C6"]
    assert out.clinical_result == "Buruk"


def test_p5_10_zero_clears_detail_text():
    parsed = PSQIInput(**_base_payload(p5_10=0, answer_p5_10="should be cleared"))
    assert parsed.answer_p5_10 is None


def test_identical_bed_and_wake_time_rejected():
    with pytest.raises(ValidationError):
        PSQIInput(**_base_payload(p1="23:00", p3="23:00"))
