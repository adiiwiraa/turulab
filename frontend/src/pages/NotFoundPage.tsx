import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center space-y-4">
      <p className="font-data text-sm font-semibold text-muted">404</p>
      <h1 className="text-2xl font-bold text-ink">{t("notFound.title")}</h1>
      <p className="text-sm text-muted">{t("notFound.desc")}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-foreground"
        >
          {t("notFound.home")}
        </Link>
        <Link
          to="/demo"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-control bg-surface px-4 text-sm font-medium text-ink"
        >
          {t("notFound.demo")}
        </Link>
      </div>
    </div>
  );
}
