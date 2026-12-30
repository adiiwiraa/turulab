import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { useTheme } from "@/context/themeContext";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AppShell } from "@/components/layout/AppShell";
import {
  AdminRoute,
  PublicOnlyRoute,
  StudentRoute,
} from "@/components/layout/RouteGuards";
import { LandingPage } from "@/pages/LandingPage";
import { DemoPage } from "@/pages/DemoPage";
import { ModelCardPage } from "@/pages/ModelCardPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { StudentDashboardPage } from "@/pages/StudentDashboardPage";
import { AssessmentPage } from "@/pages/AssessmentPage";
import { ResultsPage } from "@/pages/ResultsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { AdminAssessmentsPage } from "@/pages/AdminAssessmentsPage";
import { AdminUsersPage } from "@/pages/AdminUsersPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const ROUTE_TITLES: Record<string, string> = {
  "/": "TuruLab: PSQI Sleep Quality Check",
  "/demo": "PSQI Simulator | TuruLab",
  "/model": "Model Card & Evaluation | TuruLab",
  "/login": "Sign In | TuruLab",
  "/register": "Create Account | TuruLab",
  "/dashboard": "Student Dashboard | TuruLab",
  "/assessment": "PSQI Assessment | TuruLab",
  "/results": "Assessment Result | TuruLab",
  "/profile": "Student Profile | TuruLab",
  "/admin/dashboard": "Cohort Analytics | TuruLab",
  "/admin/assessments": "Assessment History | TuruLab",
  "/admin/users": "Student Directory | TuruLab",
};

function DocumentTitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] ?? "TuruLab";
  }, [pathname]);
  return null;
}

export function App() {
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <DocumentTitleSync />
      <Toaster theme={theme} position="top-right" richColors />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/model" element={<ModelCardPage />} />
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<StudentRoute />}>
          <Route element={<AppShell mode="student" />}>
            <Route path="/dashboard" element={<StudentDashboardPage />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AppShell mode="admin" />}>
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="assessments" element={<AdminAssessmentsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
