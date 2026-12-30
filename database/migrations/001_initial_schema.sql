-- TuruLab PostgreSQL schema, RLS policies, and analytics views (PostgreSQL 15+ / Supabase).
-- Demographics live on public.profiles; audit and explainability fields live on public.predictions.

-- 1. Profiles table (demographics consolidated on profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id              uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           text        NOT NULL UNIQUE,
    full_name       text        NOT NULL,
    nim             text,
    jenis_kelamin   text        CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
    angkatan        text        CHECK (angkatan ~ '^20[1-3][0-9]$'),
    program_studi   text        CHECK (
        program_studi IN (
            'S1 Sistem Informasi',
            'S1 Informatika',
            'S1 Sains Data',
            'D3 Sistem Informasi'
        )
    ),
    no_telepon      text,
    role            text        NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at      timestamptz NOT NULL DEFAULT now()
);

-- 2. Predictions table (raw PSQI + clinical audit + ML explainability)
CREATE TABLE IF NOT EXISTS public.predictions (
    id                        uuid             PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                   uuid             NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

    p1_usual_bed_time         time             NOT NULL,
    p2_sleep_latency          smallint         NOT NULL CHECK (p2_sleep_latency BETWEEN 0 AND 600),
    p3_usual_wake_time        time             NOT NULL,
    p4_sleep_duration         double precision NOT NULL CHECK (p4_sleep_duration BETWEEN 0 AND 24),

    p5_1                      smallint         NOT NULL CHECK (p5_1 BETWEEN 0 AND 3),
    p5_2                      smallint         NOT NULL CHECK (p5_2 BETWEEN 0 AND 3),
    p5_3                      smallint         NOT NULL CHECK (p5_3 BETWEEN 0 AND 3),
    p5_4                      smallint         NOT NULL CHECK (p5_4 BETWEEN 0 AND 3),
    p5_5                      smallint         NOT NULL CHECK (p5_5 BETWEEN 0 AND 3),
    p5_6                      smallint         NOT NULL CHECK (p5_6 BETWEEN 0 AND 3),
    p5_7                      smallint         NOT NULL CHECK (p5_7 BETWEEN 0 AND 3),
    p5_8                      smallint         NOT NULL CHECK (p5_8 BETWEEN 0 AND 3),
    p5_9                      smallint         NOT NULL CHECK (p5_9 BETWEEN 0 AND 3),
    p5_10                     smallint         NOT NULL CHECK (p5_10 BETWEEN 0 AND 3),
    answer_p5_10              text,

    p6                        smallint         NOT NULL CHECK (p6 BETWEEN 0 AND 3),
    p7                        smallint         NOT NULL CHECK (p7 BETWEEN 0 AND 3),
    p8                        smallint         NOT NULL CHECK (p8 BETWEEN 0 AND 3),
    p9                        smallint         NOT NULL CHECK (p9 BETWEEN 0 AND 3),

    c1                        smallint         NOT NULL CHECK (c1 BETWEEN 0 AND 3),
    c2                        smallint         NOT NULL CHECK (c2 BETWEEN 0 AND 3),
    c3                        smallint         NOT NULL CHECK (c3 BETWEEN 0 AND 3),
    c4                        smallint         NOT NULL CHECK (c4 BETWEEN 0 AND 3),
    c5                        smallint         NOT NULL CHECK (c5 BETWEEN 0 AND 3),
    c6                        smallint         NOT NULL CHECK (c6 BETWEEN 0 AND 3),
    c7                        smallint         NOT NULL CHECK (c7 BETWEEN 0 AND 3),

    global_psqi_score         smallint         NOT NULL CHECK (global_psqi_score BETWEEN 0 AND 21),
    clinical_result           text             NOT NULL CHECK (clinical_result IN ('Baik', 'Buruk')),
    predicted_result          text             NOT NULL CHECK (predicted_result IN ('Baik', 'Buruk')),
    ml_probability_good       double precision NOT NULL CHECK (ml_probability_good BETWEEN 0 AND 1),
    ml_probability_poor       double precision NOT NULL CHECK (ml_probability_poor BETWEEN 0 AND 1),
    highest_score_component   text,
    highest_score_components  jsonb            NOT NULL DEFAULT '[]'::jsonb,
    time_in_bed_hours         double precision NOT NULL,
    sleep_efficiency_pct      double precision NOT NULL,
    feature_contributions     jsonb            NOT NULL DEFAULT '{}'::jsonb,

    created_at                timestamptz      NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_program_angkatan ON public.profiles (program_studi, angkatan);
CREATE INDEX IF NOT EXISTS idx_predictions_user_created ON public.predictions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_created_result ON public.predictions (created_at DESC, predicted_result);

-- 3. Role lookup helper & privilege-escalation guard
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = 'public'
AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role AND public.get_my_role() <> 'admin' THEN
        RAISE EXCEPTION 'Only administrators may modify user roles.';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_self_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_self_escalation
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 4. Aligned RLS policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile." ON public.profiles;
CREATE POLICY "Users can view their own profile."
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;
CREATE POLICY "Users can update their own profile."
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id AND role = public.get_my_role());

