export type ComponentCode = "C1" | "C2" | "C3" | "C4" | "C5" | "C6" | "C7";
export type SleepLabel = "Baik" | "Buruk";
export type StudyProgram =
  | "S1 Sistem Informasi"
  | "S1 Informatika"
  | "S1 Sains Data"
  | "D3 Sistem Informasi";
export type Gender = "Laki-laki" | "Perempuan";

export interface User {
  id: string;
  email: string;
  full_name: string;
  nim: string | null;
  jenis_kelamin: Gender | null;
  angkatan: string | null;
  program_studi: StudyProgram | null;
  no_telepon: string | null;
  role: "user" | "admin";
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  nim?: string | null;
  jenis_kelamin: Gender;
  angkatan: string;
  program_studi: StudyProgram;
  no_telepon?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  nim?: string | null;
  jenis_kelamin?: Gender;
  angkatan?: string;
  program_studi?: StudyProgram;
  no_telepon?: string | null;
}

export interface PSQIInput {
  p1: string;
  p2: number;
  p3: string;
  p4: number;
  p5_1: number;
  p5_2: number;
  p5_3: number;
  p5_4: number;
  p5_5: number;
  p5_6: number;
  p5_7: number;
  p5_8: number;
  p5_9: number;
  p5_10: number;
  answer_p5_10: string | null;
  p6: number;
  p7: number;
  p8: number;
  p9: number;
}

export interface PSQIAudit {
  bed_time: string;
  wake_time: string;
  time_in_bed_hours: number;
  actual_sleep_hours: number;
  sleep_efficiency_pct: number;
  efficiency_over_100_flag: boolean;
  latency_minutes: number;
  p2_subscore: number;
  latency_sum: number;
  disturbance_sum: number;
  daytime_dysfunction_sum: number;
  c1_rule: string;
  c2_rule: string;
  c3_rule: string;
  c4_rule: string;
  c5_rule: string;
  c6_rule: string;
  c7_rule: string;
  clinical_cutoff_note: string;
}

export interface FeatureContributionItem {
  component: ComponentCode;
  feature_name: string;
  score: number;
  contribution: number;
  direction: "increases_poor_risk" | "decreases_poor_risk" | "neutral";
}

export interface MLProbabilities {
  good: number;
  poor: number;
}

export interface PredictionResult {
  scores: Record<ComponentCode, number>;
  global_psqi_score: number;
  clinical_result: SleepLabel;
  predicted_result: SleepLabel;
  clinical_ml_agreement: boolean;
  probabilities: MLProbabilities;
  base_value_poor: number;
  highest_score_component: ComponentCode | null;
  highest_score_components: ComponentCode[];
  highest_score_value: number;
  feature_contributions: FeatureContributionItem[];
  audit: PSQIAudit;
  cohort_component_means: Record<ComponentCode, number> | null;
}

export interface AssessmentRecord {
  id: string;
  user_id: string;
  created_at: string;
  inputs: PSQIInput;
  result: PredictionResult;
}

export interface UserHistorySummary {
  total_assessments: number;
  latest_global_score: number | null;
  average_global_score: number | null;
  score_delta_vs_previous: number | null;
}

export interface UserHistoryResponse {
  summary: UserHistorySummary;
  items: AssessmentRecord[];
}

export interface ModelScenario {
  split: "60:40" | "70:30" | "80:20";
  stage: "default" | "tuned";
  train_samples: number;
  test_samples: number;
  accuracy: number;
  precision_weighted: number;
  recall_weighted: number;
  f1_weighted: number;
  per_class: Record<
    SleepLabel,
    {
      precision: number;
      recall: number;
      f1_score: number;
      support: number;
    }
  >;
  confusion_matrix: {
    labels: SleepLabel[];
    matrix: number[][];
  };
  best_params: Record<string, number> | null;
}

