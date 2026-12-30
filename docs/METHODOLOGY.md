# Methodology and Model Card

This document summarizes the clinical scoring rules, dataset characteristics, Random Forest evaluation, and explainability method implemented in TuruLab. Every number matches `backend/app/data/model_card.json`, reproduced from `notebook/PSQI_Random_Forest.ipynb`.

## Clinical Scoring (PSQI)

TuruLab implements the seven-component Pittsburgh Sleep Quality Index (Buysse et al., 1989) in `backend/app/services/psqi.py`. Each component scores from `0` (no difficulty) to `3` (severe difficulty), summing to a global score from `0` to `21`.

| Component | Source Inputs | Scoring Rule |
| :--- | :--- | :--- |
| `C1` Subjective Sleep Quality | `P6` | Directly mapped (`0`-`3`) |
| `C2` Sleep Latency | `P2` (minutes), `P5.1` | `P2` subscore (`<=15`: 0, `16-30`: 1, `31-60`: 2, `>60`: 3) plus `P5.1`; sum `0->0`, `1-2->1`, `3-4->2`, `5-6->3` |
| `C3` Sleep Duration | `P4` (hours) | `>= 7.0`: 0, `>= 6.0`: 1, `>= 5.0`: 2, `< 5.0`: 3 |
| `C4` Habitual Sleep Efficiency | `P1`, `P3`, `P4` | `(P4 / time_in_bed) * 100`: `>= 85%`: 0, `>= 75%`: 1, `>= 65%`: 2, `< 65%`: 3 |
| `C5` Sleep Disturbances | `P5.2`-`P5.10` | Sum `0->0`, `1-9->1`, `10-18->2`, `19-27->3` |
| `C6` Use of Sleep Medication | `P7` | Directly mapped (`0`-`3`) |
| `C7` Daytime Dysfunction | `P8`, `P9` | Sum `0->0`, `1-2->1`, `3-4->2`, `5-6->3` |

- **Clinical cutoff:** Global PSQI score `> 5` classifies sleep quality as Poor (`Buruk`); `<= 5` classifies it as Good (`Baik`).
- **Midnight wrap-around:** `calculate_time_in_bed_hours` adds 24 hours whenever wake time is earlier than bedtime, and rejects identical bedtime and wake-time pairs.
- **Training-serving alignment:** `C3` uses `p4 >= 7.0 -> 0` to match notebook Cell 18 and clinical PSQI guidelines. (The legacy Flask service had a skew bug using `p4 > 7 -> 0`.)
- **Efficiency flag:** Self-reported actual sleep (`P4`) can exceed time in bed. TuruLab computes the exact percentage and flags `efficiency_over_100_flag` in the audit breakdown instead of silently clamping it.

## Dataset Summary (`n=101`)

The thesis survey sampled `101` undergraduate students from the Faculty of Computer Science (`FIK`), UPN Veteran Jakarta. Raw CSV files (`notebook/Hasil_Kuesioner_PSQI.csv` and `notebook/outputs/psqi_preprocessed_data.csv`) are excluded from version control and never returned by API endpoints to protect respondent privacy.

- **Class balance:** `71` Poor (`Buruk`, `70.3%`) vs `30` Good (`Baik`, `29.7%`).
- **Study program (`program_studi`):** `S1 Sistem Informasi` (`58`), `S1 Informatika` (`25`), `D3 Sistem Informasi` (`13`), `S1 Sains Data` (`5`).
- **Cohort year (`angkatan`):** `2021` (`27`), `2022` (`6`), `2023` (`31`), `2024` (`37`).
- **Gender:** `Perempuan` (`51`), `Laki-laki` (`50`).
- **Global PSQI distribution:** min `3.0`, P25 `5.0`, median `7.0`, P75 `9.0`, max `16.0`, mean `7.51`.

## Evaluation Scenarios

Three stratified train/test splits (`random_state=42`) compare default `RandomForestClassifier(n_estimators=100, random_state=42)` against `GridSearchCV(cv=5, scoring="accuracy")` across `n_estimators` (`[100, 200]`), `max_depth` (`[3, 5, 7]`), `min_samples_split` (`[10, 20, 30]`), and `min_samples_leaf` (`[5, 10, 15]`).

