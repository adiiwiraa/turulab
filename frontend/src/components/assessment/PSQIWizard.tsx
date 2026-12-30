import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Warning, ArrowCounterClockwise, Check } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Panel, PanelContent, PanelHeader, PanelTitle, PanelDescription } from "@/components/ui/Panel";
import { computeClientTimeInBed, cn } from "@/lib/utils";
import type { PSQIInput } from "@/types/api";
import type { DemoPreset } from "@/data/demoPresets";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const psqiSchema = z
  .object({
    p1: z.string().regex(timeRegex, "Use valid HH:MM format (e.g. 23:00)."),
    p2: z.coerce.number().int().min(0).max(600),
    p3: z.string().regex(timeRegex, "Use valid HH:MM format (e.g. 06:30)."),
    p4: z.coerce.number().min(0).max(24),
    p5_1: z.coerce.number().int().min(0).max(3),
    p5_2: z.coerce.number().int().min(0).max(3),
    p5_3: z.coerce.number().int().min(0).max(3),
    p5_4: z.coerce.number().int().min(0).max(3),
    p5_5: z.coerce.number().int().min(0).max(3),
    p5_6: z.coerce.number().int().min(0).max(3),
    p5_7: z.coerce.number().int().min(0).max(3),
    p5_8: z.coerce.number().int().min(0).max(3),
    p5_9: z.coerce.number().int().min(0).max(3),
    p5_10: z.coerce.number().int().min(0).max(3),
    answer_p5_10: z.string().max(200).nullable().optional(),
    p6: z.coerce.number().int().min(0).max(3),
    p7: z.coerce.number().int().min(0).max(3),
    p8: z.coerce.number().int().min(0).max(3),
    p9: z.coerce.number().int().min(0).max(3),
  })
  .refine((data) => data.p1 !== data.p3, {
    message: "Bedtime and wake time cannot be identical.",
    path: ["p3"],
  });

type FormValues = z.infer<typeof psqiSchema>;

const EMPTY_DEFAULTS: FormValues = {
  p1: "23:00",
  p2: 20,
  p3: "06:30",
  p4: 6.5,
  p5_1: 0,
  p5_2: 0,
  p5_3: 0,
  p5_4: 0,
  p5_5: 0,
  p5_6: 0,
  p5_7: 0,
  p5_8: 0,
  p5_9: 0,
  p5_10: 0,
  answer_p5_10: "",
  p6: 1,
  p7: 0,
  p8: 0,
  p9: 0,
};

