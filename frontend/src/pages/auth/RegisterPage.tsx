import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Link, useNavigate } from 'react-router-dom';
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
import { registerSchema } from '@/schemas/auth.schema';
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

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldServerErrors, setFieldServerErrors] = useState<
    Record<string, string>
  >({});

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      setFieldServerErrors({});
      try {
        await register({
          name: value.name.trim(),
          email: value.email.trim().toLowerCase(),
          password: value.password,
        });
        toast.success('Account created! Please sign in.');
        navigate(APP_ROUTES.LOGIN, { replace: true });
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
        <CardTitle className="text-2xl">Create an account</CardTitle>
        <CardDescription>
          Sign up to start adding items to your cart and placing orders.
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

          <form.Field name="name">
            {(field) => {
              const error =
                (field.state.meta.isTouched || form.state.submissionAttempts > 0
                  ? extractErrorMessage(field.state.meta.errors)
                  : undefined) ?? fieldServerErrors.name;

              return (
                <FormField id="register-name" label="Full Name" error={error}>
                  <Input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    value={field.state.value}
                    aria-invalid={Boolean(error)}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      setFieldServerErrors((prev) => ({ ...prev, name: '' }));
                      field.handleChange(event.target.value);
                    }}
                  />
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="email">
            {(field) => {
              const error =
                (field.state.meta.isTouched || form.state.submissionAttempts > 0
                  ? extractErrorMessage(field.state.meta.errors)
                  : undefined) ?? fieldServerErrors.email;

              return (
                <FormField id="register-email" label="Email" error={error}>
                  <Input
                    id="register-email"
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
                <FormField
                  id="register-password"
                  label="Password"
                  error={error}
                >
                  <PasswordInput
                    id="register-password"
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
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

          <form.Field name="confirmPassword">
            {(field) => {
              const error =
                field.state.meta.isTouched || form.state.submissionAttempts > 0
                  ? extractErrorMessage(field.state.meta.errors)
                  : undefined;

              return (
                <FormField
                  id="register-confirm-password"
                  label="Confirm Password"
                  error={error}
                >
                  <PasswordInput
                    id="register-confirm-password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={field.state.value}
                    aria-invalid={Boolean(error)}
                    onBlur={field.handleBlur}
                    onChange={(event) =>
                      field.handleChange(event.target.value)
                    }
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
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </Button>
            )}
          </form.Subscribe>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              to={APP_ROUTES.LOGIN}
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