DROP POLICY IF EXISTS "Admins can view all profiles." ON public.profiles;
CREATE POLICY "Admins can view all profiles."
    ON public.profiles FOR SELECT
    USING (public.get_my_role() = 'admin');

DROP POLICY IF EXISTS "Admins can update user profiles" ON public.profiles;
CREATE POLICY "Admins can update user profiles"
    ON public.profiles FOR UPDATE
    USING (public.get_my_role() = 'admin')
    WITH CHECK (public.get_my_role() = 'admin');

DROP POLICY IF EXISTS "Admin can delete users" ON public.profiles;
CREATE POLICY "Admin can delete users"
    ON public.profiles FOR DELETE
    USING (public.get_my_role() = 'admin');

DROP POLICY IF EXISTS "Users can view their own predictions." ON public.predictions;
CREATE POLICY "Users can view their own predictions."
    ON public.predictions FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own predictions." ON public.predictions;
CREATE POLICY "Users can insert their own predictions."
    ON public.predictions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all predictions." ON public.predictions;
CREATE POLICY "Admins can view all predictions."
    ON public.predictions FOR SELECT
    USING (public.get_my_role() = 'admin');

DROP POLICY IF EXISTS "Admins can delete predictions." ON public.predictions;
CREATE POLICY "Admins can delete predictions."
    ON public.predictions FOR DELETE
    USING (public.get_my_role() = 'admin');

-- 5. Analytics views (promoted from database/queries/)
CREATE OR REPLACE VIEW public.v_psqi_component_summary AS
SELECT
    ROUND(AVG(c1), 2) AS avg_c1,
    ROUND(AVG(c2), 2) AS avg_c2,
    ROUND(AVG(c3), 2) AS avg_c3,
    ROUND(AVG(c4), 2) AS avg_c4,
    ROUND(AVG(c5), 2) AS avg_c5,
    ROUND(AVG(c6), 2) AS avg_c6,
    ROUND(AVG(c7), 2) AS avg_c7,
    ROUND(AVG(global_psqi_score), 2) AS avg_global_psqi,
    COUNT(*) AS total_assessments
FROM public.predictions;

CREATE OR REPLACE VIEW public.v_cohort_program_summary AS
SELECT
    p.program_studi,
    COUNT(*) FILTER (WHERE pr.predicted_result = 'Baik') AS good_count,
    COUNT(*) FILTER (WHERE pr.predicted_result = 'Buruk') AS poor_count,
    COUNT(*) AS total_assessments,
    ROUND(AVG(pr.global_psqi_score), 2) AS avg_global_psqi
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
GROUP BY p.program_studi
ORDER BY total_assessments DESC;

CREATE OR REPLACE VIEW public.v_monthly_sleep_trends AS
SELECT
    TO_CHAR(created_at, 'YYYY-MM') AS period,
    COUNT(*) FILTER (WHERE predicted_result = 'Baik') AS good_count,
    COUNT(*) FILTER (WHERE predicted_result = 'Buruk') AS poor_count,
    COUNT(*) AS total_assessments,
    ROUND(AVG(global_psqi_score), 2) AS avg_global_psqi
FROM public.predictions
GROUP BY period
ORDER BY period ASC;
