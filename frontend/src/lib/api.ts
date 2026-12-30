import type {
  AdminAnalyticsResponse,
  AnalyticsFilterParams,
  AssessmentRecord,
  AuthResponse,
  HealthResponse,
  LoginPayload,
  ModelCard,
  PaginatedAdminAssessments,
  PaginatedAdminUsers,
  PredictionResult,
  ProfileUpdatePayload,
  PSQIInput,
  RegisterPayload,
  User,
  UserHistoryResponse,
} from "@/types/api";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
const TOKEN_KEY = "turulab-token";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    return;
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    return;
  }
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : "";
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  const token = getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else if (requireAuth) {
    throw new ApiError("Authentication required.", 401);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body?.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg;
      }
    } catch {
      void 0;
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  health: () => request<HealthResponse>("/api/v1/health"),
  getModelCard: () => request<ModelCard>("/api/v1/model-card"),

  register: (payload: RegisterPayload) =>
    request<AuthResponse>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: LoginPayload) =>
    request<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request<User>("/api/v1/auth/me", {}, true),
  updateProfile: (payload: ProfileUpdatePayload) =>
    request<User>(
      "/api/v1/auth/profile",
      { method: "PATCH", body: JSON.stringify(payload) },
      true
    ),

  simulateAssessment: (payload: PSQIInput) =>
    request<PredictionResult>("/api/v1/assessments/simulate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createAssessment: (payload: PSQIInput) =>
    request<AssessmentRecord>(
      "/api/v1/assessments",
      { method: "POST", body: JSON.stringify(payload) },
      true
    ),
  getMyAssessments: () =>
    request<UserHistoryResponse>("/api/v1/assessments/me", {}, true),

  getAdminAnalytics: (params: AnalyticsFilterParams = {}) =>
    request<AdminAnalyticsResponse>(
      `/api/v1/admin/analytics${buildQuery({
        filter_mode: params.filter_mode ?? "all",
        academic_year: params.academic_year,
        semester: params.semester || undefined,
        years: params.years,
        months: params.months,
      })}`,
      {},
      true
    ),
  getAdminAssessments: (params: AnalyticsFilterParams = {}) =>
    request<PaginatedAdminAssessments>(
      `/api/v1/admin/assessments${buildQuery({
        page: params.page ?? 1,
        page_size: params.page_size ?? 10,
        filter_mode: params.filter_mode ?? "all",
        academic_year: params.academic_year,
        semester: params.semester || undefined,
        years: params.years,
        months: params.months,
        search: params.search,
      })}`,
      {},
      true
    ),
  deleteAdminAssessment: (id: string) =>
    request<void>(`/api/v1/admin/assessments/${id}`, { method: "DELETE" }, true),

  getAdminUsers: (params: {
    page?: number;
    page_size?: number;
    search?: string;
    angkatan?: string;
    program_studi?: string;
  }) =>
    request<PaginatedAdminUsers>(
      `/api/v1/admin/users${buildQuery({
        page: params.page ?? 1,
        page_size: params.page_size ?? 10,
        search: params.search,
        angkatan: params.angkatan,
        program_studi: params.program_studi,
      })}`,
      {},
      true
    ),
  deleteAdminUser: (id: string) =>
    request<void>(`/api/v1/admin/users/${id}`, { method: "DELETE" }, true),

  exportAdminAssessmentsCsv: async (params: AnalyticsFilterParams = {}) => {
    const token = getStoredToken();
    const qs = buildQuery({
      filter_mode: params.filter_mode ?? "all",
      academic_year: params.academic_year,
      semester: params.semester || undefined,
      years: params.years,
      months: params.months,
      search: params.search,
    });
    const response = await fetch(`${API_BASE}/api/v1/admin/assessments/export${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new ApiError(`Failed to export CSV (${response.status})`, response.status);
    }
    const disposition = response.headers.get("Content-Disposition") ?? "";
    const match = disposition.match(/filename="([^"]+)"/);
    const filename = match?.[1] ?? "turulab_assessments.csv";
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
