import { getSessionUser } from "@/lib/auth";
import { getConnections } from "@/lib/queries";
import { timeAgo } from "@/lib/format";
import PlatformIcon from "@/components/PlatformIcon";

const PLATFORM_META: Record<
  string,
  { label: string; iconClass: string; chipClass: string; blurb: string }
> = {
  meta: {
    label: "Meta Ads",
    iconClass: "text-meta",
    chipClass: "bg-meta/15",
    blurb: "Facebook & Instagram campaigns via the Meta Marketing API.",
  },
  tiktok: {
    label: "TikTok Ads",
    iconClass: "text-tiktok",
    chipClass: "bg-tiktok/15",
    blurb: "Spark Ads, creatives, and automated rules via TikTok Ads Manager.",
  },
  snapchat: {
    label: "Snapchat Ads",
    iconClass: "text-snapchat",
    chipClass: "bg-snapchat/10",
    blurb: "Snap, Story, and Collection Ads via the Snapchat Marketing API.",
  },
};

export default async function ConnectionsPage() {
  const user = (await getSessionUser())!;
  const connections = await getConnections(user.workspaceId);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Connections</h1>
        <p className="mt-1 text-sm text-muted">
          Link your ad accounts so AdOrbit can sync campaigns and run automations.
        </p>
      </div>

      <div className="rounded-2xl border border-star/30 bg-star/5 p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-foreground/90">
          <span className="font-semibold text-star">Demo mode.</span> Your
          workspace is running on simulated data. Live OAuth connections ship
          once AdOrbit&apos;s developer apps are approved on each platform&apos;s
          marketing API program — connecting will then take about two minutes
          per platform and your demo data is replaced by a real 90-day backfill.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {connections.map((connection) => {
          const meta = PLATFORM_META[connection.platform];
          return (
            <article key={connection.platform} className="flex flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.chipClass}`}>
                  <PlatformIcon platform={connection.platform} className={`h-6 w-6 ${meta.iconClass}`} />
                </span>
                <div>
                  <h2 className="font-semibold">{meta.label}</h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-star">
                    <span className="h-1.5 w-1.5 rounded-full bg-star" aria-hidden="true" />
                    Demo data
                  </span>
                </div>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{meta.blurb}</p>
              <p className="mt-3 text-xs text-muted/80 tabular-nums">
                Demo data seeded {timeAgo(connection.connectedAt)}
              </p>
              <button
                type="button"
                disabled
                title="Available once platform API access is approved"
                className="mt-5 cursor-not-allowed rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted opacity-70 sm:py-2.5"
              >
                Connect — coming soon
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