export interface ModelCard {
  model_name: string;
  version: string;
  algorithm: string;
  task: string;
  clinical_ground_truth: string;
  dataset: {
    source: string;
    total_samples: number;
    features_count: number;
    class_distribution: Record<string, number>;
    program_distribution: Record<string, number>;
    angkatan_distribution: Record<string, number>;
    gender_distribution: Record<string, number>;
  };
  validation: {
    method: string;
    random_state: number;
    param_grid: Record<string, number[]>;
    selected_split: "60:40" | "70:30" | "80:20";
    selected_stage: "default" | "tuned";
    selected_params: Record<string, number>;
    test_accuracy: number;
    train_accuracy: number;
    train_test_gap: number;
  };
  scenarios: ModelScenario[];
  feature_importances: {
    component: ComponentCode;
    feature_name: string;
    importance: number;
  }[];
  cohort_stats: {
    global_psqi: {
      min: number;
      p25: number;
      median: number;
      p75: number;
      max: number;
      mean: number;
    };
    component_stats: {
      component: ComponentCode;
      feature_name: string;
      mean: number;
      std: number;
      mean_good: number;
      mean_poor: number;
    }[];
  };
  correlation_matrix: {
    labels: string[];
    values: number[][];
  };
  limitations: string[];
}

export interface GroupSleepBreakdown {
  group: string;
  good: number;
  poor: number;
  total: number;
  mean_psqi: number;
}

export interface MonthlySleepTrend {
  period: string;
  good: number;
  poor: number;
  total: number;
  mean_psqi: number;
}

export interface ComponentAverage {
  component: ComponentCode;
  mean: number;
  std: number;
}

export interface AdminAnalyticsResponse {
  kpis: {
    total_students: number;
    total_assessments: number;
    poor_sleep_count: number;
    good_sleep_count: number;
    poor_sleep_rate_pct: number;
    mean_global_psqi: number;
    period_label: string;
  };
  result_distribution: { label: string; count: number }[];
  by_program: GroupSleepBreakdown[];
  by_angkatan: GroupSleepBreakdown[];
  by_gender: GroupSleepBreakdown[];
  monthly_trend: MonthlySleepTrend[];
  component_averages: ComponentAverage[];
  correlation_matrix: {
    labels: string[];
    values: number[][];
  };
  duration_efficiency_scatter: {
    duration_hours: number;
    efficiency_pct: number;
    global_psqi_score: number;
    predicted_result: SleepLabel;
  }[];
  psqi_percentiles: {
    min: number;
    p25: number;
    p50: number;
    p75: number;
    max: number;
    mean: number;
  };
}

export interface AdminAssessmentRow {
  id: string;
  user_id: string;
  user_full_name: string;
  user_email: string;
  user_nim: string | null;
  user_program_studi: string | null;
  user_angkatan: string | null;
  user_jenis_kelamin: string | null;
  created_at: string;
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
  c6: number;
  c7: number;
  global_psqi_score: number;
  clinical_result: SleepLabel;
  predicted_result: SleepLabel;
  ml_probability_poor: number;
  highest_score_component: ComponentCode | null;
  highest_score_components: ComponentCode[];
  sleep_duration_hours: number;
  sleep_efficiency_pct: number;
}

export interface PaginatedAdminAssessments {
  items: AdminAssessmentRow[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  nim: string | null;
  jenis_kelamin: string | null;
  angkatan: string | null;
  program_studi: string | null;
  role: string;
  assessment_count: number;
  latest_psqi_score: number | null;
  latest_result: SleepLabel | null;
  created_at: string;
}

export interface PaginatedAdminUsers {
  items: AdminUserRow[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface HealthResponse {
  status: "ok";
  model_loaded: boolean;
  database: "ok" | "error";
  version: string;
}

export interface AnalyticsFilterParams {
  filter_mode?: "all" | "academic" | "calendar";
  academic_year?: string;
  semester?: "Ganjil" | "Genap" | "";
  years?: string;
  months?: string;
  search?: string;
  page?: number;
  page_size?: number;
}
