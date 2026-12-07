// Struttura comune a tutti i moduli del percorso. Un modulo e' descritto da dati:
// sezioni, domande e testi in italiano e inglese. Nessuna schermata scritta a mano.

export type Lang = "it" | "en";
export type Text = { it: string; en: string };

export type QuestionKind = "text" | "single" | "multi" | "number" | "number-source";

export type Option = {
  value: string;
  label: Text;
  // Spiegazione della singola risposta, mostrata dal "?" accanto.
  help: Text;
};

// La domanda e' visibile solo se la condizione sulla risposta a un'altra domanda e' vera.
export type Condition = {
  question: string;
  // La risposta scelta e' una di queste.
  is?: string[];
  // La risposta scelta non e' una di queste (vale anche se la domanda non e' ancora stata risolta).
  isNot?: string[];
  // La domanda ha una risposta vera (non "Non lo so", non saltata, non vuota).
  answered?: boolean;
};

export type Question = {
  id: string;
  kind: QuestionKind;
  label: Text;
  // Spiegazione in parole semplici, con un esempio.
  help: Text;
  options?: Option[];
  // Per "number" e "number-source": un testo di accompagnamento accanto al numero.
  withText?: boolean;
  unit?: Text;
  // Avviso mostrato sotto la domanda (per esempio: consultare un professionista).
  warning?: Text;
  // Cosa descrive la risposta, per la scheda: serve a ordinare le ipotesi.
  topic?: "market" | "customer" | "price" | "competition" | "problem";
  // Un numero senza fonte in questa domanda e' "dato dell'utente" (interviste) e non ipotesi.
  userEvidence?: boolean;
  visibleIf?: Condition;
};

export type Section = {
  id: string;
  title: Text;
  // Le sezioni aperte al piano Free. Le altre sono riservate al Pro.
  free?: boolean;
  // Solo nella copia mandata a un browser Free: la sezione c'e' (titolo) ma senza domande.
  locked?: boolean;
  questions: Question[];
};

export type ModuleDef = {
  id: string;
  title: Text;
  sections: Section[];
};

// Una risposta. "unknown" = "Non lo so", "skipped" = saltata. Chi non ha risposto non ha una voce.
export type Answer = {
  status: "answered" | "unknown" | "skipped";
  text?: string;
  value?: string;
  values?: string[];
  number?: number;
  source?: string;
};
export type Answers = Record<string, Answer>;

export type BadgeKind = "hypothesis" | "user" | "verified";

export type SectionProgress = {
  id: string;
  // Domande visibili nella sezione.
  total: number;
  // Con una risposta vera.
  answered: number;
  // "Non lo so".
  unknown: number;
  skipped: number;
  // Risolte (risposta o "Non lo so"): e' la base dell'avanzamento.
  done: number;
  percent: number;
};

export type Progress = {
  sections: SectionProgress[];
  total: number;
  answered: number;
  unknown: number;
  skipped: number;
  done: number;
  percent: number;
};

export type Plan = "free" | "pro";
