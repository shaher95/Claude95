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

export default async function CampaignsPage() {
  const user = (await getSessionUser())!;
  const campaigns = await getCampaigns(user.workspaceId);

  const active = campaigns.filter((c) => c.status === "active").length;
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalConv = campaigns.reduce((sum, c) => sum + c.conversions, 0);
  const overTarget = campaigns.filter((c) => c.cpa !== null && c.cpa > c.targetCpa).length;

  const summary = [
    { label: "Active campaigns", value: `${active} / ${campaigns.length}` },
    { label: "Spend · 30d", value: fmtMoney(totalSpend) },
    { label: "Conversions · 30d", value: fmtInt(totalConv) },
    {
      label: "Over CPA target",
      value: String(overTarget),
      tone: overTarget > 0 ? "text-danger" : "text-accent",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
        <p className="mt-1 text-sm text-muted">
          All platforms, last 30 days. CPA is colored against each campaign&apos;s target.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-surface px-4 py-3.5">
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">{item.label}</p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${item.tone ?? ""}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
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
            {campaigns.map((campaign) => {
              const overTarget = campaign.cpa !== null && campaign.cpa > campaign.targetCpa;
              return (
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
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        campaign.status === "active"
                          ? "bg-accent/10 text-accent"
                          : "bg-surface-raised text-muted"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          campaign.status === "active" ? "bg-accent" : "bg-muted"
                        }`}
                        aria-hidden="true"
                      />
                      {campaign.status === "active" ? "Active" : "Paused"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">{fmtMoney(campaign.dailyBudget)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">{fmtMoney(campaign.spend)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">{fmtInt(campaign.conversions)}</td>
                  <td
                    className={`px-4 py-3.5 text-right font-medium tabular-nums ${
                      campaign.cpa === null ? "text-muted" : overTarget ? "text-danger" : "text-accent"
                    }`}
                  >
                    {campaign.cpa !== null ? fmtMoney(campaign.cpa, 2) : "—"}
                    <span className="ml-1 text-xs font-normal text-muted">
                      / {fmtMoney(campaign.targetCpa)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {campaign.roas !== null ? (
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                          campaign.roas >= 2.5
                            ? "bg-accent/10 text-accent"
                            : campaign.roas >= 1
                              ? "bg-surface-raised text-foreground/90"
                              : "bg-danger/10 text-danger"
                        }`}
                      >
                        {campaign.roas.toFixed(1)}×
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted">
        Campaign creation and editing launches with live ad-account connections —
        in demo mode this table is read-only.
      </p>
    </div>
  );
}
