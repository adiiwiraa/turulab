import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { List, X } from "@phosphor-icons/react";
import { useAuth } from "@/context/authContext";
import { BrandMark } from "@/components/shared/BrandMark";
import { LanguageToggle, ThemeToggle } from "@/components/shared/Controls";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function PublicLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "inline-flex min-h-[36px] items-center rounded-[6px] px-3 text-sm font-medium transition-colors",
      isActive
        ? "bg-subtle text-ink"
        : "text-muted hover:bg-subtle/60 hover:text-ink"
    );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="shrink-0">
              <BrandMark />
            </Link>
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-1"
            >
              <NavLink to="/demo" className={navLinkClass}>
                {t("nav.demo")}
              </NavLink>
              <NavLink to="/model" className={navLinkClass}>
                {t("nav.model")}
              </NavLink>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"}
                  className="inline-flex min-h-[36px] items-center rounded-[6px] border border-hairline bg-subtle px-3 text-sm font-medium text-ink hover:bg-hairline/70"
                >
                  {t("nav.dashboard")}
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  {t("nav.logout")}
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[36px] items-center rounded-[6px] px-3 text-sm font-medium text-muted hover:text-ink"
                >
                  {t("nav.login")}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[36px] items-center rounded-[6px] bg-accent px-3.5 text-sm font-medium text-accent-foreground hover:opacity-90"
                >
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="public-mobile-menu"
              aria-label={t("common.menu")}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-surface px-3 text-sm font-medium text-ink"
            >
              {mobileOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <List size={18} aria-hidden="true" />
              )}
              <span>{t("common.menu")}</span>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div
            id="public-mobile-menu"
            className="border-t border-hairline bg-surface px-4 py-4 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              <NavLink
                to="/demo"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-ink hover:bg-subtle"
              >
                {t("nav.demo")}
              </NavLink>
              <NavLink
                to="/model"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-ink hover:bg-subtle"
              >
                {t("nav.model")}
              </NavLink>
              <div className="my-2 border-t border-hairline" />
              <div className="flex items-center justify-between px-3 py-1">
                <span className="text-xs font-medium text-muted">
                  {t("common.language")}
                </span>
                <LanguageToggle />
              </div>
              <div className="my-2 border-t border-hairline" />
              {user ? (
                <>
                  <Link
                    to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-[6px] bg-subtle px-3 text-sm font-medium text-ink"
                  >
                    {t("nav.dashboard")}
                  </Link>
                  <Button
                    variant="outline"
                    className="mt-1 justify-start"
                    onClick={handleLogout}
                  >
                    {t("nav.logout")}
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-[6px] border border-control bg-surface text-sm font-medium text-ink"
                  >
                    {t("nav.login")}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-[6px] bg-accent text-sm font-medium text-accent-foreground"
                  >
                    {t("nav.register")}
                  </Link>
                </div>
              )}
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-hairline bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr]">
          <div className="space-y-2.5">
            <BrandMark />
            <p className="max-w-xl text-xs text-muted leading-relaxed">
              {t("footer.thesisLine")}
            </p>
            <p className="text-xs text-muted">{t("footer.clinicalRef")}</p>
          </div>
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t("footer.linksTitle")}
            </h2>
            <nav aria-label="Footer" className="flex flex-col gap-1.5 text-sm">
              <Link to="/" className="text-muted hover:text-ink">
                {t("nav.home")}
              </Link>
              <Link to="/demo" className="text-muted hover:text-ink">
                {t("nav.demo")}
              </Link>
              <Link to="/model" className="text-muted hover:text-ink">
                {t("nav.model")}
              </Link>
              <Link to="/login" className="text-muted hover:text-ink">
                {t("nav.login")}
              </Link>
              <a
                href="http://repository.upnvj.ac.id/41573/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted underline underline-offset-4 hover:text-ink"
              >
                {t("footer.thesisRepoLink")}
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
