"use client";

import { useActionState } from "react";
import { createRule, type RuleFormState } from "@/lib/actions/rules";

const selectClass =
  "rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm transition-colors focus:border-primary-light";

export default function RuleForm() {
  const [state, formAction, pending] = useActionState<RuleFormState, FormData>(createRule, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="rule-name" className="text-sm font-medium">Rule name</label>
        <input
          id="rule-name"
          name="name"
          type="text"
          required
          placeholder="e.g. Pause ad sets 25% over target CPA"
          className={selectClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rule-platform" className="text-sm font-medium">Platform</label>
          <select id="rule-platform" name="platform" className={selectClass} defaultValue="all">
            <option value="all">All platforms</option>
            <option value="meta">Meta</option>
            <option value="tiktok">TikTok</option>
            <option value="snapchat">Snapchat</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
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
            step="0.05"
            min="0.05"
            required
            placeholder="1.25"
            className={selectClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rule-window" className="text-sm font-medium">Over (days)</label>
          <input
            id="rule-window"
            name="window"
            type="number"
            min="1"
            max="30"
            defaultValue="3"
            className={selectClass}
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="rule-action" className="text-sm font-medium">Then</label>
          <select id="rule-action" name="action" className={selectClass} defaultValue="pause">
            <option value="pause">Pause the ad set</option>
            <option value="shift_budget">Shift budget to winners</option>
            <option value="scale_budget">Scale budget +20%</option>
            <option value="rotate_creative">Rotate in fresh creative</option>
            <option value="notify">Notify me only</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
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

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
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
