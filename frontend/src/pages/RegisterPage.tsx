import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAuth } from "@/context/authContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  Panel,
  PanelContent,
  PanelDescription,
  PanelHeader,
  PanelTitle,
} from "@/components/ui/Panel";
import { FIK_PROGRAMS, getCohortYearOptions } from "@/lib/utils";
import type { Gender, StudyProgram } from "@/types/api";

const registerSchema = z.object({
  full_name: z.string().min(2).max(150),
  nim: z.string().max(32).optional(),
  email: z.string().email(),
  password: z.string().min(8).max(128),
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

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { t } = useTranslation();
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const years = getCohortYearOptions();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      nim: "",
      email: "",
      password: "",
      jenis_kelamin: "Laki-laki",
      angkatan: years[0] ?? "2024",
      program_studi: "S1 Sistem Informasi",
      no_telepon: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await registerAccount({
        ...values,
        nim: values.nim?.trim() || null,
        no_telepon: values.no_telepon?.trim() || null,
        jenis_kelamin: values.jenis_kelamin as Gender,
        program_studi: values.program_studi as StudyProgram,
      });
      toast.success(t("auth.registerSuccess"));
      navigate("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed.";
      form.setError("root", { message });
    }
  });

  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-10 sm:py-14">
      <Panel>
        <PanelHeader>
          <PanelTitle className="text-lg">
            <h1>{t("auth.registerTitle")}</h1>
          </PanelTitle>
          <PanelDescription>{t("auth.registerSubtitle")}</PanelDescription>
        </PanelHeader>
        <PanelContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {form.formState.errors.root ? (
              <div
                role="alert"
                className="rounded-[6px] border border-poor-text/30 bg-poor-bg px-3 py-2 text-xs text-poor-text"
              >
                {form.formState.errors.root.message}
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="reg-name" className="block text-sm font-medium text-ink">
                  {t("auth.fullName")}
                </label>
                <Input
                  id="reg-name"
                  autoComplete="name"
                  placeholder="Your Name"
                  {...form.register("full_name")}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-nim" className="block text-sm font-medium text-ink">
                  {t("auth.nim")}
                </label>
                <Input
                  id="reg-nim"
                  inputMode="numeric"
                  placeholder="2310512000"
                  {...form.register("nim")}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-gender" className="block text-sm font-medium text-ink">
                  {t("auth.gender")}
                </label>
                <Select id="reg-gender" {...form.register("jenis_kelamin")}>
                  <option value="Laki-laki">{t("auth.male")}</option>
                  <option value="Perempuan">{t("auth.female")}</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-program" className="block text-sm font-medium text-ink">
                  {t("auth.studyProgram")}
                </label>
                <Select id="reg-program" {...form.register("program_studi")}>
                  {FIK_PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-cohort" className="block text-sm font-medium text-ink">
                  {t("auth.cohortYear")}
                </label>
                <Select id="reg-cohort" {...form.register("angkatan")}>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="reg-email" className="block text-sm font-medium text-ink">
                  {t("auth.email")}
                </label>
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="email@upnvj.ac.id"
                  {...form.register("email")}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-sm font-medium text-ink">
                  {t("auth.password")}
                </label>
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min. 8 chars"
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p className="text-xs text-poor-text">
                    {form.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-phone" className="block text-sm font-medium text-ink">
                  {t("auth.phone")}
                </label>
                <Input
                  id="reg-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="08xxxxxxxxxx"
                  {...form.register("no_telepon")}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t("common.loading")
                : t("auth.submitRegister")}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            {t("auth.hasAccount")}{" "}
            <Link to="/login" className="font-semibold text-accent hover:underline">
              {t("nav.login")}
            </Link>
          </p>
        </PanelContent>
      </Panel>
    </div>
  );
}
