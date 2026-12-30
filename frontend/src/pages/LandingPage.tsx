import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CheckCircle,
  Warning,
  UsersThree,
  Sliders,
  ChartLineUp,
  BookOpen,
  ShieldCheck,
  Microscope,
} from "@phosphor-icons/react";
import { AdvancedToggle } from "@/components/shared/Controls";
import { Badge } from "@/components/ui/Badge";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "@/components/ui/Panel";
import { COMPONENT_CODES } from "@/lib/utils";
import type { ComponentCode } from "@/types/api";

const PREVIEW_SCORES: Record<ComponentCode, number> = {
  C1: 2,
  C2: 3,
  C3: 1,
  C4: 0,
  C5: 1,
  C6: 0,
  C7: 2,
};

const PREVIEW_CONTRIBS: { code: ComponentCode; pp: number }[] = [
  { code: "C1", pp: 12.4 },
  { code: "C2", pp: 9.2 },
  { code: "C7", pp: 4.8 },
  { code: "C4", pp: -3.1 },
];

export function LandingPage() {
  const { t } = useTranslation();
  const [previewAdvanced, setPreviewAdvanced] = useState(false);

  return (
    <div className="divide-y divide-hairline">
      <section className="relative overflow-hidden bg-twilight text-twilight-text">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/18 blur-3xl dark:hidden"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-[4px] border border-twilight-border bg-twilight-surface px-2.5 py-1 text-xs font-medium text-twilight-amber">
                {t("brand.caseStudy")}
              </p>
              <h1
                className="font-bold tracking-tight text-twilight-text leading-[1.12]"
                style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.85rem)" }}
              >
                {t("landing.title")}
              </h1>
              <p className="max-w-xl text-base text-twilight-muted leading-relaxed">
                {t("landing.subtitle")}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/demo"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-twilight-amber px-5 text-sm font-semibold text-twilight hover:opacity-90"
                >
                  {t("landing.ctaDemo")}
                </Link>
                <Link
                  to="/model"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-twilight-border bg-twilight-surface px-5 text-sm font-medium text-twilight-text hover:opacity-90"
                >
                  {t("landing.ctaModel")}
                </Link>
              </div>
            </div>

            <Panel className="border-twilight-border shadow-xl">
              <PanelHeader className="flex-row items-center justify-between gap-3 space-y-0">
                <div>
                  <PanelTitle>{t("landing.previewLabel")}</PanelTitle>
                </div>
                <AdvancedToggle
                  id="hero-preview-advanced"
                  checked={previewAdvanced}
                  onCheckedChange={setPreviewAdvanced}
                />
              </PanelHeader>
              <PanelContent className="space-y-4">
                <div className="flex items-end justify-between border-b border-hairline pb-4">
                  <div>
                    <p className="text-xs text-muted">{t("results.globalScore")}</p>
                    <p className="font-data mt-1 text-4xl font-semibold text-warm-text">
                      9<span className="text-lg font-normal text-muted"> / 21</span>
                    </p>
                  </div>
                  <Badge variant="warm">
                    <Warning size={13} weight="fill" aria-hidden="true" />
                    {t("common.poor")}
                  </Badge>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {COMPONENT_CODES.map((code) => {
                    const val = PREVIEW_SCORES[code];
                    const tone =
                      val === 0
                        ? "border-teal/30 bg-good-bg/45 text-good-text"
                        : val === 1
                        ? "border-accent/30 bg-accent/8 text-accent"
                        : val === 2
                        ? "border-warm/35 bg-warm-bg/65 text-warm-text"
                        : "border-poor-text/30 bg-poor-bg/75 text-poor-text";
                    return (
                      <div
                        key={code}
                        className={`rounded-[4px] border px-1 py-2 ${tone}`}
                      >
                        <p className="font-data text-[10px] opacity-80">{code}</p>
                        <p className="font-data mt-0.5 text-sm font-semibold">
                          {val}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {previewAdvanced ? (
                  <div className="space-y-2.5 rounded-[6px] border border-accent/30 bg-subtle/50 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">{t("results.probPoor")}</span>
                      <span className="font-data font-semibold text-poor-text">93.6%</span>
                    </div>
                    <div className="space-y-1.5">
                      {PREVIEW_CONTRIBS.map((item) => (
                        <div key={item.code} className="flex items-center gap-2 text-xs">
                          <span className="font-data w-7 text-muted">{item.code}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-[2px] bg-surface">
                            <div
                              className={
                                item.pp >= 0
                                  ? "h-full bg-[var(--chart-poor)]"
                                  : "h-full bg-[var(--chart-good)]"
                              }
                              style={{ width: `${Math.min(100, Math.abs(item.pp) * 6)}%` }}
                            />
                          </div>
                          <span className="font-data w-12 text-right text-ink">
                            {item.pp > 0 ? "+" : ""}
                            {item.pp.toFixed(1)} pp
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 text-xs text-muted">
                    <CheckCircle size={14} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
                    <span>{t("landing.previewCaption")}</span>
                  </p>
                )}
              </PanelContent>
            </Panel>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-hairline md:grid-cols-4">
          {[
            { value: "101", label: t("landing.metrics.respondents"), desc: t("landing.metrics.respondentsDesc"), Icon: UsersThree, tint: "text-accent bg-accent/10" },
            { value: "7", label: t("landing.metrics.components"), desc: t("landing.metrics.componentsDesc"), Icon: Sliders, tint: "text-teal bg-good-bg/70" },
            { value: "96.77%", label: t("landing.metrics.accuracy"), desc: t("landing.metrics.accuracyDesc"), Icon: ChartLineUp, tint: "text-warm-text bg-warm-bg" },
            { value: "21", label: t("landing.metrics.citations"), desc: t("landing.metrics.citationsDesc"), Icon: BookOpen, tint: "text-accent bg-accent/10" },
          ].map((stat) => {
            const Icon = stat.Icon;
            return (
              <div key={stat.label} className="bg-surface px-5 py-6 sm:px-6">
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-hairline/50">
                  <Icon size={20} weight="duotone" className={stat.tint.split(" ")[0]} aria-hidden="true" />
                </div>
                <p className="font-data text-2xl font-semibold text-ink sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">{stat.label}</p>
                <p className="mt-0.5 text-xs text-muted">{stat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {t("landing.frameworkTitle")}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {t("landing.frameworkDesc")}
            </p>
            <div className="mt-4 divide-y divide-hairline overflow-hidden rounded-[8px] border border-hairline bg-surface">
              {COMPONENT_CODES.map((code, i) => (
                <div key={code} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`font-data rounded-[4px] px-1.5 py-0.5 text-[11px] font-semibold ${
                        i % 2 === 0
                          ? "bg-accent/10 text-accent"
                          : "bg-good-bg/70 text-good-text"
                      }`}
                    >
                      {code}
                    </span>
                    <span>{t(`components.${code}.name`)}</span>
                  </span>
                  <span className="font-data text-xs text-muted">0-3</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {t("landing.disclosureTitle")}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {t("landing.disclosureDesc")}
              </p>
            </div>
            <div className="space-y-4">
              <div className="rounded-[8px] border border-teal/30 bg-surface p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={20} weight="duotone" className="text-teal" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">
                    {t("landing.disclosureStandardTitle")}
                  </h3>
                  <Badge variant="good" className="ml-auto">{t("common.standard")}</Badge>
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {t("landing.disclosureStandardBody")}
                </p>
              </div>
              <div className="rounded-[8px] border border-warm/40 bg-warm-bg/35 p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <Microscope size={20} weight="duotone" className="text-warm-text" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">
                    {t("landing.disclosureAdvancedTitle")}
                  </h3>
                  <Badge variant="warm" className="ml-auto">{t("common.advanced")}</Badge>
                </div>
                <p className="text-xs text-ink/80 leading-relaxed">
                  {t("landing.disclosureAdvancedBody")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[8px] bg-twilight p-8 text-twilight-text md:flex-row md:items-center">
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-lg font-semibold text-twilight-text">
              {t("landing.bottomTitle")}
            </h2>
            <p className="text-sm text-twilight-muted">{t("landing.bottomDesc")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/demo"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-twilight-amber px-5 text-sm font-semibold text-twilight hover:opacity-90"
            >
              {t("landing.ctaDemo")}
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-twilight-border bg-twilight-surface px-5 text-sm font-medium text-twilight-text hover:opacity-90"
            >
              {t("landing.ctaRegister")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
