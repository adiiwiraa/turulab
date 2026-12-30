import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/authContext";
import { Skeleton } from "@/components/ui/Skeleton";

function RouteLoader() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 p-8">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <RouteLoader />;
  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"}
        replace
      />
    );
  }
  return <Outlet />;
}

export function StudentRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <RouteLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function AdminRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <RouteLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
