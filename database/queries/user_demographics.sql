-- Analytical queries for student demographics joined from public.profiles.

-- 1. Assessment count by gender
SELECT
    p.jenis_kelamin,
    COUNT(*) AS total,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS percentage
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
WHERE p.jenis_kelamin IS NOT NULL
GROUP BY p.jenis_kelamin
ORDER BY total DESC;

-- 2. Assessment count by study program
SELECT
    p.program_studi,
    COUNT(DISTINCT p.id) AS student_count,
    COUNT(pr.id) AS assessment_count
FROM public.profiles p
LEFT JOIN public.predictions pr ON pr.user_id = p.id
WHERE p.program_studi IS NOT NULL
GROUP BY p.program_studi
ORDER BY assessment_count DESC;

-- 3. Assessment count by cohort year (angkatan)
SELECT
    p.angkatan,
    COUNT(DISTINCT p.id) AS student_count,
    COUNT(pr.id) AS assessment_count
FROM public.profiles p
LEFT JOIN public.predictions pr ON pr.user_id = p.id
WHERE p.angkatan IS NOT NULL
GROUP BY p.angkatan
ORDER BY p.angkatan ASC;

-- 4. Active students with at least one saved assessment
SELECT COUNT(DISTINCT user_id) AS active_students
FROM public.predictions;

-- 5. Mean assessments per participating student
SELECT
    ROUND(AVG(assessment_count), 2) AS avg_assessments_per_student
FROM (
    SELECT user_id, COUNT(*) AS assessment_count
    FROM public.predictions
    GROUP BY user_id
) sub;

-- 6. Study programs ordered by poor sleep assessment count
SELECT
    p.program_studi,
    COUNT(*) AS poor_sleep_count
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
WHERE pr.clinical_result = 'Buruk'
  AND p.program_studi IS NOT NULL
GROUP BY p.program_studi
ORDER BY poor_sleep_count DESC;
