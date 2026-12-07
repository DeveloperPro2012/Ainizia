import { buildReport } from "./report";
import { currentPlan } from "./plan";
import type { Report } from "./report";
import type { Answers } from "./questions";

// Punto unico per creare un report: risposte in ingresso, report in uscita
// (il testo Markdown e' in report.markdown). Oggi il report si costruisce dalle
// risposte, senza AI. In futuro basta sostituire questa funzione.
export async function generateReport(answers: Answers): Promise<Report> {
  // Il piano si legge qui, sul server: Free e ospiti ricevono solo il primo prompt a passi.
  return buildReport(answers, await currentPlan());
}
