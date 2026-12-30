import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAuth } from "@/context/authContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Panel,
  PanelContent,
  PanelDescription,
  PanelHeader,
  PanelTitle,
} from "@/components/ui/Panel";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const user = await login(values);
      toast.success(t("auth.loginSuccess"));
      navigate(user.role === "admin" ? "/admin/dashboard" : "/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign in failed.";
      form.setError("root", { message });
    }
  });

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:py-20">
      <Panel>
        <PanelHeader>
          <PanelTitle className="text-lg">
            <h1>{t("auth.loginTitle")}</h1>
          </PanelTitle>
          <PanelDescription>{t("auth.loginSubtitle")}</PanelDescription>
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

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-medium text-ink">
                {t("auth.email")}
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="email@upnvj.ac.id"
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p className="text-xs text-poor-text">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-sm font-medium text-ink">
                {t("auth.password")}
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p className="text-xs text-poor-text">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t("common.loading")
                : t("auth.submitLogin")}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            {t("auth.noAccount")}{" "}
            <Link to="/register" className="font-semibold text-accent hover:underline">
              {t("nav.register")}
            </Link>
          </p>
        </PanelContent>
      </Panel>
    </div>
  );
}
