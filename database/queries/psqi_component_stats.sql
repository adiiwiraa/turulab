-- Analytical queries for PSQI component scores (C1-C7, scale 0-3, global > 5 = poor sleep).

-- 1. Mean score per PSQI component and global total
SELECT
    ROUND(AVG(c1), 2) AS avg_c1_subjective_quality,
    ROUND(AVG(c2), 2) AS avg_c2_latency,
    ROUND(AVG(c3), 2) AS avg_c3_duration,
    ROUND(AVG(c4), 2) AS avg_c4_efficiency,
    ROUND(AVG(c5), 2) AS avg_c5_disturbance,
    ROUND(AVG(c6), 2) AS avg_c6_medication,
    ROUND(AVG(c7), 2) AS avg_c7_daytime,
    ROUND(AVG(global_psqi_score), 2) AS avg_global_psqi
FROM public.predictions;

-- 2. Distribution of highest-scoring component
SELECT
    highest_score_component AS top_component,
    COUNT(*) AS assessment_count
FROM public.predictions
WHERE highest_score_component IS NOT NULL
GROUP BY top_component
ORDER BY assessment_count DESC;

-- 3. Individual global score, clinical label, ML prediction, and efficiency
SELECT
    pr.id,
    pr.user_id,
    pr.global_psqi_score,
    pr.clinical_result,
    pr.predicted_result,
    pr.sleep_efficiency_pct,
    pr.created_at
FROM public.predictions pr
ORDER BY pr.global_psqi_score DESC, pr.created_at DESC;

-- 4. Mean global PSQI score and efficiency by study program
SELECT
    p.program_studi,
    ROUND(AVG(pr.global_psqi_score), 2) AS avg_global_psqi,
    ROUND(AVG(pr.sleep_efficiency_pct)::numeric, 2) AS avg_sleep_efficiency_pct,
    COUNT(*) AS assessment_count
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
WHERE p.program_studi IS NOT NULL
GROUP BY p.program_studi
ORDER BY avg_global_psqi DESC;

-- 5. Mean component scores segmented by clinical sleep quality
SELECT
    clinical_result,
    ROUND(AVG(c1), 2) AS avg_c1,
    ROUND(AVG(c2), 2) AS avg_c2,
    ROUND(AVG(c3), 2) AS avg_c3,
    ROUND(AVG(c4), 2) AS avg_c4,
    ROUND(AVG(c5), 2) AS avg_c5,
    ROUND(AVG(c6), 2) AS avg_c6,
    ROUND(AVG(c7), 2) AS avg_c7
FROM public.predictions
GROUP BY clinical_result;

-- 6. Mean frequency of specific sleep disturbances (P5.1-P5.9, scale 0-3)
SELECT
    ROUND(AVG(p5_1), 2) AS avg_cannot_sleep_30min,
    ROUND(AVG(p5_2), 2) AS avg_wake_mid_night,
    ROUND(AVG(p5_3), 2) AS avg_bathroom,
    ROUND(AVG(p5_4), 2) AS avg_breathing,
    ROUND(AVG(p5_5), 2) AS avg_cough_snore,
    ROUND(AVG(p5_6), 2) AS avg_too_cold,
    ROUND(AVG(p5_7), 2) AS avg_too_hot,
    ROUND(AVG(p5_8), 2) AS avg_bad_dreams,
    ROUND(AVG(p5_9), 2) AS avg_pain
FROM public.predictions;
