"use client";

import { loginAction } from "@/app/admin/actions";
import {
  Field,
  FormMessage,
  SubmitButton,
  inputClass,
  useFormAction,
} from "@/components/admin/ui";

export function LoginForm() {
  const { state, pending, onSubmit } = useFormAction(loginAction);

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <FormMessage state={state} />
      <Field label="Username">
        <input name="username" autoComplete="username" required className={inputClass} />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      <div className="pt-2">
        <SubmitButton pending={pending} pendingText="Signing in…" className="w-full">
          Sign in
        </SubmitButton>
      </div>
    </form>
  );
}
