"use client";

import { useActionState } from "react";
import type { AuthState } from "@/lib/actions/auth";

type Field = {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
};

type Props = {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  fields: Field[];
  submitLabel: string;
  pendingLabel: string;
};

export default function AuthForm({ action, fields, submitLabel, pendingLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {fields.map((field) => (
        <div key={field.id} className="flex flex-col gap-1.5 text-left">
          <label htmlFor={field.id} className="text-sm font-medium">
            {field.label}
          </label>
          {/* 16px on phones: iOS Safari zooms the whole page when a focused input is smaller */}
          <input
            id={field.id}
            name={field.id}
            type={field.type}
            placeholder={field.placeholder}
            defaultValue={field.type === "password" ? undefined : state?.values?.[field.id]}
            autoComplete={field.autoComplete}
            required={field.required !== false}
            minLength={field.minLength}
            {...(field.type === "email"
              ? { inputMode: "email" as const, autoCapitalize: "none", autoCorrect: "off", spellCheck: false }
              : {})}
            {...(field.type === "password" ? { autoCapitalize: "none", autoCorrect: "off" } : {})}
            className="min-w-0 rounded-xl border border-border bg-background px-4 py-3 text-base transition-colors placeholder:text-muted/70 focus:border-primary-light sm:text-sm"
          />
        </div>
      ))}

      {state?.error && (
        <p
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm text-danger"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:py-3 sm:text-sm"
      >
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
