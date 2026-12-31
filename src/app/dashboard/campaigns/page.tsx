import { getSessionUser } from "@/lib/auth";
import { getCampaigns } from "@/lib/queries";
import { fmtInt, fmtMoney } from "@/lib/format";
import PlatformIcon from "@/components/PlatformIcon";

const PLATFORM_ICON_CLASS: Record<string, string> = {
  meta: "text-meta",
  tiktok: "text-tiktok",
  snapchat: "text-snapchat",
};

const PLATFORM_CHIP_CLASS: Record<string, string> = {
  meta: "bg-meta/15",
  tiktok: "bg-tiktok/15",
  snapchat: "bg-snapchat/10",
};

const PLATFORM_NAME: Record<string, string> = {
  meta: "Meta",
  tiktok: "TikTok",
  snapchat: "Snapchat",
};

function StatusChip({ status }: { status: string }) {
  const active = status === "active";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        active ? "bg-accent/10 text-accent" : "bg-surface-raised text-muted"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-accent" : "bg-muted"}`} aria-hidden="true" />
      {active ? "Active" : "Paused"}
    </span>
  );
}

function RoasChip({ roas }: { roas: number | null }) {
  if (roas === null) return <span className="text-muted">—</span>;
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
        roas >= 2.5
          ? "bg-accent/10 text-accent"
          : roas >= 1
            ? "bg-surface-raised text-foreground/90"
            : "bg-danger/10 text-danger"
      }`}
    >
      {roas.toFixed(1)}×
    </span>
  );
}

function cpaTone(cpa: number | null, targetCpa: number) {
  if (cpa === null) return "text-muted";
  return cpa > targetCpa ? "text-danger" : "text-accent";
}

export default async function CampaignsPage() {
  const user = (await getSessionUser())!;
  const campaigns = await getCampaigns(user.workspaceId);

  const active = campaigns.filter((c) => c.status === "active").length;
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalConv = campaigns.reduce((sum, c) => sum + c.conversions, 0);
  const overTarget = campaigns.filter((c) => c.cpa !== null && c.cpa > c.targetCpa).length;

  const summary = [
    { label: "Active campaigns", short: "Active", value: `${active} / ${campaigns.length}` },
    { label: "Spend · 30d", short: "Spend · 30d", value: fmtMoney(totalSpend) },
    { label: "Conversions · 30d", short: "Conv. · 30d", value: fmtInt(totalConv) },
    {
      label: "Over CPA target",
      short: "Over CPA target",
      value: String(overTarget),
      tone: overTarget > 0 ? "text-danger" : "text-accent",
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
        <p className="mt-1 text-sm text-muted">
          All platforms, last 30 days. CPA is colored against each campaign&apos;s target.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="min-w-0 rounded-xl border border-border bg-surface px-4 py-3.5">
            <p className="truncate text-[11px] font-medium tracking-wide text-muted uppercase">
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${item.tone ?? ""}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Phones and small tablets: one card per campaign, since seven columns can't fit and sideways-scrolling tables hide the numbers that matter */}
      <ul className="flex flex-col gap-3 lg:hidden" aria-label="Campaigns">
        {campaigns.map((campaign) => (
          <li key={campaign.id} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${PLATFORM_CHIP_CLASS[campaign.platform]}`}
              >
                <PlatformIcon
                  platform={campaign.platform}
                  className={`h-4.5 w-4.5 ${PLATFORM_ICON_CLASS[campaign.platform]}`}
                />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm leading-snug font-semibold">{campaign.name}</h2>
                <p className="mt-0.5 text-xs text-muted tabular-nums">
                  {PLATFORM_NAME[campaign.platform] ?? campaign.platform} · {fmtMoney(campaign.dailyBudget)}/day
                </p>
              </div>
              <StatusChip status={campaign.status} />
            </div>
            <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border/60 pt-3.5 min-[360px]:grid-cols-4">
              <div className="min-w-0">
                <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Spend</dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums">{fmtMoney(campaign.spend)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Conv.</dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums">{fmtInt(campaign.conversions)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">CPA</dt>
                <dd className={`mt-1 text-sm font-semibold tabular-nums ${cpaTone(campaign.cpa, campaign.targetCpa)}`}>
                  {campaign.cpa !== null ? fmtMoney(campaign.cpa, 2) : "—"}
                  <span className="block text-[11px] font-normal text-muted">
                    target {fmtMoney(campaign.targetCpa)}
                  </span>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">ROAS</dt>
                <dd className="mt-1 text-sm">
                  <RoasChip roas={campaign.roas} />
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface lg:block">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs tracking-wide text-muted uppercase">
              <th scope="col" className="px-5 py-3.5 font-medium">Campaign</th>
              <th scope="col" className="px-4 py-3.5 font-medium">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right font-medium">Budget/day</th>
              <th scope="col" className="px-4 py-3.5 text-right font-medium">Spend 30d</th>
              <th scope="col" className="px-4 py-3.5 text-right font-medium">Conv.</th>
              <th scope="col" className="px-4 py-3.5 text-right font-medium">CPA</th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">ROAS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {campaigns.map((campaign) => (
              <tr key={campaign.id} className="transition-colors hover:bg-surface-raised/50">
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-2.5 font-medium">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${PLATFORM_CHIP_CLASS[campaign.platform]}`}
                    >
                      <PlatformIcon
                        platform={campaign.platform}
                        className={`h-4 w-4 ${PLATFORM_ICON_CLASS[campaign.platform]}`}
                      />
                    </span>
                    {campaign.name}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <StatusChip status={campaign.status} />
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums">{fmtMoney(campaign.dailyBudget)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums">{fmtMoney(campaign.spend)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums">{fmtInt(campaign.conversions)}</td>
                <td
                  className={`px-4 py-3.5 text-right font-medium tabular-nums ${cpaTone(campaign.cpa, campaign.targetCpa)}`}
                >
                  {campaign.cpa !== null ? fmtMoney(campaign.cpa, 2) : "—"}
                  <span className="ml-1 text-xs font-normal text-muted">
                    / {fmtMoney(campaign.targetCpa)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <RoasChip roas={campaign.roas} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted lg:hidden">
        Campaign creation and editing launches with live ad-account connections —
        in demo mode this list is read-only.
      </p>
      <p className="hidden text-xs text-muted lg:block">
        Campaign creation and editing launches with live ad-account connections —
        in demo mode this table is read-only.
      </p>
    </div>
  );
}