| Split | Stage | Train/Test | Accuracy | Precision (weighted) | Recall (weighted) | F1 (weighted) | Best Params |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `60:40` | Default | `60/41` | `0.8537` | `0.8502` | `0.8537` | `0.8494` | scikit-learn defaults |
| `60:40` | Tuned | `60/41` | `0.9024` | `0.9023` | `0.9024` | `0.8996` | `max_depth=3, min_samples_leaf=5, min_samples_split=10, n_estimators=200` |
| `70:30` | Default | `70/31` | `0.9355` | `0.9355` | `0.9355` | `0.9355` | scikit-learn defaults |
| **`70:30`** | **Tuned (selected)** | **`70/31`** | **`0.9677`** | **`0.9691`** | **`0.9677`** | **`0.9672`** | `max_depth=3, min_samples_leaf=5, min_samples_split=10, n_estimators=100` |
| `80:20` | Default | `80/21` | `0.9524` | `0.9592` | `0.9524` | `0.9534` | scikit-learn defaults |
| `80:20` | Tuned | `80/21` | `0.9524` | `0.9554` | `0.9524` | `0.9510` | `max_depth=3, min_samples_leaf=5, min_samples_split=10, n_estimators=100` |

On the selected `70:30` tuned model (`backend/artifacts/psqi_random_forest.pkl`):
- Training accuracy: `0.9143`
- Holdout test accuracy: `0.9677` (`train_test_gap = -0.0534`)
- Confusion matrix (`labels=["Baik", "Buruk"]`): `[[8, 1], [0, 22]]`

## Global Feature Importances

From the deployed `70:30` tuned model artifact:

| Rank | Component | Feature Column | Importance |
| :--- | :--- | :--- | :--- |
| 1 | `C1` | `C1_Subj_Sleep_Quality` | `0.3363` |
| 2 | `C3` | `C3_Sleep_Duration` | `0.2562` |
| 3 | `C2` | `C2_Sleep_Latency` | `0.1560` |
| 4 | `C7` | `C7_Day_Dysfunction` | `0.1490` |
| 5 | `C4` | `C4_Sleep_Efficiency` | `0.0461` |
| 6 | `C5` | `C5_Sleep_Disturbance` | `0.0308` |
| 7 | `C6` | `C6_Meds_Use` | `0.0256` |

## Per-Prediction Explainability (Saabas)

For every prediction, `SleepModelService.predict_with_contributions` walks the decision path of each tree in the Random Forest ensemble and accumulates the change in class probability (`P(Buruk)`) at each split node. Averaging across all trees produces exact additive attributions satisfying:

$$\text{base\_value\_poor} + \sum_{i=1}^{7} \text{contribution}_i = P(\text{Buruk})$$

Positive contributions push the prediction toward Poor sleep risk; negative contributions pull it toward Good sleep quality. This invariant is enforced in `backend/tests/test_ml.py`.

## Limitations

1. The dataset contains `101` respondents from one faculty (`FIK UPNVJ`), so a single misclassification on the `31`-sample holdout shifts test accuracy by roughly `3.2%`.
2. The target label (`Baik` vs `Buruk`) comes deterministically from `Global PSQI Score > 5`. The Random Forest learns that boundary to provide feature importance and probabilistic confidence rather than replacing clinical scoring.
3. Class imbalance (`71` Poor vs `30` Good) raises the baseline probability for the Poor class.
4. Train accuracy (`0.9143`) is lower than test accuracy (`0.9677`) on the `70:30` tuned split, reflecting variance on a small holdout combined with regularization (`max_depth=3`, `min_samples_leaf=5`).

## Reproducibility

To regenerate `backend/app/data/model_card.json` when `notebook/outputs/psqi_preprocessed_data.csv` and `backend/artifacts/psqi_random_forest.pkl` are present:

```bash
just export-model-card
```

Or without `just`:

```bash
uv run --directory backend --no-sync python scripts/export_model_card.py
```
