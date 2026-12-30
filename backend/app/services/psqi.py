"""Clinical PSQI scoring engine based on Buysse et al. (1989)."""

from dataclasses import dataclass

from app.schemas.assessment import ComponentCode, PSQIAudit, PSQIInput, SleepLabel

COMPONENT_KEYS: tuple[ComponentCode, ...] = ("C1", "C2", "C3", "C4", "C5", "C6", "C7")


@dataclass(frozen=True)
class PSQIScoringOutput:
    scores: dict[ComponentCode, int]
    global_psqi_score: int
    clinical_result: SleepLabel
    highest_score_component: ComponentCode | None
    highest_score_components: list[ComponentCode]
    highest_score_value: int
    audit: PSQIAudit


def parse_hhmm(time_str: str) -> tuple[int, int]:
    parts = time_str.strip().split(":")
    hour = int(parts[0])
    minute = int(parts[1])
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        raise ValueError(f"Invalid HH:MM time value: {time_str}")
    return hour, minute


def calculate_time_in_bed_hours(bed_hhmm: str, wake_hhmm: str) -> float:
    """Return elapsed hours between bedtime and wake time, handling midnight wrap-around."""
    bed_h, bed_m = parse_hhmm(bed_hhmm)
    wake_h, wake_m = parse_hhmm(wake_hhmm)
    bed_total = bed_h * 60 + bed_m
    wake_total = wake_h * 60 + wake_m
    if wake_total == bed_total:
        raise ValueError("Bedtime and wake time cannot be identical.")
    if wake_total < bed_total:
        wake_total += 24 * 60
    return (wake_total - bed_total) / 60.0


def calculate_c2(p2_minutes: int, p5_1: int) -> tuple[int, int, int]:
    if p2_minutes > 60:
        p2_subscore = 3
    elif p2_minutes > 30:
        p2_subscore = 2
    elif p2_minutes >= 16:
        p2_subscore = 1
    else:
        p2_subscore = 0

    latency_sum = p2_subscore + p5_1
    if latency_sum == 0:
        return 0, p2_subscore, latency_sum
    if latency_sum <= 2:
        return 1, p2_subscore, latency_sum
    if latency_sum <= 4:
        return 2, p2_subscore, latency_sum
    return 3, p2_subscore, latency_sum


def calculate_c3(p4_hours: float) -> int:
    """Score sleep duration using the >= 7.0 h inclusive cutoff matching notebook Cell 18."""
    if p4_hours >= 7.0:
        return 0
    if p4_hours >= 6.0:
        return 1
    if p4_hours >= 5.0:
        return 2
    return 3


def calculate_c4(
    bed_hhmm: str, wake_hhmm: str, p4_hours: float
) -> tuple[int, float, float, bool]:
    """Compute habitual sleep efficiency and flag values exceeding 100%."""
    time_in_bed_hours = calculate_time_in_bed_hours(bed_hhmm, wake_hhmm)
    raw_efficiency_pct = (p4_hours / time_in_bed_hours) * 100.0
    efficiency_over_100 = raw_efficiency_pct > 100.0

    if raw_efficiency_pct >= 85.0:
        score = 0
    elif raw_efficiency_pct >= 75.0:
        score = 1
    elif raw_efficiency_pct >= 65.0:
        score = 2
    else:
        score = 3

    return score, round(time_in_bed_hours, 2), round(raw_efficiency_pct, 2), efficiency_over_100


def calculate_c5(p5_2_to_10: list[int]) -> tuple[int, int]:
    disturbance_sum = sum(p5_2_to_10)
    if disturbance_sum == 0:
        return 0, disturbance_sum
    if disturbance_sum <= 9:
        return 1, disturbance_sum
    if disturbance_sum <= 18:
        return 2, disturbance_sum
    return 3, disturbance_sum


def calculate_c7(p8: int, p9: int) -> tuple[int, int]:
    dysfunction_sum = p8 + p9
    if dysfunction_sum == 0:
        return 0, dysfunction_sum
    if dysfunction_sum <= 2:
        return 1, dysfunction_sum
    if dysfunction_sum <= 4:
        return 2, dysfunction_sum
    return 3, dysfunction_sum


def score_psqi(payload: PSQIInput) -> PSQIScoringOutput:
    """Compute C1-C7 scores, global PSQI (> 5 cutoff), tie-aware priorities, and audit rules."""
    c1 = int(payload.p6)
    c2, p2_subscore, latency_sum = calculate_c2(payload.p2, payload.p5_1)
    c3 = calculate_c3(payload.p4)
    c4, time_in_bed_hours, efficiency_pct, efficiency_over_100 = calculate_c4(
        payload.p1, payload.p3, payload.p4
    )
    c5, disturbance_sum = calculate_c5(
        [
            payload.p5_2,
            payload.p5_3,
            payload.p5_4,
            payload.p5_5,
            payload.p5_6,
            payload.p5_7,
            payload.p5_8,
            payload.p5_9,
            payload.p5_10,
        ]
    )
    c6 = int(payload.p7)
    c7, dysfunction_sum = calculate_c7(payload.p8, payload.p9)

    scores: dict[ComponentCode, int] = {
        "C1": c1,
        "C2": c2,
        "C3": c3,
        "C4": c4,
        "C5": c5,
        "C6": c6,
        "C7": c7,
    }
    global_psqi_score = sum(scores.values())
    clinical_result: SleepLabel = "Buruk" if global_psqi_score > 5 else "Baik"

    highest_value = max(scores.values())
    if highest_value == 0:
        highest_components: list[ComponentCode] = []
        highest_component: ComponentCode | None = None
    else:
        highest_components = [k for k in COMPONENT_KEYS if scores[k] == highest_value]
        highest_component = highest_components[0]

    audit = PSQIAudit(
        bed_time=payload.p1,
        wake_time=payload.p3,
        time_in_bed_hours=time_in_bed_hours,
        actual_sleep_hours=round(float(payload.p4), 2),
        sleep_efficiency_pct=efficiency_pct,
        efficiency_over_100_flag=efficiency_over_100,
        latency_minutes=int(payload.p2),
        p2_subscore=p2_subscore,
        latency_sum=latency_sum,
        disturbance_sum=disturbance_sum,
        daytime_dysfunction_sum=dysfunction_sum,
        c1_rule=f"P6 ({payload.p6}) -> {c1}",
        c2_rule=f"P2({payload.p2}m)={p2_subscore} + P5.1({payload.p5_1}) = {latency_sum} -> {c2}",
        c3_rule=f"P4({payload.p4:g}h) -> {c3}",
        c4_rule=f"{payload.p4:g}h / {time_in_bed_hours:g}h = {efficiency_pct:.1f}% -> {c4}",
        c5_rule=f"sum(P5.2..P5.10) = {disturbance_sum} -> {c5}",
        c6_rule=f"P7 ({payload.p7}) -> {c6}",
        c7_rule=f"P8({payload.p8}) + P9({payload.p9}) = {dysfunction_sum} -> {c7}",
        clinical_cutoff_note=(
            "Global PSQI > 5 indicates poor sleep quality (Buysse et al., 1989)."
        ),
    )

    return PSQIScoringOutput(
        scores=scores,
        global_psqi_score=global_psqi_score,
        clinical_result=clinical_result,
        highest_score_component=highest_component,
        highest_score_components=highest_components,
        highest_score_value=highest_value,
        audit=audit,
    )
