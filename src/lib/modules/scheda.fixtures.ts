import type { Answer, Answers } from "./types.ts";

// Risposte di prova, tutte inventate ("Esempio Srl", "ristorante di prova").
const t = (text: string): Answer => ({ status: "answered", text });
const one = (value: string): Answer => ({ status: "answered", value });
const many = (...values: string[]): Answer => ({ status: "answered", values });
const num = (number: number, text?: string, source?: string): Answer => ({ status: "answered", number, ...(text ? { text } : {}), ...(source ? { source } : {}) });
const unknown: Answer = { status: "unknown" };

export const COMPLETE: Answers = {
  a1: t("Esempio Srl offre le prenotazioni dei tavoli per il ristorante di prova."),
  a2: t("Dopo aver visto molte telefonate perse in un ristorante di prova."),
  a3: one("venue"),
  a4: t("Le prenotazioni online sono ormai normali."),
  a5: one("prototype"),
  b1: t("Le telefonate perse durante il servizio."),
  b2: t("I gestori di piccoli ristoranti."),
  b3: one("obstacle"),
  b4: t("Con un quaderno e il telefono."),
  b5: t("Circa due ore al giorno."),
  b6: num(6, "Quattro su sei vorrebbero provarlo."),
  c1: t("Titolare di un ristorante con meno di 15 coperti."),
  c2: t("Una sola città."),
  c3: many("google", "wordofmouth"),
  c4: one("little"),
  c5: one("same"),
  c6: one("business"),
  d1: t("Un modulo di prenotazione online collegato al calendario."),
  d2: t("Si installa in un'ora e non richiede un'app."),
  d3: t("Un modulo con conferma via email."),
  d4: t("Niente pagamenti online, all'inizio."),
  d5: many("online", "subscription"),
  e1: t("Servizi di prenotazione già noti, nomi approssimativi."),
  e2: t("Costa meno e si configura da soli."),
  e3: num(4000, "ristoranti nella regione", "https://esempio.test/statistiche"),
  e4: t("Da verificare l'obbligo di informativa sulla privacy."),
  f1: many("subscription"),
  f2: num(29, "Al mese, in linea con servizi simili."),
  f3: t("Strumenti, hosting e tempo di lavoro."),
  f4: num(20),
  f5: one("6m"),
  g1: t("Esperienza di sala in un ristorante."),
  g2: t("Programmazione."),
  g3: one("5to15"),
  g4: one("lt500"),
  g5: t("Un amico aiuta con la parte tecnica."),
  h1: one("yes"),
  h2: t("Pochi ristoranti disposti a pagare."),
  h3: t("La relazione diretta con i primi clienti."),
  h4: t("A 6 mesi 10 clienti, a 12 mesi 30."),
  h5: t("Cambiare tipo di cliente o chiudere."),
};

export const PARTIAL: Answers = {
  a1: t("Un servizio di prenotazioni per un ristorante di prova."),
  a3: one("venue"),
  a5: one("idea"),
  b1: t("Le telefonate perse."),
  c1: t("Titolare di un piccolo ristorante."),
  d1: t("Un modulo di prenotazione online."),
  f1: many("subscription"),
  h1: one("no"),
};

export const MANY_UNKNOWN: Answers = {
  a1: t("Un servizio per Esempio Srl."),
  a2: unknown,
  a3: unknown,
  a4: unknown,
  a5: unknown,
  b1: unknown,
  b2: unknown,
  b3: unknown,
  b4: unknown,
  b5: unknown,
  c1: unknown,
  c2: unknown,
  c3: unknown,
  c4: unknown,
  d1: unknown,
  e1: unknown,
  e2: unknown,
  e3: unknown,
  e4: unknown,
  f1: unknown,
  f2: unknown,
  f3: unknown,
  h1: unknown,
  h2: unknown,
};

export const NO_SOURCE: Answers = {
  a1: t("Un servizio di prova."),
  a5: one("talked"),
  b6: num(3, "Due su tre interessati."),
  c4: one("much"),
  e3: num(50000),
  f2: num(15, "Prezzo scelto a sentimento."),
  f3: t("Pochi costi."),
  f4: num(40),
};
