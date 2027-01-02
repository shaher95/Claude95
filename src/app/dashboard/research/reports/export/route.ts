import { getSessionUser } from "@/lib/auth";
import { loadResearch } from "@/lib/research";
import { buildMatrix, reportCsv } from "@/lib/research-model";

/** Pricing matrix for tracked products as a CSV download (signed-in workspace only). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return new Response("Please log in to download this report.", { status: 401 });

  const data = await loadResearch(user.workspaceId);
  const csv = reportCsv(buildMatrix(data, { trackedOnly: true }));

  // The leading byte-order mark makes spreadsheet apps read the file as UTF-8.
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="adorbit-pricing-report.csv"',
      "Cache-Control": "no-store",
    },
  });
}
