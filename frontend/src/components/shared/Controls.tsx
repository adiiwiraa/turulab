import { useTranslation } from "react-i18next";
import { Moon, Sun, SlidersHorizontal } from "@phosphor-icons/react";
import { useTheme } from "@/context/themeContext";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? t("common.switchToLight") : t("common.switchToDark")
      }
      className={cn(
        "inline-flex min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] items-center justify-center rounded-[6px] border border-hairline bg-surface text-ink transition-colors hover:bg-subtle",
        className
      )}
    >
      {theme === "dark" ? (
        <Sun size={16} aria-hidden="true" />
      ) : (
        <Moon size={16} aria-hidden="true" />
      )}
    </button>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const current = i18n.language === "en" ? "en" : "id";

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "inline-flex items-center rounded-[6px] border border-hairline bg-subtle p-0.5",
        className
      )}
    >
      {(["id", "en"] as const).map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => void i18n.changeLanguage(lng)}
          aria-pressed={current === lng}
          className={cn(
            "min-h-[34px] sm:min-h-[28px] rounded-[4px] px-2.5 text-xs font-semibold uppercase transition-colors",
            current === lng
              ? "bg-surface text-ink border border-hairline"
              : "text-muted hover:text-ink"
          )}
        >
          {lng}
        </button>
      ))}
    </div>
  );
}

export function AdvancedToggle({
  checked,
  onCheckedChange,
  id = "advanced-mode-toggle",
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  className?: string;
}) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded-[6px] border px-3 py-1.5 transition-colors",
        checked
          ? "border-warm/50 bg-warm-bg/75"
          : "border-hairline bg-surface",
        className
      )}
    >
      <SlidersHorizontal
        size={15}
        weight="duotone"
        className={checked ? "text-warm-text" : "text-muted"}
        aria-hidden="true"
      />
      <label
        htmlFor={id}
        className={cn(
          "text-xs font-semibold select-none",
          checked ? "text-warm-text" : "text-ink"
        )}
      >
        {t("common.advanced")}
      </label>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={t("common.advancedHint")}
      />
    </div>
  );
}
