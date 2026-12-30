import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { PSQIWizard } from "@/components/assessment/PSQIWizard";
import type { PSQIInput } from "@/types/api";

export function AssessmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: PSQIInput) => api.createAssessment(payload),
    onSuccess: (record) => {
      try {
        localStorage.removeItem("turulab-assessment-draft");
      } catch {
        void 0;
      }
      void queryClient.invalidateQueries({ queryKey: ["my-assessments"] });
      toast.success(t("results.pageTitle"));
      navigate("/results", { state: { record } });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-hairline pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {t("nav.assessment")}
        </h1>
        <p className="text-sm text-muted">{t("psqi.timeframeNote")}</p>
      </div>

      <PSQIWizard
        storageKey="turulab-assessment-draft"
        submitLabel={t("psqi.submitAssessment")}
        isSubmitting={mutation.isPending}
        onSubmit={(payload) => mutation.mutate(payload)}
      />
    </div>
  );
}
