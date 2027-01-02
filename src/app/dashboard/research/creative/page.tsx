import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { loadResearch } from "@/lib/research";
import {
  CHECKLISTS,
  CREATIVE_TABS,
  FUNNEL_STAGES,
  PLATFORM_GUIDES,
  UGC_SCRIPTS,
  type CreativeTab,
} from "@/lib/research-content";
import { RESPONSES, alertViews, creativeIdeas } from "@/lib/research-model";
import PlatformIcon from "@/components/PlatformIcon";
import { Card, EmptyState, ICON, Icon, PageHeader, SeverityChip } from "@/components/research/ui";

export const metadata: Metadata = { title: "Creative hub | AdOrbit" };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const BASE = "/dashboard/research/creative";

const CHECKLIST_ICON = { video: ICON.play, image: ICON.image, copy: ICON.pen } as const;

function PlatformMark({ platform }: { platform: "meta" | "tiktok" | "google" }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-primary-light ring-1 ring-border">
      {platform === "google" ? (
        <Icon path={ICON.search} className="h-5 w-5" />
      ) : (
        <PlatformIcon platform={platform} className="h-5 w-5" />
      )}
    </span>
  );
}

function Playbook() {
  return (
    <>
      <Card
        title="Platform selection guide"
        subtitle="Starting points for choosing where to run a campaign. Adjust them to your own results."
      >
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {PLATFORM_GUIDES.map((guide) => (
            <li key={guide.key} className="min-w-0 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-3">
                <PlatformMark platform={guide.key} />
                <h3 className="text-sm font-semibold">{guide.name}</h3>
              </div>
              <dl className="mt-4 flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Best for</dt>
                  <dd className="mt-0.5">{guide.bestFor}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Age range</dt>
                  <dd className="mt-0.5">{guide.ageRange}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Budget</dt>
                  <dd className="mt-0.5">{guide.budget}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Campaign structure template" subtitle="A three-stage funnel for e-commerce campaigns.">
        <ol className="flex flex-col gap-3">
          {FUNNEL_STAGES.map((stage, i) => (
            <li key={stage.key} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex shrink-0 items-center gap-3 sm:w-56">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-sm font-bold text-primary-light tabular-nums ring-1 ring-primary/30">
                  {i + 1}
                </span>
                <h3 className="min-w-0 text-sm font-semibold">
                  {stage.name}
                  <span className="ml-1.5 text-xs font-medium text-muted">{stage.short}</span>
                </h3>
              </div>
              <dl className="grid min-w-0 flex-1 grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Goal</dt>
                  <dd className="mt-0.5">{stage.goal}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Content</dt>
                  <dd className="mt-0.5">{stage.content}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Metrics</dt>
                  <dd className="mt-0.5">{stage.metrics}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

function Practices() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
      {CHECKLISTS.map((list) => (
        <li key={list.key} className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-primary-light ring-1 ring-border">
              <Icon path={CHECKLIST_ICON[list.key]} />
            </span>
            <h2 className="text-sm font-semibold">{list.title}</h2>
          </div>
          <ul className="mt-4 flex flex-col gap-2.5">
            {list.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <Icon path={ICON.check} className="mt-0.5 h-4 w-4 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function UgcPatterns() {
  return (
    <Card
      title="UGC script templates"
      subtitle="Opening lines and structures for customer-style videos. Replace the example with your own product."
    >
      <ul className="flex flex-col gap-3">
        {UGC_SCRIPTS.map((script) => (
          <li key={script.hook} className="min-w-0 rounded-xl border border-border bg-background p-4">
            <h3 className="text-sm font-semibold">&ldquo;{script.hook}&rdquo;</h3>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-xs">
              <span className="mr-1 font-medium tracking-wide text-muted uppercase">Formula</span>
              {script.formula.map((step, i) => (
                <span key={step} className="inline-flex items-center gap-1.5">
                  {i > 0 && (
                    <span className="text-muted" aria-hidden="true">
                      →
                    </span>
                  )}
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 font-semibold text-primary-light">{step}</span>
                </span>
              ))}
            </p>
            <p className="mt-3 border-l-2 border-border pl-3 text-sm leading-relaxed text-muted italic">
              {script.example}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

async function Ideas({ workspaceId }: { workspaceId: string }) {
  const data = await loadResearch(workspaceId);
  const ideas = creativeIdeas(alertViews(data));

  return (
    <Card
      title="Recommendations for your products"
      subtitle="One creative idea per price alert, matched by simple rules to the response you logged — or to the suggested response while the alert is open."
    >
      {ideas.length === 0 ? (
        <EmptyState title="No recommendations right now">
          Ideas appear when a tracked product has a price alert.{" "}
          <Link href="/dashboard/research/prices" className="font-semibold text-primary-light hover:underline">
            Open price intelligence
          </Link>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {ideas.map((idea) => (
            <li key={idea.alertId} className="min-w-0 rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium tracking-wide text-muted uppercase">{idea.productName}</span>
                <SeverityChip severity={idea.severity} />
              </div>
              <h3 className="mt-2 text-sm font-semibold break-words">{idea.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{idea.how}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                <span className="rounded-full bg-surface-raised px-2 py-0.5 font-semibold">
                  {idea.basis === "chosen" ? "Your response" : "Suggested response"}: {RESPONSES[idea.response].label}
                </span>
                <span>{idea.why}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function CreativeHubPage({ searchParams }: Props) {
  const user = (await getSessionUser())!;
  const params = await searchParams;
  const tab: CreativeTab = CREATIVE_TABS.some((t) => t.key === params.tab) ? (params.tab as CreativeTab) : "playbook";

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <PageHeader title="Creative hub" subtitle="Playbooks and best practices for campaigns that answer the market." />

      <nav aria-label="Creative hub sections">
        <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface p-1 sm:grid-cols-4">
          {CREATIVE_TABS.map((item) => {
            const current = item.key === tab;
            return (
              <li key={item.key} className="min-w-0">
                <Link
                  href={item.key === "playbook" ? BASE : `${BASE}?tab=${item.key}`}
                  scroll={false}
                  aria-current={current ? "page" : undefined}
                  className={`flex h-11 items-center justify-center rounded-xl px-2 text-center text-sm leading-tight font-semibold transition-colors sm:h-10 sm:pointer-coarse:h-11 ${
                    current
                      ? "bg-primary/20 text-foreground ring-1 ring-primary/40"
                      : "text-muted hover:bg-surface-raised hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {tab === "playbook" && <Playbook />}
      {tab === "practices" && <Practices />}
      {tab === "ugc" && <UgcPatterns />}
      {tab === "ideas" && <Ideas workspaceId={user.workspaceId} />}
    </div>
  );
}
