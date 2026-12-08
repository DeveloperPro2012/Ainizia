import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Dati veri per la dashboard del percorso. Solo codice server: legge con i permessi
// dell'utente (RLS), quindi ognuno vede solo i propri progetti e report.

export type DashProject = { id: string; name: string; productType: string; updatedAt: string };
export type DashDay = { key: string; day: number; weekday: number; today: boolean; reports: number; projects: number };
export type DashboardData = {
  signedIn: boolean;
  onboarded: boolean | null; // null per gli ospiti: la guida si ricorda nel browser
  name: string | null;
  email: string | null;
  usage: { projects: number; maxProjects: number; reports: number; maxReports: number } | null;
  lastProject: DashProject | null;
  projectCount: number;
  week: DashDay[];
};

const TZ = "Europe/Rome";
// Giorno nel fuso di Roma, come AAAA-MM-GG.
const dayKey = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

// I sette giorni della settimana corrente, da lunedì a domenica, nel fuso di Roma.
export function currentWeek(now = new Date()): { key: string; day: number; weekday: number; today: boolean }[] {
  const todayKey = dayKey(now);
  const [y, m, d] = todayKey.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d, 12));
  const mondayShift = (base.getUTCDay() + 6) % 7; // lunedì = 0
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(base.getTime() + (i - mondayShift) * 86400000);
    const key = date.toISOString().slice(0, 10);
    return { key, day: date.getUTCDate(), weekday: i, today: key === todayKey };
  });
}

export function nameFromUser(meta: Record<string, unknown> | undefined, email: string | null): string | null {
  const raw = typeof meta?.full_name === "string" ? meta.full_name.trim() : "";
  if (raw) return raw.slice(0, 60);
  const local = (email ?? "").split("@")[0].split(/[._\-+]+/)[0];
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : null;
}

export async function getDashboardData(): Promise<DashboardData> {
  const week = currentWeek();
  const empty = week.map((w) => ({ ...w, reports: 0, projects: 0 }));
  const user = await getUser();
  if (!user) return { signedIn: false, onboarded: null, name: null, email: null, usage: null, lastProject: null, projectCount: 0, week: empty };

  const supabase = await createClient();
  const since = new Date(Date.now() - 8 * 86400000).toISOString();
  const [{ data: u }, { data: projects }, { data: reports }] = await Promise.all([
    supabase.rpc("my_usage"),
    supabase.from("projects").select("id, name, product_type, created_at, updated_at").order("updated_at", { ascending: false }).limit(200),
    supabase.from("reports").select("created_at").gte("created_at", since).limit(500),
  ]);

  const row = Array.isArray(u) ? u[0] : null;
  const days = new Map(empty.map((d) => [d.key, d]));
  for (const r of reports ?? []) {
    const d = days.get(dayKey(new Date(r.created_at as string)));
    if (d) d.reports += 1;
  }
  for (const p of projects ?? []) {
    const d = days.get(dayKey(new Date(p.created_at as string)));
    if (d) d.projects += 1;
  }
  const last = projects?.[0];
  return {
    signedIn: true,
    onboarded: user.user_metadata?.onboarded === true,
    name: nameFromUser(user.user_metadata, user.email ?? null),
    email: user.email ?? null,
    usage: row ? { projects: row.projects, maxProjects: row.max_projects, reports: row.reports, maxReports: row.max_reports } : null,
    lastProject: last ? { id: last.id as string, name: last.name as string, productType: last.product_type as string, updatedAt: last.updated_at as string } : null,
    projectCount: projects?.length ?? 0,
    week: [...days.values()],
  };
}
