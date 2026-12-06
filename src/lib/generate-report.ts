import { buildReport } from "./report";
import type { Report } from "./report";
import type { Answers } from "./questions";

// Punto unico per creare un report: risposte in ingresso, report in uscita
// (il testo Markdown e' in report.markdown). Oggi il report si costruisce dalle
// risposte, senza AI. In futuro basta sostituire questa funzione.
export async function generateReport(answers: Answers): Promise<Report> {
  return buildReport(answers);
}
