import { getSessionUser } from "@/lib/auth";
import { getRules, type Rule } from "@/lib/queries";
import { toggleRule, deleteRule } from "@/lib/actions/rules";
import { fmtThreshold, timeAgo } from "@/lib/format";
import RuleForm from "@/components/dashboard/RuleForm";
import PlatformIcon from "@/components/PlatformIcon";

const METRIC_LABELS: Record<string, string> = {
  cpa: "CPA vs target",
  roas: "ROAS",
  ctr: "CTR vs baseline",
  spend: "daily spend",
  frequency: "frequency",
};

const METRIC_ICONS: Record<string, string> = {
  cpa: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  roas: "M4 17l5-6 4 3 6-8m-4.5 0H19v4.5",
  ctr: "m9 9 10.5 4-4.5 1.5L13.5 19 9 9Zm-5-5 2 2m3-4v3M4 9h3",
  spend: "M12 4v16m4.2-13.2c-.8-1-2.3-1.6-4.2-1.6-2.5 0-4.4 1.1-4.4 2.8 0 3.9 8.8 2 8.8 6.1 0 1.8-1.9 2.9-4.4 2.9-2 0-3.6-.7-4.4-1.7",
  frequency: "M17 3v6h-6m-5 12v-6h6M19.5 9A8 8 0 0 0 6 6.5M4.5 15A8 8 0 0 0 18 17.5",
};

const ACTION_LABELS: Record<string, string> = {
  pause: "pause the ad set",
  shift_budget: "shift budget to winners",
  scale_budget: "scale budget +20%",
  rotate_creative: "rotate in fresh creative",
  notify: "notify the team",
};

const PLATFORM_LABEL: Record<string, { label: string; color: string }> = {
  meta: { label: "Meta", color: "text-meta" },
  tiktok: { label: "TikTok", color: "text-tiktok" },
  snapchat: { label: "Snapchat", color: "text-snapchat" },
};

function describe(rule: Rule): string {
  const dir = rule.operator === ">" ? "above" : "below";
  return `When ${METRIC_LABELS[rule.metric] ?? rule.metric} is ${dir} ${fmtThreshold(rule.metric, rule.threshold)} for ${rule.windowDays}d → ${ACTION_LABELS[rule.action] ?? rule.action}`;
}

export default async function RulesPage() {
  const user = (await getSessionUser())!;
  const rules = await getRules(user.workspaceId);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Automation rules</h1>
        <p className="mt-1 text-sm text-muted">
          Rules are evaluated every sync cycle against fresh metrics. In demo
          mode they run against simulated data.
        </p>
      </div>

      <section className="flex flex-col gap-3" aria-label="Your rules">
        {rules.map((rule) => (
          <article
            key={rule.id}
            className={`flex flex-col gap-3 rounded-2xl border bg-surface p-4 sm:flex-row sm:items-center sm:p-5 ${
              rule.enabled ? "border-border" : "border-border/60 opacity-60"
            }`}
          >
            <span
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 text-primary-light ring-1 ring-primary/20 sm:flex"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path
                  d={METRIC_ICONS[rule.metric] ?? METRIC_ICONS.cpa}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="leading-snug font-semibold lg:leading-6">{rule.name}</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    rule.mode === "auto"
                      ? "bg-primary/15 text-primary-light"
                      : "bg-star/10 text-star"
                  }`}
                >
                  {rule.mode === "auto" ? "Auto" : "Suggest"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted">
                  {rule.platform ? (
                    <>
                      <PlatformIcon
                        platform={rule.platform as "meta" | "tiktok" | "snapchat"}
                        className={`h-3 w-3 ${PLATFORM_LABEL[rule.platform]?.color ?? ""}`}
                      />
                      {PLATFORM_LABEL[rule.platform]?.label ?? rule.platform}
                    </>
                  ) : (
                    "All platforms"
                  )}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted sm:mt-1 sm:leading-normal lg:leading-5">{describe(rule)}</p>
              {rule.lastTriggeredAt && (
                <p className="mt-1 text-xs text-muted/80">
                  Last triggered {timeAgo(rule.lastTriggeredAt)}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2 border-t border-border/60 pt-3 sm:border-0 sm:pt-0">
              <form action={toggleRule} className="flex-1 sm:flex-none">
                <input type="hidden" name="id" value={rule.id} />
                <button
                  type="submit"
                  className={`h-11 w-full rounded-lg px-3.5 text-sm font-semibold transition-colors sm:h-auto sm:w-auto sm:py-1.5 sm:text-xs ${
                    rule.enabled
                      ? "bg-accent/10 text-accent hover:bg-accent/20"
                      : "border border-border text-muted hover:text-foreground"
                  }`}
                >
                  {rule.enabled ? "Enabled" : "Enable"}
                </button>
              </form>
              <form action={deleteRule}>
                <input type="hidden" name="id" value={rule.id} />
                <button
                  type="submit"
                  aria-label={`Delete rule: ${rule.name}`}
                  className="h-11 rounded-lg border border-border px-5 text-sm font-medium text-muted transition-colors hover:border-danger/50 hover:text-danger sm:h-auto sm:px-3 sm:py-1.5 sm:text-xs"
                >
                  Delete
                </button>
              </form>
            </div>
          </article>
        ))}
        {rules.length === 0 && (
          <p className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
            No rules yet — create your first one below.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <h2 className="text-sm font-semibold">New rule</h2>
        <p className="mt-1 mb-5 text-xs text-muted">
          Plain-language conditions, no scripts.
        </p>
        <RuleForm />
      </section>
    </div>
  );
}
