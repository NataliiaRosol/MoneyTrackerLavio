import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { DemoLoginButton, useLogin } from "@/features/auth";
import { getErrorMessage } from "@/shared/api";
import {
  Button,
  buttonVariants,
  Field,
  FieldError,
  Form,
  Input,
  PasswordInput,
  Text,
} from "@/shared/ui";
import { useTranslation } from "react-i18next";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "validation.emailRequired")
    .pipe(z.email("validation.emailInvalid")),
  password: z.string().min(1, "validation.passwordRequired"),
  remember: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

const linkClassName = cn(buttonVariants({ variant: "link" }));

function LoginPage() {
  const { t } = useTranslation();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;
  const login = useLogin();

  // після успіху GuestOnly сам перекине на головну (/)
  const onSubmit = async ({ email, password }: LoginValues) => {
    try {
      await login.mutateAsync({ email, password });
    } catch (error) {
      // INVALID_CREDENTIALS, USER_BLOCKED та інші — тексти з errors.*
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2">
        <Text as="h1" size="xl" weight="semibold" className="text-ink">
          {t("auth.login.title")}
        </Text>
        <Text size="sm" className="text-muted">
          {t("auth.login.subtitle")}
        </Text>
      </div>

      <Form form={form} onSubmit={onSubmit} className="mt-5.5 gap-5.5">
        <Field data-invalid={!!errors.email}>
          <Input
            label={t("fields.email")}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field data-invalid={!!errors.password}>
          <PasswordInput
            label={t("fields.password")}
            autoComplete="current-password"
            placeholder={t("auth.login.passwordPlaceholder")}
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <FieldError errors={[errors.password]} />
        </Field>

        <div className="flex items-center justify-end gap-4">
          {/* <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <Field orientation="horizontal" className="w-auto">
                <Checkbox
                  id="remember"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  inputRef={field.ref}
                />
                <FieldLabel htmlFor="remember">{t("auth.login.remember")}</FieldLabel>
              </Field>
            )}
          /> */}

          <Link to="/forgot-password" className={linkClassName}>
            {t("auth.login.forgotPassword")}
          </Link>
        </div>

        <FieldError errors={[errors.root]} />

        <Button type="submit" variant="active" disabled={isSubmitting}>
          {t("auth.login.submit")}
        </Button>
      </Form>

      <div className="mt-3">
        <DemoLoginButton />
      </div>

      <Text size="sm" className="mt-5.5 text-center text-muted">
        {t("auth.login.noAccount")}{" "}
        <Link to="/register" className={linkClassName}>
          {t("auth.login.signUp")}
        </Link>
      </Text>
    </div>
  );
}

export default LoginPage;
