"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { nowIso, q } from "@/lib/db";
import { restoreSampleSet } from "@/lib/research";
import { CATEGORIES, MAX_COMPETITORS, RESPONSE_KEYS, type ResponseKey } from "@/lib/research-model";

/**
 * Every action here re-checks the session and scopes its query by the
 * workspace id taken from that session — never from the submitted form.
 */

function revalidateResearch() {
  // Research numbers appear on every research page, so refresh them together.
  revalidatePath("/dashboard", "layout");
}

async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** "https://www.Shop.com/path?x=1" → "shop.com"; null when it isn't a website address. */
function normalizeDomain(input: string): string | null {
  let value = input.trim().toLowerCase();
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  value = value.split(/[/?#]/)[0] ?? "";
  value = value.replace(/:\d+$/, "").replace(/^www\./, "");
  if (value.length > 100) return null;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(value)) return null;
  return value;
}

export type CompetitorFields = { name?: string; website?: string; category?: string };

export type CompetitorFormState = {
  /** Name of the competitor that was just added. */
  added?: string;
  /** Problem that isn't tied to one field. */
  error?: string;
  fields?: CompetitorFields;
  values?: { name: string; website: string; category: string };
} | null;

export async function addCompetitor(
  _prev: CompetitorFormState,
  formData: FormData
): Promise<CompetitorFormState> {
  const user = await getSessionUser();
  const values = {
    name: text(formData, "name"),
    website: text(formData, "website"),
    category: text(formData, "category"),
  };
  if (!user) return { error: "Your session expired. Please log in again.", values };

  const fields: CompetitorFields = {};
  if (values.name.length < 2) fields.name = "Enter the competitor's name (at least 2 characters).";
  else if (values.name.length > 60) fields.name = "Keep the name under 60 characters.";

  const domain = normalizeDomain(values.website);
  if (!values.website) fields.website = "Enter the competitor's website, like shop.example.com.";
  else if (!domain) fields.website = "That doesn't look like a website address. Try something like shop.example.com.";

  if (!(CATEGORIES as readonly string[]).includes(values.category)) fields.category = "Choose a category.";

  if (Object.keys(fields).length > 0 || !domain) return { fields, values };

  const existing = await q<{ domain: string }>(
    `SELECT domain FROM research_competitors WHERE workspace_id = $1`,
    [user.workspaceId]
  );
  if (existing.some((c) => c.domain === domain)) {
    return { fields: { website: `You're already tracking ${domain}.` }, values };
  }
  if (existing.length >= MAX_COMPETITORS) {
    return {
      error: `You can track up to ${MAX_COMPETITORS} competitors. Remove one to add another.`,
      values,
    };
  }

  // The same two conditions are repeated inside the insert, which closes the gap between the
  // check above and the write. Both are convenience limits, not safety rules: two submissions
  // landing in the same instant could still both pass, and nothing breaks if they do.
  const inserted = await q<{ id: string }>(
    `INSERT INTO research_competitors (id, workspace_id, name, domain, category, is_sample, created_at)
     SELECT $1::text, $2::text, $3::text, $4::text, $5::text, 0, $6::text
      WHERE (SELECT COUNT(*) FROM research_competitors WHERE workspace_id = $2::text) < $7::int
        AND NOT EXISTS (
          SELECT 1 FROM research_competitors WHERE workspace_id = $2::text AND domain = $4::text
        )
     RETURNING id`,
    [crypto.randomUUID(), user.workspaceId, values.name, domain, values.category, nowIso(), MAX_COMPETITORS]
  );
  if (inserted.length === 0) {
    return { error: "That competitor couldn't be added. Please try again.", values };
  }

  revalidateResearch();
  return { added: values.name };
}

export async function removeCompetitor(formData: FormData) {
  const user = await requireUser();
  const id = text(formData, "id");
  if (!id) return;
  // Prices and alerts for the competitor go with it (ON DELETE CASCADE).
  await q(`DELETE FROM research_competitors WHERE id = $1 AND workspace_id = $2`, [id, user.workspaceId]);
  revalidateResearch();
}

export async function restoreSampleCompetitors() {
  const user = await requireUser();
  await restoreSampleSet(user.workspaceId);
  revalidateResearch();
}

export type TrackingFormState = { saved?: number; error?: string } | null;

export async function saveTrackedProducts(
  _prev: TrackingFormState,
  formData: FormData
): Promise<TrackingFormState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Please log in again." };

  const ids = formData
    .getAll("tracked")
    .filter((value): value is string => typeof value === "string" && value.length > 0 && value.length <= 120)
    .slice(0, 200);

  // One statement sets every product in the workspace: listed ids on, the rest off.
  const rows = await q<{ tracked: boolean }>(
    `UPDATE research_products
        SET tracked = CASE WHEN id = ANY(string_to_array($2::text, ',')) THEN 1 ELSE 0 END
      WHERE workspace_id = $1
      RETURNING (tracked = 1) AS tracked`,
    [user.workspaceId, ids.join(",")]
  );

  revalidateResearch();
  return { saved: rows.filter((row) => row.tracked).length };
}

export async function respondToAlert(formData: FormData) {
  const user = await requireUser();
  const id = text(formData, "id");
  const response = text(formData, "response") as ResponseKey;
  if (!id || !RESPONSE_KEYS.includes(response)) return;
  await q(
    `UPDATE research_alerts
        SET status = 'resolved', response = $3, resolved_at = $4
      WHERE id = $1 AND workspace_id = $2 AND status = 'open'`,
    [id, user.workspaceId, response, nowIso()]
  );
  revalidateResearch();
}

export async function reopenAlert(formData: FormData) {
  const user = await requireUser();
  const id = text(formData, "id");
  if (!id) return;
  await q(
    `UPDATE research_alerts
        SET status = 'open', response = NULL, resolved_at = NULL
      WHERE id = $1 AND workspace_id = $2`,
    [id, user.workspaceId]
  );
  revalidateResearch();
}
