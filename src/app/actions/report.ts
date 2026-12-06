"use server";

import { generateReport } from "@/lib/generate-report";
import type { Report } from "@/lib/report";
import { validateAnswers } from "@/lib/validate";

export type ReportResult =
  | { ok: true; report: Report }
  | { ok: false; error: string; missing?: string[] };

// Genera il report anche per chi non ha un account.
export async function generateReportAction(raw: unknown): Promise<ReportResult> {
  const checked = validateAnswers(raw, true);
  if (!checked.ok) return checked;
  return { ok: true, report: await generateReport(checked.answers) };
}
