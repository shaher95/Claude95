"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth";
import { nowIso, q } from "@/lib/db";

export type RuleFormState = { error: string } | null;

const METRICS = new Set(["cpa", "roas", "ctr", "spend", "frequency"]);
const OPERATORS = new Set([">", "<"]);
const ACTIONS = new Set(["pause", "shift_budget", "scale_budget", "rotate_creative", "notify"]);
const MODES = new Set(["auto", "suggest"]);
const PLATFORMS = new Set(["meta", "tiktok", "snapchat"]);

export async function createRule(_prev: RuleFormState, formData: FormData): Promise<RuleFormState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Please log in again." };

  const name = String(formData.get("name") ?? "").trim();
  const platformRaw = String(formData.get("platform") ?? "all");
  const metric = String(formData.get("metric") ?? "");
  const operator = String(formData.get("operator") ?? "");
  const threshold = Number(formData.get("threshold"));
  const windowDays = Number(formData.get("window") ?? 3);
  const action = String(formData.get("action") ?? "");
  const mode = String(formData.get("mode") ?? "suggest");

  if (!name) return { error: "Give the rule a name." };
  if (!METRICS.has(metric)) return { error: "Pick a metric." };
  if (!OPERATORS.has(operator)) return { error: "Pick a condition." };
  if (!isFinite(threshold) || threshold <= 0) return { error: "Threshold must be a positive number." };
  if (!isFinite(windowDays) || windowDays < 1 || windowDays > 30) return { error: "Window must be 1–30 days." };
  if (!ACTIONS.has(action)) return { error: "Pick an action." };
  if (!MODES.has(mode)) return { error: "Pick a mode." };

  const platform = PLATFORMS.has(platformRaw) ? platformRaw : null;

  await q(
    `INSERT INTO rules (id, workspace_id, name, platform, metric, operator, threshold, window_days, action, mode, enabled, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11)`,
    [crypto.randomUUID(), user.workspaceId, name, platform, metric, operator, threshold, windowDays, action, mode, nowIso()]
  );

  revalidatePath("/dashboard/rules");
  return null;
}

export async function toggleRule(formData: FormData) {
  const user = await getSessionUser();
  if (!user) return;
  const id = String(formData.get("id") ?? "");
  await q("UPDATE rules SET enabled = 1 - enabled WHERE id = $1 AND workspace_id = $2", [id, user.workspaceId]);
  revalidatePath("/dashboard/rules");
}

export async function deleteRule(formData: FormData) {
  const user = await getSessionUser();
  if (!user) return;
  const id = String(formData.get("id") ?? "");
  await q("DELETE FROM rules WHERE id = $1 AND workspace_id = $2", [id, user.workspaceId]);
  revalidatePath("/dashboard/rules");
}
