import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { DemoLoginButton, useRegister } from "@/features/auth";
import { getApiErrorCode, getErrorMessage } from "@/shared/api";
import {
  Button,
  buttonVariants,
  Field,
  FieldDescription,
  FieldError,
  Form,
  Input,
  PasswordInput,
  Text,
} from "@/shared/ui";
import { useTranslation } from "react-i18next";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "validation.nameRequired"),
    email: z
      .string()
      .trim()
      .min(1, "validation.emailRequired")
      .pipe(z.email("validation.emailInvalid")),
    password: z
      .string()
      .min(8, "validation.passwordMin")
      .regex(/\p{L}/u, "validation.passwordLetter")
      .regex(/\d/, "validation.passwordDigit"),
    confirmPassword: z.string().min(1, "validation.confirmPasswordRequired"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "validation.passwordsMismatch",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

const linkClassName = cn(buttonVariants({ variant: "link" }));

function RegisterPage() {
  const { t } = useTranslation();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;
  const registration = useRegister();

  // бекенд одразу створює сесію: GuestOnly перекине на головну (/),
  // а звідти RequireAuth — на «Перевірте пошту», бо email ще не підтверджено
  const onSubmit = async ({ name, email, password }: RegisterValues) => {
    try {
      await registration.mutateAsync({ name, email, password });
    } catch (error) {
      if (getApiErrorCode(error) === "EMAIL_TAKEN") {
        form.setError("email", { message: getErrorMessage(error) });
        return;
      }
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2">
        <Text as="h1" size="xl" weight="semibold" className="text-ink">
          {t("auth.register.title")}
        </Text>
        <Text size="sm" className="text-muted">
          {t("auth.register.subtitle")}
        </Text>
      </div>

      <Form form={form} onSubmit={onSubmit} className="mt-5.5 gap-5.5">
        <Field data-invalid={!!errors.name}>
          <Input
            label={t("fields.name")}
            autoComplete="name"
            placeholder={t("fields.namePlaceholder")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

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
            autoComplete="new-password"
            placeholder={t("auth.register.passwordPlaceholder")}
            aria-invalid={!!errors.password}
            aria-describedby="password-hint"
            {...register("password")}
          />
          <FieldError errors={[errors.password]} />
        </Field>

        <Field data-invalid={!!errors.confirmPassword}>
          <PasswordInput
            label={t("auth.register.confirmPassword")}
            autoComplete="new-password"
            placeholder={t("auth.register.confirmPasswordPlaceholder")}
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
          <FieldError errors={[errors.confirmPassword]} />
          <FieldDescription id="password-hint">
            {t("fields.passwordHint")}
          </FieldDescription>
        </Field>

        <FieldError errors={[errors.root]} />

        <Button type="submit" variant="active" disabled={isSubmitting}>
          {t("auth.register.submit")}
        </Button>
      </Form>

      <div className="mt-3">
        <DemoLoginButton />
      </div>

      <Text size="sm" className="mt-5.5 text-center text-muted">
        {t("auth.register.haveAccount")}{" "}
        <Link to="/login" className={linkClassName}>
          {t("auth.register.logIn")}
        </Link>
      </Text>
    </div>
  );
}

export default RegisterPage;
