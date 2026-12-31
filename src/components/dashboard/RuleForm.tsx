"use client";

import { useActionState } from "react";
import { createRule, type RuleFormState } from "@/lib/actions/rules";

// 16px text on phones: iOS Safari zooms the page when a focused field is smaller.
const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-background px-3.5 py-3 text-base transition-colors focus:border-primary-light sm:py-2.5 sm:text-sm";
const selectClass = `${inputClass} select-chevron`;

export default function RuleForm() {
  const [state, formAction, pending] = useActionState<RuleFormState, FormData>(createRule, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="rule-name" className="text-sm font-medium">Rule name</label>
        {/*
          The original example is too long for a phone-width field, and a placeholder can't change with the
          screen size. Below lg the real placeholder is made invisible and a shorter example is drawn in its
          place while the field is empty; from lg up the original placeholder shows untouched.
        */}
        <div className="relative">
          <input
            id="rule-name"
            name="name"
            type="text"
            required
            placeholder="e.g. Pause ad sets 25% over target CPA"
            className={`${inputClass} peer block max-lg:placeholder:text-transparent`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[15px] hidden max-w-[calc(100%-30px)] items-center overflow-hidden text-base whitespace-nowrap text-foreground/50 peer-placeholder-shown:flex sm:text-sm lg:hidden!"
          >
            e.g. Pause high-CPA ad sets
          </span>
        </div>
      </div>

      {/* Phones: one field per row so no option text is cut off; only the short "is / value" pair shares a row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
          <label htmlFor="rule-platform" className="text-sm font-medium">Platform</label>
          <select id="rule-platform" name="platform" className={selectClass} defaultValue="all">
            <option value="all">All platforms</option>
            <option value="meta">Meta</option>
            <option value="tiktok">TikTok</option>
            <option value="snapchat">Snapchat</option>
          </select>
        </div>
        <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
          <label htmlFor="rule-metric" className="text-sm font-medium">When</label>
          <select id="rule-metric" name="metric" className={selectClass} defaultValue="cpa">
            <option value="cpa">CPA vs target (×)</option>
            <option value="roas">ROAS (×)</option>
            <option value="ctr">CTR vs baseline (×)</option>
            <option value="spend">Daily spend ($)</option>
            <option value="frequency">Frequency</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rule-operator" className="text-sm font-medium">Is</label>
          <select id="rule-operator" name="operator" className={selectClass} defaultValue=">">
            <option value=">">above</option>
            <option value="<">below</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rule-threshold" className="text-sm font-medium">Value</label>
          <input
            id="rule-threshold"
            name="threshold"
            type="number"
            inputMode="decimal"
            step="0.05"
            min="0.05"
            required
            placeholder="1.25"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
          <label htmlFor="rule-window" className="text-sm font-medium">Over (days)</label>
          <input
            id="rule-window"
            name="window"
            type="number"
            inputMode="numeric"
            min="1"
            max="30"
            defaultValue="3"
            className={inputClass}
          />
        </div>
        <div className="col-span-2 flex flex-col gap-1.5">
          <label htmlFor="rule-action" className="text-sm font-medium">Then</label>
          <select id="rule-action" name="action" className={selectClass} defaultValue="pause">
            <option value="pause">Pause the ad set</option>
            <option value="shift_budget">Shift budget to winners</option>
            <option value="scale_budget">Scale budget +20%</option>
            <option value="rotate_creative">Rotate in fresh creative</option>
            <option value="notify">Notify me only</option>
          </select>
        </div>
        <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
          <label htmlFor="rule-mode" className="text-sm font-medium">Mode</label>
          <select id="rule-mode" name="mode" className={selectClass} defaultValue="suggest">
            <option value="suggest">Suggest first</option>
            <option value="auto">Fully automatic</option>
          </select>
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-3 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:py-2.5 sm:text-sm"
        >
          {pending ? "Creating rule…" : "Create rule"}
        </button>
        <p className="text-xs text-muted">
          “Suggest first” queues actions for one-click approval instead of executing them.
        </p>
      </div>
    </form>
  );
}
