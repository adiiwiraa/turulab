import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PencilSimple } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { DEMO_PRESETS, type DemoPreset } from "@/data/demoPresets";
import { PSQIWizard } from "@/components/assessment/PSQIWizard";
import { AssessmentResultView } from "@/components/assessment/AssessmentResultView";
import { AdvancedToggle } from "@/components/shared/Controls";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/DataState";
import type { PredictionResult, PSQIInput } from "@/types/api";

export function DemoPage() {
  const { t } = useTranslation();
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [advanced, setAdvanced] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: PSQIInput) => api.simulateAssessment(payload),
    onSuccess: (data) => {
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const handlePresetRun = (preset: DemoPreset) => {
    mutation.mutate(preset.inputs);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("demo.pageTitle")}
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            {t("demo.pageSubtitle")}
          </p>
        </div>
        {result ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <AdvancedToggle
              id="demo-advanced-toggle"
              checked={advanced}
              onCheckedChange={setAdvanced}
            />
            <Button variant="outline" onClick={() => setResult(null)}>
              <PencilSimple size={15} aria-hidden="true" />
              {t("demo.editInputs")}
            </Button>
          </div>
        ) : null}
      </div>

      <p className="rounded-[6px] border border-warm/35 bg-warm-bg/65 px-4 py-2.5 text-xs font-medium text-warm-text">
        {t("demo.notSavedNotice")}
      </p>

      {mutation.isError ? (
        <ErrorState
          title="Simulation failed"
          description={mutation.error.message}
          retryLabel={t("common.retry")}
          onRetry={() => mutation.reset()}
        />
      ) : null}

      {result ? (
        <AssessmentResultView result={result} advanced={advanced} />
      ) : (
        <PSQIWizard
          storageKey="turulab-demo-draft"
          submitLabel={t("psqi.submitSimulation")}
          isSubmitting={mutation.isPending}
          onSubmit={(payload) => mutation.mutate(payload)}
          presets={DEMO_PRESETS}
          onPresetRun={handlePresetRun}
        />
      )}
    </div>
  );
}
