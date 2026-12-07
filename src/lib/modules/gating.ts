import type { ModuleDef, Plan } from "./types.ts";

// Il piano si applica sul server, prima di mandare il modulo al browser: per il Free le
// sezioni riservate arrivano solo con il titolo, senza domande ne spiegazioni.
export function moduleForPlan(mod: ModuleDef, plan: Plan): ModuleDef {
  if (plan === "pro") return mod;
  return {
    ...mod,
    sections: mod.sections.map((s) => (s.free ? s : { id: s.id, title: s.title, locked: true, questions: [] })),
  };
}

export function openSectionIds(mod: ModuleDef, plan: Plan): string[] {
  return mod.sections.filter((s) => plan === "pro" || s.free).map((s) => s.id);
}
