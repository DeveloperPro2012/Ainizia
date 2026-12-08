import { TYPE_LABELS } from "@/lib/questions";
import { DB_TO_TYPE } from "@/lib/validate";

export function typeName(dbType: string) {
  if (dbType === "idea") return "Idea";
  return TYPE_LABELS[DB_TO_TYPE[dbType] ?? dbType] ?? dbType;
}

export function fmtDate(iso: string, lang: "it" | "en", withTime = false) {
  return new Date(iso).toLocaleString(lang === "it" ? "it-IT" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
