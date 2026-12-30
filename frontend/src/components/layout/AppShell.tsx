import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ChartBar,
  ClipboardText,
  Flask,
  List,
  PlusCircle,
  SidebarSimple,
  SignOut,
  UserCircle,
  Users,
  X,
} from "@phosphor-icons/react";
import { useAuth } from "@/context/authContext";
import { BrandMark } from "@/components/shared/BrandMark";
import { LanguageToggle, ThemeToggle } from "@/components/shared/Controls";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  labelKey: string;
  icon: typeof ChartBar;
}

export function AppShell({ mode }: { mode: "student" | "admin" }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const primaryItems: NavItem[] =
    mode === "admin"
      ? [
          { to: "/admin/dashboard", labelKey: "nav.adminDashboard", icon: ChartBar },
          { to: "/admin/assessments", labelKey: "nav.adminAssessments", icon: ClipboardText },
          { to: "/admin/users", labelKey: "nav.adminUsers", icon: Users },
        ]
      : [
          { to: "/dashboard", labelKey: "nav.dashboard", icon: ChartBar },
          { to: "/assessment", labelKey: "nav.assessment", icon: PlusCircle },
          { to: "/profile", labelKey: "nav.profile", icon: UserCircle },
        ];

  const refItems: NavItem[] = [
    { to: "/model", labelKey: "nav.model", icon: Flask },
    ...(mode === "student"
      ? [{ to: "/demo", labelKey: "nav.demo", icon: ClipboardText }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const renderLinks = (items: NavItem[], isMobile: boolean) => (
    <div className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            title={collapsed && !isMobile ? t(item.labelKey) : undefined}
            aria-label={t(item.labelKey)}
            className={({ isActive }) =>
              cn(
                "flex min-h-[44px] sm:min-h-[38px] items-center gap-3 rounded-[6px] px-3 text-sm transition-colors",
                collapsed && !isMobile && "justify-center px-0",
                isActive
                  ? "bg-accent/10 font-semibold text-accent border border-accent/25"
                  : "text-muted border border-transparent hover:bg-subtle hover:text-ink"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  weight={isActive ? "fill" : "regular"}
                  aria-hidden="true"
                />
                {!collapsed || isMobile ? (
                  <span className="truncate">{t(item.labelKey)}</span>
                ) : null}
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarInner = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-surface">
      <div
        className={cn(
          "flex h-14 items-center border-b border-hairline px-4",
          collapsed && !isMobile ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link to="/" onClick={() => isMobile && setMobileOpen(false)}>
          <BrandMark showLabel={!collapsed || isMobile} />
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              mobileTriggerRef.current?.focus();
            }}
            aria-label={t("common.close")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-muted hover:bg-subtle hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label={mode === "admin" ? "Admin Navigation" : "Student Navigation"}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        <div className="space-y-1.5">
          {!collapsed || isMobile ? (
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {mode === "admin" ? t("nav.adminPortal") : t("nav.studentPortal")}
            </p>
          ) : null}
          {renderLinks(primaryItems, isMobile)}
        </div>

        <div className="space-y-1.5 border-t border-hairline pt-4">
          {!collapsed || isMobile ? (
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {t("nav.publicViews")}
            </p>
          ) : null}
          {renderLinks(refItems, isMobile)}
        </div>
      </nav>

      <div className="border-t border-hairline p-3 space-y-2">
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            aria-label={t("common.toggleSidebar")}
            className={cn(
              "flex min-h-[36px] w-full items-center gap-3 rounded-[6px] px-3 text-xs font-medium text-muted hover:bg-subtle hover:text-ink",
              collapsed && "justify-center px-0"
            )}
          >
            <SidebarSimple size={16} aria-hidden="true" />
            {!collapsed ? <span>{t("common.toggleSidebar")}</span> : null}
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          aria-label={t("nav.logout")}
          className={cn(
            "flex min-h-[44px] sm:min-h-[36px] w-full items-center gap-3 rounded-[6px] px-3 text-sm font-medium text-poor-text hover:bg-poor-bg/60",
            collapsed && !isMobile && "justify-center px-0"
          )}
        >
          <SignOut size={18} aria-hidden="true" />
          {!collapsed || isMobile ? <span>{t("nav.logout")}</span> : null}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <aside
        className={cn(
          "hidden md:block shrink-0 border-r border-hairline sticky top-0 h-screen transition-[width] duration-150",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        {sidebarInner(false)}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-ink/45"
            onClick={() => {
              setMobileOpen(false);
              mobileTriggerRef.current?.focus();
            }}
          />
          <div className="fixed inset-y-0 left-0 w-72 border-r border-hairline shadow-xl">
            {sidebarInner(true)}
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-surface/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t("common.menu")}
              aria-expanded={mobileOpen}
              className="inline-flex md:hidden min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline px-3 text-sm font-medium text-ink"
            >
              <List size={18} aria-hidden="true" />
              <span>{t("common.menu")}</span>
            </button>
            <span className="hidden sm:inline text-xs font-medium text-muted truncate">
              {t("brand.caseStudy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 border-l border-hairline pl-3">
              <span className="text-xs font-medium text-ink max-w-[160px] truncate">
                {user?.full_name}
              </span>
              <span className="rounded-[4px] bg-subtle px-1.5 py-0.5 text-[10px] font-semibold uppercase text-muted">
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