function readDraft(key: string): FormValues | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = psqiSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function PSQIWizard({
  storageKey,
  submitLabel,
  isSubmitting,
  onSubmit,
  presets,
  onPresetRun,
}: {
  storageKey: string;
  submitLabel: string;
  isSubmitting: boolean;
  onSubmit: (payload: PSQIInput) => void;
  presets?: DemoPreset[];
  onPresetRun?: (preset: DemoPreset) => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "en" ? "en" : "id";
  const [step, setStep] = useState(0);

  const form = useForm<FormValues>({
    resolver: zodResolver(psqiSchema),
    defaultValues: readDraft(storageKey) ?? EMPTY_DEFAULTS,
    mode: "onTouched",
  });

  const watched = useWatch({ control: form.control });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(watched));
    } catch {
      return;
    }
  }, [watched, storageKey]);

  const timeInBed = computeClientTimeInBed(watched.p1 ?? "", watched.p3 ?? "");
  const estEfficiency =
    timeInBed && typeof watched.p4 === "number" && !Number.isNaN(watched.p4)
      ? Number(((watched.p4 / timeInBed) * 100).toFixed(1))
      : null;

  const steps = [
    { key: "schedule", label: t("psqi.stepSchedule") },
    { key: "disturbances", label: t("psqi.stepDisturbances") },
    { key: "quality", label: t("psqi.stepQuality") },
    { key: "review", label: t("psqi.stepReview") },
  ];

  const freqOptions = [
    { value: 0, label: t("psqi.freq0") },
    { value: 1, label: t("psqi.freq1") },
    { value: 2, label: t("psqi.freq2") },
    { value: 3, label: t("psqi.freq3") },
  ];

  const disturbanceFields: { name: keyof FormValues; label: string }[] = [
    { name: "p5_1", label: t("psqi.p5_1") },
    { name: "p5_2", label: t("psqi.p5_2") },
    { name: "p5_3", label: t("psqi.p5_3") },
    { name: "p5_4", label: t("psqi.p5_4") },
    { name: "p5_5", label: t("psqi.p5_5") },
    { name: "p5_6", label: t("psqi.p5_6") },
    { name: "p5_7", label: t("psqi.p5_7") },
    { name: "p5_8", label: t("psqi.p5_8") },
    { name: "p5_9", label: t("psqi.p5_9") },
  ];

  const handleNext = async () => {
    const fieldsByStep: (keyof FormValues)[][] = [
      ["p1", "p2", "p3", "p4"],
      ["p5_1", "p5_2", "p5_3", "p5_4", "p5_5", "p5_6", "p5_7", "p5_8", "p5_9", "p5_10"],
      ["p6", "p7", "p8", "p9"],
    ];
    const valid = await form.trigger(fieldsByStep[step] ?? []);
    if (valid) setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const handleReset = () => {
    form.reset(EMPTY_DEFAULTS);
    setStep(0);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      return;
    }
  };

  const submitHandler = form.handleSubmit((values) => {
    const typed = values as FormValues;
    onSubmit({
      p1: typed.p1,
      p2: typed.p2,
      p3: typed.p3,
      p4: typed.p4,
      p5_1: typed.p5_1,
      p5_2: typed.p5_2,
      p5_3: typed.p5_3,
      p5_4: typed.p5_4,
      p5_5: typed.p5_5,
      p5_6: typed.p5_6,
      p5_7: typed.p5_7,
      p5_8: typed.p5_8,
      p5_9: typed.p5_9,
      p5_10: typed.p5_10,
      answer_p5_10:
        typed.p5_10 === 0 ? null : typed.answer_p5_10?.trim() || null,
      p6: typed.p6,
      p7: typed.p7,
      p8: typed.p8,
      p9: typed.p9,
    });
  });

  const renderRadioGroup = (
    name: keyof FormValues,
    options: { value: number; label: string }[]
  ) => {
    const currentVal = Number(watched[name] ?? 0);
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((opt) => {
          const id = `${String(name)}-${opt.value}`;
          const selected = currentVal === opt.value;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cn(
                "flex min-h-[44px] items-center gap-3 rounded-[6px] border px-3.5 py-2.5 text-sm transition-colors",
                selected
                  ? "border-accent bg-accent/8 font-medium text-ink"
                  : "border-hairline bg-surface text-muted hover:border-control hover:text-ink"
              )}
            >
              <input
                id={id}
                type="radio"
                value={opt.value}
                checked={selected}
                onChange={() =>
                  form.setValue(name, opt.value, { shouldValidate: true })
                }
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{opt.label}</span>
            </label>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {presets && presets.length > 0 ? (
        <Panel>
          <PanelHeader className="flex-row items-center justify-between gap-4 space-y-0">
            <div>
              <PanelTitle>{t("demo.presetsTitle")}</PanelTitle>
              <PanelDescription>{t("demo.presetsNote")}</PanelDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <ArrowCounterClockwise size={14} aria-hidden="true" />
              {t("demo.resetForm")}
            </Button>
          </PanelHeader>
          <PanelContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  form.reset({
                    ...preset.inputs,
                    answer_p5_10: preset.inputs.answer_p5_10 ?? "",
                  });
                  if (onPresetRun) {
                    onPresetRun(preset);
                  } else {
                    setStep(3);
                  }
                }}
                className="flex flex-col items-start gap-1 rounded-[6px] border border-hairline bg-canvas/70 p-3.5 text-left transition-colors hover:border-accent hover:bg-accent/5"
              >
                <span className="text-sm font-semibold text-ink">
                  {preset.label[lang]}
                </span>
                <span className="text-xs text-muted leading-relaxed">
                  {preset.summary[lang]}
                </span>
              </button>
            ))}
          </PanelContent>
        </Panel>
      ) : null}

      <div className="rounded-[8px] border border-hairline bg-surface p-4">
        <div className="mb-3 flex items-center justify-between text-xs text-muted">
          <span className="font-semibold text-ink">
            {t("psqi.stepProgress", { current: step + 1, total: steps.length })}
          </span>
          <span className="font-data">
            {Math.round(((step + 1) / steps.length) * 100)}%
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((s, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setStep(idx)}
                className={cn(
                  "flex min-h-[40px] items-center gap-2 rounded-[6px] border px-3 text-left text-xs font-medium transition-colors",
                  active
                    ? "border-accent bg-accent/10 text-accent"
                    : done
                    ? "border-hairline bg-subtle text-ink"
                    : "border-hairline bg-surface text-muted hover:text-ink"
                )}
              >
                <span className="font-data inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-current text-[10px]">
                  {done ? <Check size={11} weight="bold" aria-hidden="true" /> : idx + 1}
                </span>
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={submitHandler} className="space-y-6" noValidate>
        <p className="rounded-[6px] border border-hairline bg-subtle/70 px-4 py-3 text-xs text-muted leading-relaxed">
          {t("psqi.timeframeNote")}
        </p>

        {step === 0 ? (
          <Panel>
            <PanelHeader>
              <PanelTitle>{t("psqi.stepSchedule")}</PanelTitle>
            </PanelHeader>
            <PanelContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="p1" className="block text-sm font-medium text-ink">
                    {t("psqi.p1Label")}
                  </label>
                  <p className="text-xs text-muted">{t("psqi.p1Hint")}</p>
                  <Input id="p1" type="time" {...form.register("p1")} />
                  {form.formState.errors.p1 ? (
                    <p className="text-xs text-poor-text">
                      {form.formState.errors.p1.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="p3" className="block text-sm font-medium text-ink">
                    {t("psqi.p3Label")}
                  </label>
                  <p className="text-xs text-muted">{t("psqi.p3Hint")}</p>
                  <Input id="p3" type="time" {...form.register("p3")} />
                  {form.formState.errors.p3 ? (
                    <p className="text-xs text-poor-text">
                      {t("psqi.identicalTimeError")}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="p2" className="block text-sm font-medium text-ink">
                    {t("psqi.p2Label")}
                  </label>
                  <p className="text-xs text-muted">{t("psqi.p2Hint")}</p>
                  <Input
                    id="p2"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={600}
                    step={1}
                    {...form.register("p2")}
                  />
                  {form.formState.errors.p2 ? (
                    <p className="text-xs text-poor-text">
                      {form.formState.errors.p2.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="p4" className="block text-sm font-medium text-ink">
                    {t("psqi.p4Label")}
                  </label>
                  <p className="text-xs text-muted">{t("psqi.p4Hint")}</p>
                  <Input
                    id="p4"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={24}
                    step={0.1}
                    {...form.register("p4")}
                  />
                  {form.formState.errors.p4 ? (
                    <p className="text-xs text-poor-text">
                      {form.formState.errors.p4.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="rounded-[6px] border border-hairline bg-canvas p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("psqi.liveDerivedTitle")}
                </p>
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <span className="text-muted">{t("psqi.timeInBed")}: </span>
                    <span className="font-data font-semibold text-ink">
                      {timeInBed !== null ? `${timeInBed} ${t("psqi.hoursUnit")}` : "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted">{t("psqi.sleepEfficiency")}: </span>
                    <span className="font-data font-semibold text-ink">
                      {estEfficiency !== null ? `${estEfficiency}%` : "-"}
                    </span>
                  </div>
                </div>
                {estEfficiency !== null && estEfficiency > 100 ? (
                  <p className="mt-2.5 flex items-start gap-2 text-xs text-poor-text">
                    <Warning size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{t("psqi.efficiencyWarn")}</span>
                  </p>
                ) : null}
              </div>
            </PanelContent>
          </Panel>
        ) : null}

        {step === 1 ? (
          <Panel>
            <PanelHeader>
              <PanelTitle>{t("psqi.p5Intro")}</PanelTitle>
            </PanelHeader>
            <PanelContent className="divide-y divide-hairline">
              {disturbanceFields.map((field) => (
                <div key={field.name} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                  <p className="text-sm font-medium text-ink">{field.label}</p>
                  {renderRadioGroup(field.name, freqOptions)}
                </div>
              ))}
              <div className="pt-5 space-y-3">
                <p className="text-sm font-medium text-ink">{t("psqi.p5_10")}</p>
                {renderRadioGroup("p5_10", freqOptions)}
                {Number(watched.p5_10 ?? 0) > 0 ? (
                  <div className="space-y-1.5 pt-2">
                    <label
                      htmlFor="answer_p5_10"
                      className="block text-xs font-medium text-muted"
                    >
                      {t("psqi.p5_10DetailLabel")}
                    </label>
                    <Input
                      id="answer_p5_10"
                      placeholder={t("psqi.p5_10DetailPlaceholder")}
                      {...form.register("answer_p5_10")}
                    />
                  </div>
                ) : null}
              </div>
            </PanelContent>
          </Panel>
        ) : null}

        {step === 2 ? (
          <Panel>
            <PanelHeader>
              <PanelTitle>{t("psqi.stepQuality")}</PanelTitle>
            </PanelHeader>
            <PanelContent className="divide-y divide-hairline">
              <div className="pb-5 space-y-2.5">
                <p className="text-sm font-medium text-ink">{t("psqi.p6Label")}</p>
                {renderRadioGroup("p6", [
                  { value: 0, label: t("psqi.p6_0") },
                  { value: 1, label: t("psqi.p6_1") },
                  { value: 2, label: t("psqi.p6_2") },
                  { value: 3, label: t("psqi.p6_3") },
                ])}
              </div>
              <div className="py-5 space-y-2.5">
                <p className="text-sm font-medium text-ink">{t("psqi.p7Label")}</p>
                {renderRadioGroup("p7", freqOptions)}
              </div>
              <div className="py-5 space-y-2.5">
                <p className="text-sm font-medium text-ink">{t("psqi.p8Label")}</p>
                {renderRadioGroup("p8", freqOptions)}
              </div>
              <div className="pt-5 space-y-2.5">
                <p className="text-sm font-medium text-ink">{t("psqi.p9Label")}</p>
                {renderRadioGroup("p9", [
                  { value: 0, label: t("psqi.p9_0") },
                  { value: 1, label: t("psqi.p9_1") },
                  { value: 2, label: t("psqi.p9_2") },
                  { value: 3, label: t("psqi.p9_3") },
                ])}
              </div>
            </PanelContent>
          </Panel>
        ) : null}

        {step === 3 ? (
          <Panel>
            <PanelHeader>
              <PanelTitle>{t("psqi.reviewTitle")}</PanelTitle>
              <PanelDescription>{t("psqi.reviewDesc")}</PanelDescription>
            </PanelHeader>
            <PanelContent className="space-y-4">
              <div className="overflow-x-auto rounded-[6px] border border-hairline">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-hairline bg-subtle text-xs text-muted">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">{t("psqi.reviewColItem")}</th>
                      <th className="px-4 py-2.5 font-medium">{t("psqi.reviewColValue")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p1Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p1}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p2Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">
                        {watched.p2} {t("psqi.minutesUnit")}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p3Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p3}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p4Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">
                        {watched.p4} {t("psqi.hoursUnit")}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.sleepEfficiency")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">
                        {estEfficiency !== null ? `${estEfficiency}%` : "-"}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p6Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p6} / 3</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p7Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p7} / 3</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p8Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p8} / 3</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 text-muted">{t("psqi.p9Label")}</td>
                      <td className="font-data px-4 py-2.5 font-medium">{watched.p9} / 3</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {Object.keys(form.formState.errors).length > 0 ? (
                <p className="text-xs text-poor-text">{t("psqi.validationError")}</p>
              ) : null}
            </PanelContent>
          </Panel>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || isSubmitting}
          >
            {t("common.previous")}
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => void handleNext()}>{t("common.next")}</Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("psqi.submitting") : submitLabel}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
