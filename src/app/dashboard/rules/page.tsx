import { getSessionUser } from "@/lib/auth";
import { getRules } from "@/lib/queries";
import { toggleRule, deleteRule } from "@/lib/actions/rules";
import { timeAgo } from "@/lib/format";
import RuleForm from "@/components/dashboard/RuleForm";

const METRIC_LABELS: Record<string, string> = {
  cpa: "CPA vs target",
  roas: "ROAS",
  ctr: "CTR vs baseline",
  spend: "daily spend",
  frequency: "frequency",
};

const ACTION_LABELS: Record<string, string> = {
  pause: "pause the ad set",
  shift_budget: "shift budget to winners",
  scale_budget: "scale budget +20%",
  rotate_creative: "rotate in fresh creative",
  notify: "notify the team",
};

function describe(rule: ReturnType<typeof getRules>[number]): string {
  const scope = rule.platform
    ? rule.platform === "meta" ? "Meta" : rule.platform === "tiktok" ? "TikTok" : "Snapchat"
    : "All platforms";
  const dir = rule.operator === ">" ? "above" : "below";
  return `${scope} · when ${METRIC_LABELS[rule.metric] ?? rule.metric} is ${dir} ${rule.threshold}× for ${rule.windowDays}d → ${ACTION_LABELS[rule.action] ?? rule.action}`;
}

export default async function RulesPage() {
  const user = (await getSessionUser())!;
  const rules = getRules(user.workspaceId);

  return (
    <div className="flex flex-col gap-6">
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
            className={`flex flex-col gap-3 rounded-2xl border bg-surface p-5 sm:flex-row sm:items-center ${
              rule.enabled ? "border-border" : "border-border/60 opacity-60"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{rule.name}</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    rule.mode === "auto"
                      ? "bg-primary/15 text-primary-light"
                      : "bg-star/10 text-star"
                  }`}
                >
                  {rule.mode === "auto" ? "Auto" : "Suggest"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{describe(rule)}</p>
              {rule.lastTriggeredAt && (
                <p className="mt-1 text-xs text-muted/80">
                  Last triggered {timeAgo(rule.lastTriggeredAt)}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <form action={toggleRule}>
                <input type="hidden" name="id" value={rule.id} />
                <button
                  type="submit"
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-danger/50 hover:text-danger"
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

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-sm font-semibold">New rule</h2>
        <p className="mt-1 mb-5 text-xs text-muted">
          Plain-language conditions, no scripts.
        </p>
        <RuleForm />
      </section>
    </div>
  );
}
