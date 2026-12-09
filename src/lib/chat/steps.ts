// I sette step del percorso. Ogni step usa lo stesso motore: una conversazione con l'agente che
// riempie una scheda (checklist) e, alla fine, un PDF. Il Prodotto parte dal questionario iniziale
// e produce anche stack e prompt; gli altri step sono solo conversazione + documento.
export type StepId = "prodotto" | "idea" | "validazione" | "brand" | "marketing" | "funnel" | "pitch";

export type StepDef = {
  id: StepId;
  order: number; // ordine consigliato
  title: string;
  desc: string;
  opener: string;
  // Indicazioni aggiuntive per l'agente di questo step.
  guide: string;
  checklist: { key: string; label: string }[];
  min: number; // voci coperte per sbloccare il pacchetto
  // Sezioni del documento finale, in ordine (titoli).
  sections: string[];
  needsBrief: boolean; // parte dal questionario iniziale
  technical: boolean; // aggiunge stack e prompt (solo Prodotto)
};

export const STEPS: StepDef[] = [
  {
    id: "prodotto",
    order: 1,
    title: "Prodotto",
    desc: "Cosa costruire e come: dal questionario iniziale a un documento con stack e prompt pronti per un Agent AI.",
    opener:
      "Ciao, sono il tuo agente. Ho letto le tue risposte e le trovi già nella scheda a destra: non te le richiedo. Per cominciare, raccontami con parole tue cosa vuoi costruire e per chi.",
    guide: "Questo step definisce il prodotto da costruire: funzioni della prima versione, come funziona per chi lo usa, rischi e prossimi passi.",
    checklist: [
      { key: "nome", label: "Nome" },
      { key: "pubblico", label: "Per chi è" },
      { key: "problema", label: "Problema" },
      { key: "funzioni", label: "Funzioni essenziali" },
      { key: "guadagno", label: "Come guadagna" },
      { key: "tempi_budget", label: "Tempi e budget" },
      { key: "rischi", label: "Rischi" },
      { key: "successo", label: "Come si misura il successo" },
    ],
    min: 5,
    sections: [
      "In breve", "Per chi è", "Il problema", "Cosa fa la prima versione e cosa viene dopo", "Come funziona per chi lo usa",
      "Come guadagna o crea valore", "Rischi e cose da verificare", "Prossimi 7 passi", "Domande ancora aperte",
    ],
    needsBrief: true,
    technical: true,
  },
  {
    id: "idea",
    order: 2,
    title: "Idea a 360°",
    desc: "Descrivere a fondo l'idea: il problema, il cliente, le alternative di oggi e perché la tua soluzione.",
    opener: "Ciao. Qui mettiamo a fuoco l'idea. Partiamo dal problema: qual è la situazione che vuoi cambiare, e chi la vive?",
    guide: "Questo step approfondisce l'idea: problema vissuto, cliente, alternative di oggi, perché ora, cosa rende diversa la soluzione e quali ipotesi vanno verificate. Se serve, fai domande che mettono alla prova l'idea, senza scoraggiare.",
    checklist: [
      { key: "problema", label: "Problema" },
      { key: "cliente", label: "Cliente" },
      { key: "alternative", label: "Come si risolve oggi" },
      { key: "soluzione", label: "La tua soluzione" },
      { key: "differenza", label: "Cosa la rende diversa" },
      { key: "perche_ora", label: "Perché ora" },
      { key: "ipotesi", label: "Ipotesi da verificare" },
      { key: "obiettivo", label: "Obiettivo a 6 mesi" },
    ],
    min: 5,
    sections: ["In breve", "Il problema e chi lo vive", "Come si risolve oggi", "La soluzione", "Cosa la rende diversa", "Perché adesso", "Ipotesi da verificare", "Obiettivo a 6 mesi", "Domande ancora aperte"],
    needsBrief: false,
    technical: false,
  },
  {
    id: "validazione",
    order: 3,
    title: "Analisi e validazione",
    desc: "Capire se l'idea regge: ipotesi, test con persone vere, concorrenti e prezzo.",
    opener: "Qui controlliamo se l'idea regge. Partiamo dalle ipotesi: quali sono le due o tre cose che devono essere vere perché funzioni?",
    guide: "Questo step valida l'idea. Non inventare dati di mercato né fonti: aiuta l'utente a progettare verifiche reali (interviste, prove, pagine di test) e a leggere i risultati. Se l'utente porta dati propri, usali; se mancano, dì chiaramente che vanno raccolti.",
    checklist: [
      { key: "ipotesi", label: "Ipotesi principali" },
      { key: "segmento", label: "Chi intervistare" },
      { key: "test", label: "Come verificarle" },
      { key: "concorrenti", label: "Concorrenti noti" },
      { key: "prezzo", label: "Prezzo da provare" },
      { key: "risultati", label: "Cosa hai già scoperto" },
      { key: "criteri", label: "Criteri per andare avanti" },
      { key: "prossime_prove", label: "Prossime prove" },
    ],
    min: 5,
    sections: ["In breve", "Le ipotesi", "Chi coinvolgere e come", "Concorrenti e alternative", "Prezzo da provare", "Cosa sappiamo già", "Criteri per decidere", "Piano delle prossime prove", "Cosa manca"],
    needsBrief: false,
    technical: false,
  },
  {
    id: "brand",
    order: 4,
    title: "Brand e promessa",
    desc: "Nome, posizionamento, promessa e tono di voce.",
    opener: "Costruiamo il brand. Partiamo dalla promessa: se un cliente dovesse ricordare una sola cosa di te, quale vorresti che fosse?",
    guide: "Questo step definisce nome, posizionamento, promessa e tono. Proponi alternative concrete (2-3) quando l'utente è bloccato. Evita slogan vuoti: la promessa deve essere specifica e verificabile.",
    checklist: [
      { key: "nome", label: "Nome" },
      { key: "posizionamento", label: "Posizionamento" },
      { key: "promessa", label: "Promessa" },
      { key: "valori", label: "Valori" },
      { key: "tono", label: "Tono di voce" },
      { key: "parole", label: "Parole da usare e da evitare" },
      { key: "cliente_ideale", label: "Cliente ideale" },
      { key: "differenziazione", label: "Differenza dai concorrenti" },
    ],
    min: 5,
    sections: ["In breve", "Nome", "Cliente ideale", "Posizionamento", "Promessa", "Valori", "Tono di voce", "Parole da usare e da evitare", "Esempi di frasi nel tono giusto"],
    needsBrief: false,
    technical: false,
  },
  {
    id: "marketing",
    order: 5,
    title: "Piano di marketing e contenuti",
    desc: "Dove trovare i clienti, cosa pubblicare e con quale ritmo, per le prime quattro settimane.",
    opener: "Facciamo il piano per farti trovare. Partiamo dall'obiettivo: nelle prossime settimane cosa vuoi ottenere (contatti, iscrizioni, vendite)?",
    guide: "Questo step produce un piano di marketing e contenuti realistico per una persona sola con poco tempo. Non inventare numeri di risultati. Proponi pochi canali e un calendario di 4 settimane.",
    checklist: [
      { key: "obiettivo", label: "Obiettivo" },
      { key: "canali", label: "Canali" },
      { key: "pubblico", label: "Chi vuoi raggiungere" },
      { key: "temi", label: "Temi dei contenuti" },
      { key: "frequenza", label: "Frequenza e tempo disponibile" },
      { key: "calendario", label: "Calendario di 4 settimane" },
      { key: "offerta", label: "Cosa proponi" },
      { key: "misure", label: "Come misuri" },
    ],
    min: 5,
    sections: ["In breve", "Obiettivo", "Chi vuoi raggiungere", "Canali scelti e perché", "Temi dei contenuti", "Calendario delle prime 4 settimane", "Idee di contenuti pronte", "Come misurare", "Cosa fare se non funziona"],
    needsBrief: false,
    technical: false,
  },
  {
    id: "funnel",
    order: 6,
    title: "Funnel e landing page",
    desc: "Il percorso dal primo contatto all'acquisto e la pagina di arrivo, con struttura e testi.",
    opener: "Costruiamo il percorso del cliente e la pagina di arrivo. Cominciamo dall'offerta: cosa dai a chi arriva, e cosa gli chiedi in cambio?",
    guide: "Questo step definisce offerta, struttura della landing page, testi principali, obiezioni e passaggi successivi (email). Scrivi bozze di testo concrete quando l'utente le chiede. Non inventare recensioni, numeri o testimonianze.",
    checklist: [
      { key: "offerta", label: "Offerta" },
      { key: "azione", label: "Azione che chiedi" },
      { key: "titolo", label: "Titolo della pagina" },
      { key: "struttura", label: "Struttura della pagina" },
      { key: "obiezioni", label: "Obiezioni e risposte" },
      { key: "prove", label: "Prove che hai" },
      { key: "dopo", label: "Cosa succede dopo il clic" },
      { key: "misure", label: "Come misuri" },
    ],
    min: 5,
    sections: ["In breve", "Offerta e azione richiesta", "Struttura della pagina, sezione per sezione", "Testi proposti", "Obiezioni e risposte", "Prove e fiducia", "Cosa succede dopo il clic", "Come misurare", "Cosa manca"],
    needsBrief: false,
    technical: false,
  },
  {
    id: "pitch",
    order: 7,
    title: "Pitch",
    desc: "Presentare l'idea a chi ascolta: struttura, messaggi chiave e domande a cui prepararsi.",
    opener: "Prepariamo il pitch. A chi lo presenterai, e quanto tempo avrai?",
    guide: "Questo step prepara la presentazione: struttura, messaggi chiave, risposte alle domande difficili. Adatta tono e durata al pubblico. Non inventare numeri di mercato o di trazione: se mancano, segnalalo come punto debole da sistemare.",
    checklist: [
      { key: "pubblico", label: "A chi lo presenti" },
      { key: "durata", label: "Durata" },
      { key: "problema", label: "Problema" },
      { key: "soluzione", label: "Soluzione" },
      { key: "modello", label: "Come guadagni" },
      { key: "prove", label: "Prove e risultati" },
      { key: "richiesta", label: "Cosa chiedi" },
      { key: "domande", label: "Domande difficili" },
    ],
    min: 5,
    sections: ["In breve", "A chi e in quanto tempo", "Struttura della presentazione, slide per slide", "Messaggi chiave", "Come raccontare problema e soluzione", "Cosa chiedi", "Domande difficili e risposte", "Punti deboli da sistemare"],
    needsBrief: false,
    technical: false,
  },
];

export const STEP_IDS = STEPS.map((s) => s.id) as StepId[];
export const DEFAULT_STEP: StepId = "prodotto";

export function getStep(id: unknown): StepDef | null {
  return STEPS.find((s) => s.id === id) ?? null;
}
