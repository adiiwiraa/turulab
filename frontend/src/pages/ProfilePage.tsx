import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAuth } from "@/context/authContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { FIK_PROGRAMS, getCohortYearOptions } from "@/lib/utils";
import type { Gender, StudyProgram } from "@/types/api";

const profileSchema = z.object({
  full_name: z.string().min(2).max(150),
  nim: z.string().max(32).optional(),
  jenis_kelamin: z.enum(["Laki-laki", "Perempuan"]),
  angkatan: z.string().regex(/^20[1-3][0-9]$/),
  program_studi: z.enum([
    "S1 Sistem Informasi",
    "S1 Informatika",
    "S1 Sains Data",
    "D3 Sistem Informasi",
  ]),
  no_telepon: z.string().max(30).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const COHORT_YEARS = getCohortYearOptions();

export function ProfilePage() {
  const { t } = useTranslation();
  const { user, refreshProfile } = useAuth();

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name ?? "",
      nim: user?.nim ?? "",
      jenis_kelamin: user?.jenis_kelamin ?? "Laki-laki",
      angkatan: user?.angkatan ?? COHORT_YEARS[0] ?? "2024",
      program_studi: user?.program_studi ?? "S1 Sistem Informasi",
      no_telepon: user?.no_telepon ?? "",
    },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      full_name: user.full_name,
      nim: user.nim ?? "",
      jenis_kelamin: user.jenis_kelamin ?? "Laki-laki",
      angkatan: user.angkatan ?? COHORT_YEARS[0] ?? "2024",
      program_studi: user.program_studi ?? "S1 Sistem Informasi",
      no_telepon: user.no_telepon ?? "",
    });
  }, [user, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await api.updateProfile({
        ...values,
        nim: values.nim?.trim() || null,
        no_telepon: values.no_telepon?.trim() || null,
        jenis_kelamin: values.jenis_kelamin as Gender,
        program_studi: values.program_studi as StudyProgram,
      });
      await refreshProfile();
      toast.success(t("profile.updated"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1 border-b border-hairline pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {t("profile.title")}
        </h1>
        <p className="text-sm text-muted">{t("profile.subtitle")}</p>
      </div>

      <Panel>
        <PanelHeader className="flex-row items-center justify-between space-y-0">
          <PanelTitle>{user?.email}</PanelTitle>
          <Badge variant="neutral">{user?.role}</Badge>
        </PanelHeader>
        <PanelContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-email" className="block text-sm font-medium text-ink">
                {t("auth.email")}
              </label>
              <Input id="prof-email" value={user?.email ?? ""} disabled />
              <p className="text-xs text-muted">{t("profile.emailReadOnly")}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="prof-name" className="block text-sm font-medium text-ink">
                  {t("auth.fullName")}
                </label>
                <Input id="prof-name" {...form.register("full_name")} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-nim" className="block text-sm font-medium text-ink">
                  {t("auth.nim")}
                </label>
                <Input id="prof-nim" inputMode="numeric" {...form.register("nim")} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-gender" className="block text-sm font-medium text-ink">
                  {t("auth.gender")}
                </label>
                <Select id="prof-gender" {...form.register("jenis_kelamin")}>
                  <option value="Laki-laki">{t("auth.male")}</option>
                  <option value="Perempuan">{t("auth.female")}</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-program" className="block text-sm font-medium text-ink">
                  {t("auth.studyProgram")}
                </label>
                <Select id="prof-program" {...form.register("program_studi")}>
                  {FIK_PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-cohort" className="block text-sm font-medium text-ink">
                  {t("auth.cohortYear")}
                </label>
                <Select id="prof-cohort" {...form.register("angkatan")}>
                  {COHORT_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="prof-phone" className="block text-sm font-medium text-ink">
                  {t("auth.phone")}
                </label>
                <Input id="prof-phone" type="tel" {...form.register("no_telepon")} />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? t("common.saving") : t("common.save")}
              </Button>
            </div>
          </form>
        </PanelContent>
      </Panel>
    </div>
  );
}
