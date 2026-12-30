-- Analytical queries for sleep quality trends and schedule metrics.

-- 1. Overall proportion of good vs poor clinical sleep quality
SELECT
    clinical_result,
    COUNT(*) AS total,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS percentage
FROM public.predictions
GROUP BY clinical_result;

-- 2. Monthly assessment volume and mean global PSQI score
SELECT
    TO_CHAR(created_at, 'YYYY-MM') AS period,
    COUNT(*) FILTER (WHERE clinical_result = 'Baik') AS good_count,
    COUNT(*) FILTER (WHERE clinical_result = 'Buruk') AS poor_count,
    ROUND(AVG(global_psqi_score), 2) AS avg_global_psqi
FROM public.predictions
GROUP BY period
ORDER BY period ASC;

-- 3. Mean duration, latency, and habitual sleep efficiency
SELECT
    ROUND(AVG(p4_sleep_duration)::numeric, 2) AS avg_sleep_duration_hours,
    ROUND(AVG(p2_sleep_latency), 2) AS avg_sleep_latency_minutes,
    ROUND(AVG(sleep_efficiency_pct)::numeric, 2) AS avg_sleep_efficiency_pct
FROM public.predictions;

-- 4. Schedule metrics segmented by clinical sleep quality
SELECT
    clinical_result,
    ROUND(AVG(p4_sleep_duration)::numeric, 2) AS avg_sleep_duration_hours,
    ROUND(AVG(p2_sleep_latency), 2) AS avg_sleep_latency_minutes,
    ROUND(AVG(sleep_efficiency_pct)::numeric, 2) AS avg_sleep_efficiency_pct
FROM public.predictions
GROUP BY clinical_result;

-- 5. Bedtime and wake-time distribution by hour
SELECT
    EXTRACT(HOUR FROM p1_usual_bed_time) AS bed_hour,
    COUNT(*) AS assessment_count
FROM public.predictions
GROUP BY bed_hour
ORDER BY bed_hour ASC;

SELECT
    EXTRACT(HOUR FROM p3_usual_wake_time) AS wake_hour,
    COUNT(*) AS assessment_count
FROM public.predictions
GROUP BY wake_hour
ORDER BY wake_hour ASC;

-- 6. Sleep quality breakdown by student cohort year (angkatan)
SELECT
    p.angkatan,
    pr.clinical_result,
    COUNT(*) AS total
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
WHERE p.angkatan IS NOT NULL
GROUP BY p.angkatan, pr.clinical_result
ORDER BY p.angkatan ASC, pr.clinical_result;
