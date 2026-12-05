import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FormField } from '@/components/common/FormField';
import { PasswordInput } from '@/components/common/PasswordInput';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { APP_ROUTES } from '@/constants/routes';
import { loginSchema } from '@/schemas/auth.schema';
import { useAuthStore } from '@/stores/auth.store';
import { parseApiError } from '@/utils/error-handler';

function extractErrorMessage(errors: unknown[]): string | undefined {
  const first = errors[0];
  if (!first) return undefined;
  if (typeof first === 'string') return first;
  if (typeof first === 'object' && 'message' in first) {
    return String((first as { message: unknown }).message);
  }
  return undefined;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldServerErrors, setFieldServerErrors] = useState<
    Record<string, string>
  >({});

  const fromPath =
    (location.state as { from?: string } | null)?.from ?? APP_ROUTES.PRODUCTS;

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      setFieldServerErrors({});
      try {
        await login({
          email: value.email.trim().toLowerCase(),
          password: value.password,
        });
        toast.success('Welcome back!');
        navigate(fromPath, { replace: true });
      } catch (error) {
        const parsed = parseApiError(error);
        setServerError(parsed.message);
        setFieldServerErrors(parsed.fieldErrors);
        toast.error(parsed.message);
      }
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Sign in to your account</CardTitle>
        <CardDescription>
          Enter your email and password to access your cart and orders.
        </CardDescription>
      </CardHeader>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        noValidate
      >
        <CardContent className="space-y-4">
          {serverError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {serverError}
            </div>
          ) : null}

          <form.Field name="email">
            {(field) => {
              const error =
                (field.state.meta.isTouched || form.state.submissionAttempts > 0
                  ? extractErrorMessage(field.state.meta.errors)
                  : undefined) ?? fieldServerErrors.email;

              return (
                <FormField id="login-email" label="Email" error={error}>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={field.state.value}
                    aria-invalid={Boolean(error)}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      setFieldServerErrors((prev) => ({ ...prev, email: '' }));
                      field.handleChange(event.target.value);
                    }}
                  />
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="password">
            {(field) => {
              const error =
                (field.state.meta.isTouched || form.state.submissionAttempts > 0
                  ? extractErrorMessage(field.state.meta.errors)
                  : undefined) ?? fieldServerErrors.password;

              return (
                <FormField id="login-password" label="Password" error={error}>
                  <PasswordInput
                    id="login-password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={field.state.value}
                    aria-invalid={Boolean(error)}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      setFieldServerErrors((prev) => ({
                        ...prev,
                        password: '',
                      }));
                      field.handleChange(event.target.value);
                    }}
                  />
                </FormField>
              );
            }}
          </form.Field>
        </CardContent>

        <CardFooter className="mt-6 flex flex-col gap-3">
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            )}
          </form.Subscribe>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link
              to={APP_ROUTES.REGISTER}
              className="font-medium text-primary hover:underline"
            >
              Create one
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
