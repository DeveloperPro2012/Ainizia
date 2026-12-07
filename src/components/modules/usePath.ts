"use client";

import { useEffect, useState } from "react";
import { getProgress } from "@/lib/modules/engine";
import { productProgress } from "@/lib/modules/path";
import { moduleDraftKey, parseDraft } from "@/lib/modules/storage";
import type { ModuleDef } from "@/lib/modules/types";
import { DRAFT_KEY } from "@/lib/draft";

// Avanzamento delle tappe attive, letto dalle bozze nel browser. Prima del primo
// caricamento restituisce null, per non mostrare un falso 0%.
export function usePathProgress(def: ModuleDef): { idea: number; product: number } | null {
  const [value, setValue] = useState<{ idea: number; product: number } | null>(null);
  useEffect(() => {
    const openIds = def.sections.filter((s) => !s.locked).map((s) => s.id);
    let idea = 0;
    let product = 0;
    try {
      const d = parseDraft(def, window.localStorage.getItem(moduleDraftKey(def.id)), openIds);
      idea = getProgress(def, d.answers, openIds).percent;
    } catch {
      idea = 0;
    }
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      product = raw ? productProgress((JSON.parse(raw) as { answers?: unknown }).answers) : 0;
    } catch {
      product = 0;
    }
    setValue({ idea, product });
  }, [def]);
  return value;
}
