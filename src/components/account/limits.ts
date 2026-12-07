import type { L } from "@/components/site/data";

// Messaggi quando si supera il limite del piano Free.
export const LIMIT_MSG: Record<"limit_projects" | "limit_reports", L> = {
  limit_projects: {
    it: "Hai già 1 progetto salvato, il massimo del piano Free. Elimina il vecchio progetto o passa a Pro.",
    en: "You already have 1 saved project, the maximum on the Free plan. Delete the old project or upgrade to Pro.",
  },
  limit_reports: {
    it: "Hai usato i 3 report di questo mese, il massimo del piano Free. Passa a Pro o riprova dal 1° del mese prossimo.",
    en: "You have used the 3 reports of this month, the maximum on the Free plan. Upgrade to Pro or try again from the 1st of next month.",
  },
};
