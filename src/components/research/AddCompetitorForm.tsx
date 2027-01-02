"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addCompetitor, type CompetitorFormState } from "@/lib/actions/research";
import { CATEGORIES } from "@/lib/research-model";
import { ICON, Icon, inputClass, primaryButton, quietButton } from "./ui";

const selectClass = `${inputClass} select-chevron`;
const errorClass = "mt-1.5 text-sm text-danger";

/**
 * "Add competitor" button that opens the form in place. The open form is its
 * own component, so cancelling and reopening always starts from a clean form.
 */
export default function AddCompetitorForm({ atLimit, limit }: { atLimit: boolean; limit: number }) {
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState<string | null>(null);

  if (open) {
    return (
      <OpenForm
        onCancel={() => setOpen(false)}
        onAdded={(name) => {
          setAdded(name);
          setOpen(false);
        }}
      />
    );
  }

  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
      <button
        type="button"
        onClick={() => {
          setAdded(null);
          setOpen(true);
        }}
        disabled={atLimit}
        className={primaryButton}
      >
        <Icon path={ICON.plus} />
        Add competitor
      </button>
      {atLimit && (
        <p className="text-xs text-muted">
          You&apos;re tracking the maximum of {limit}. Remove one to add another.
        </p>
      )}
      {added && (
        <p role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
          <Icon path={ICON.check} className="h-3.5 w-3.5" />
          {added} added
        </p>
      )}
    </div>
  );
}

function OpenForm({ onCancel, onAdded }: { onCancel: () => void; onAdded: (name: string) => void }) {
  const [state, formAction, pending] = useActionState(
    async (prev: CompetitorFormState, formData: FormData) => {
      const next = await addCompetitor(prev, formData);
      if (next?.added) onAdded(next.added);
      return next;
    },
    null
  );
  const formRef = useRef<HTMLFormElement>(null);
  const fields = state?.fields;
  const values = state?.values;

  // After a failed submit, put the cursor in the first field that needs fixing.
  useEffect(() => {
    if (!fields || !formRef.current) return;
    const first = (["name", "website", "category"] as const).find((key) => fields[key]);
    if (first) formRef.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [fields]);

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="w-full rounded-2xl border border-primary/30 bg-surface p-4 sm:p-6"
    >
      <h2 className="text-sm font-semibold">Add a competitor</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        It joins your list straight away. Prices for it aren&apos;t collected yet, so it will show
        &ldquo;No price data yet&rdquo;.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0">
          <label htmlFor="competitor-name" className="mb-1.5 block text-sm font-medium">
            Competitor name
          </label>
          <input
            id="competitor-name"
            name="name"
            type="text"
            autoComplete="off"
            maxLength={60}
            defaultValue={values?.name ?? ""}
            aria-invalid={fields?.name ? true : undefined}
            aria-describedby={fields?.name ? "competitor-name-error" : undefined}
            className={inputClass}
          />
          {fields?.name && (
            <p id="competitor-name-error" role="alert" className={errorClass}>
              {fields.name}
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label htmlFor="competitor-website" className="mb-1.5 block text-sm font-medium">
            Website
          </label>
          <input
            id="competitor-website"
            name="website"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="shop.example.com"
            maxLength={200}
            defaultValue={values?.website ?? ""}
            aria-invalid={fields?.website ? true : undefined}
            aria-describedby={fields?.website ? "competitor-website-error" : undefined}
            className={inputClass}
          />
          {fields?.website && (
            <p id="competitor-website-error" role="alert" className={errorClass}>
              {fields.website}
            </p>
          )}
        </div>

        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <label htmlFor="competitor-category" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            // React resets the form after each submit; a select only returns to the value it was
            // created with, so it is recreated whenever the returned category changes.
            key={values?.category ?? "initial"}
            id="competitor-category"
            name="category"
            defaultValue={values?.category || CATEGORIES[0]}
            aria-invalid={fields?.category ? true : undefined}
            aria-describedby={fields?.category ? "competitor-category-error" : undefined}
            className={selectClass}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {fields?.category && (
            <p id="competitor-category-error" role="alert" className={errorClass}>
              {fields.category}
            </p>
          )}
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={pending} className={quietButton}>
          Cancel
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Adding…" : "Add competitor"}
        </button>
      </div>
    </form>
  );
}
