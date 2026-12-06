export type Answers = Record<string, string | string[] | undefined>;

export type Option = {
  value: string;
  label: string;
  help?: string;
  logos?: string[];
  flags?: string[];
};

export type Cond = { q: string; in: string[] };

export type Question = {
  id: string;
  section: string;
  text: string;
  help?: string;
  note?: string;
  kind: "single" | "multi" | "text";
  options?: Option[];
  logos?: string[];
  show?: Cond[];
  optional?: boolean;
};

export const TYPE_LABELS: Record<string, string> = {
  sito: "Sito vetrina",
  webapp: "Web app (SaaS)",
  ecommerce: "E-commerce",
  mobile: "App mobile",
  automazione: "Automazione o script",
  estensione: "Estensione browser",
};

const T = (...types: string[]): Cond => ({ q: "type", in: types });
const LOGGED = ["email", "magic", "google", "email_google"];
const yn = (yes: string, no: string): Option[] => [
  { value: "yes", label: "Sì", help: yes },
  { value: "no", label: "No", help: no },
];

export const QUESTIONS: Question[] = [
  {
    id: "type",
    section: "Prodotto",
    text: "Che tipo di prodotto vuoi costruire?",
    kind: "single",
    options: [
      { value: "sito", label: "Sito vetrina", help: "Un sito fatto di pagine da leggere: chi sei, cosa offri, come contattarti. Esempio: il sito di un ristorante o di uno studio professionale. Chi lo visita guarda e basta, non ha un account.", logos: ["Astro"] },
      { value: "webapp", label: "Web app (SaaS)", help: "Un programma che si usa dal browser, senza installare nulla. Di solito ha un login e spesso un abbonamento. Esempi: un gestionale, un calendario condiviso, un programma di fatturazione online.", logos: ["Next.js", "Supabase"] },
      { value: "ecommerce", label: "E-commerce", help: "Un negozio online con catalogo, carrello e pagamento. Esempio: uno shop che vende vestiti o prodotti artigianali.", logos: ["Shopify"] },
      { value: "mobile", label: "App mobile", help: "Un'app che si scarica dallo store sul telefono, come quelle che hai sulla schermata home. Esempio: un'app per prenotare allenamenti.", logos: ["Expo"] },
      { value: "automazione", label: "Automazione o script", help: "Un lavoro che gira da solo, senza schermate: collega servizi, elabora dati, manda messaggi. Esempio: ogni mattina legge le email, estrae le fatture e le salva in un foglio.", logos: ["n8n", "Python"] },
      { value: "estensione", label: "Estensione browser", help: "Un piccolo programma che si aggiunge al browser (Chrome e simili) e cambia o arricchisce le pagine che visiti. Esempio: un'icona che salva in un clic il prodotto che stai guardando.", logos: ["Chrome Web Store"] },
    ],
  },

  {
    id: "owner",
    section: "Prodotto",
    text: "Chi modificherà l'automazione dopo che è stata creata?",
    kind: "single",
    show: [T("automazione")],
    options: [
      { value: "visual", label: "Io, con uno strumento visuale", help: "Costruisci e modifichi il lavoro trascinando blocchi su uno schermo, quasi senza scrivere codice. Esempio: \"quando arriva una mail, salva l'allegato\" si fa collegando due blocchi.", logos: ["n8n"] },
      { value: "typescript", label: "Io, con Claude, in codice TypeScript", help: "Il lavoro è scritto in codice TypeScript e lo modifichi chiedendo a Claude. Adatto a lavori in background lunghi e ad agenti AI.", logos: ["Trigger.dev", "TypeScript"] },
      { value: "python", label: "Io, con Claude, in Python", help: "Il lavoro è scritto in codice Python e lo modifichi chiedendo a Claude. Adatto a elaborare tabelle, file e grandi quantità di dati.", logos: ["Python"] },
    ],
  },

  {
    id: "shopType",
    section: "Prodotto",
    text: "Che cosa vende il negozio?",
    kind: "single",
    show: [T("ecommerce")],
    options: [
      { value: "physical", label: "Prodotti fisici", help: "Cose che vanno impacchettate e spedite, con magazzino e corriere. Esempio: scarpe, cosmetici, vino." },
      { value: "digital", label: "Prodotti digitali", help: "Cose che il cliente riceve online, senza spedizione. Esempio: un corso video, un PDF, la licenza di un programma." },
      { value: "subscription", label: "Abbonamenti ricorrenti", help: "Il cliente paga a ripetizione, ogni mese o ogni anno, finché non disdice. Esempio: una scatola di caffè che arriva ogni mese." },
    ],
  },

  {
    id: "login",
    section: "Utenti e accesso",
    text: "Gli utenti devono accedere con un account?",
    kind: "single",
    show: [T("sito", "webapp", "mobile", "estensione")],
    logos: ["Supabase"],
    options: [
      { value: "none", label: "No, nessun accesso", help: "Chiunque usa il prodotto subito, senza registrarsi. Più semplice, ma il prodotto non ricorda chi sei né salva dati personali." },
      { value: "email", label: "Email e password", help: "Login classico: l'utente si registra con un indirizzo email e una password e ritrova i suoi dati ogni volta che torna." },
      { value: "magic", label: "Link via email", help: "L'utente scrive la sua email e riceve un link: cliccandolo entra, senza password da ricordare." },
      { value: "google", label: "Con Google", help: "L'utente entra con un clic usando il suo account Google, senza creare una nuova password.", logos: ["Google"] },
      { value: "email_google", label: "Email e Google", help: "L'utente sceglie: o email e password, o il suo account Google. Più comodo per chi entra, un po' più lavoro da costruire.", logos: ["Google"] },
    ],
  },
  {
    id: "roles",
    section: "Utenti e accesso",
    text: "Che tipi di utenti ci sono?",
    kind: "single",
    show: [{ q: "login", in: LOGGED }],
    options: [
      { value: "single", label: "Un solo tipo di utente", help: "Tutti hanno gli stessi permessi e vedono le stesse cose. Esempio: un'app dove ognuno gestisce solo i propri appunti." },
      { value: "admin", label: "Utenti e un amministratore", help: "Ci sono gli utenti normali e una persona (l'amministratore) che può gestire tutto e vedere i dati di tutti. Esempio: tu che controlli gli iscritti della tua app." },
      { value: "team", label: "Aziende con più persone", help: "Ogni azienda cliente ha il suo spazio con più persone dentro, e i dati di un'azienda non si vedono dalle altre. Esempio: uno studio con segretaria e collaboratori." },
    ],
  },
  {
    id: "signup",
    section: "Utenti e accesso",
    text: "Chi può registrarsi?",
    kind: "single",
    show: [{ q: "login", in: LOGGED }],
    options: [
      { value: "open", label: "Chiunque", help: "Chiunque trovi il prodotto può creare un account da solo. Adatto a un prodotto aperto al pubblico." },
      { value: "invite", label: "Solo su invito", help: "Si entra solo se qualcuno ti manda un invito. Adatto a strumenti interni o a un gruppo chiuso di clienti. Esempio: l'agenzia che invita i suoi collaboratori." },
    ],
  },

  {
    id: "payments",
    section: "Pagamenti",
    text: "Deve incassare pagamenti al suo interno?",
    kind: "single",
    show: [T("webapp", "mobile", "estensione")],
    logos: ["Stripe"],
    options: [
      { value: "none", label: "No", help: "Il prodotto non incassa soldi al suo interno. Può essere gratuito o venduto fuori, per esempio con fattura." },
      { value: "once", label: "Pagamento singolo", help: "Il cliente paga una volta e il prodotto è suo. Esempio: acquisto di un modello di documento a 29 euro." },
      { value: "subscription", label: "Abbonamento", help: "Il cliente paga ogni mese o ogni anno finché non disdice. Esempio: 9 euro al mese per usare l'app." },
      { value: "usage", label: "A consumo", help: "Il cliente paga in base a quanto usa il prodotto. Esempio: un tanto per ogni documento generato o per ogni messaggio inviato." },
    ],
  },
  {
    id: "trial",
    section: "Pagamenti",
    text: "Vuoi una prova gratuita?",
    kind: "single",
    show: [{ q: "payments", in: ["subscription", "usage"] }],
    options: yn(
      "Il cliente può provare il prodotto gratis per un periodo (per esempio 14 giorni) prima di pagare. Aiuta a convincere, ma bisogna gestire la scadenza della prova.",
      "Il cliente paga fin dall'inizio, senza periodo di prova. Più semplice da costruire.",
    ),
  },
  {
    id: "invoicing",
    section: "Pagamenti",
    text: "Serve la fatturazione elettronica italiana?",
    kind: "single",
    show: [{ q: "payments", in: ["once", "subscription", "usage"] }],
    options: yn(
      "Ogni pagamento genera una fattura elettronica inviata allo SDI (il sistema dell'Agenzia delle Entrate), obbligatoria per molti clienti italiani. Stripe da solo non la emette: serve un servizio in più.",
      "Non emetti fatture elettroniche italiane dal prodotto: le gestisci fuori, per esempio con il tuo commercialista, oppure vendi solo a clienti esteri.",
    ),
  },

  {
    id: "db",
    section: "Dati",
    text: "Il prodotto deve salvare dei dati?",
    kind: "single",
    show: [T("webapp", "mobile", "estensione", "automazione")],
    logos: ["Supabase"],
    options: yn(
      "Il prodotto ha un archivio (database) dove restano utenti, ordini, contenuti, per ritrovarli ogni volta. Esempio: l'elenco dei clienti che rivedi domani.",
      "Il prodotto elabora e basta: non conserva nulla tra un uso e l'altro. Esempio: un convertitore che trasforma un file e poi dimentica tutto.",
    ),
  },
  {
    id: "uploads",
    section: "Dati",
    text: "Gli utenti caricano file o immagini?",
    kind: "single",
    show: [T("webapp", "mobile", "estensione")],
    options: yn(
      "Chi usa il prodotto può caricare foto, PDF o altri file, che vanno conservati in un archivio apposito. Esempio: la foto del profilo o un documento da allegare.",
      "Nessun caricamento: gli utenti scrivono solo testi e scelgono opzioni. Più semplice e meno costoso.",
    ),
  },
  {
    id: "sensitive",
    section: "Dati",
    text: "Tratta dati sensibili o personali di terzi?",
    kind: "single",
    show: [T("webapp", "mobile", "estensione", "automazione")],
    options: yn(
      "Il prodotto gestisce informazioni di altre persone: salute, documenti, dati di clienti o dipendenti. Scatta il GDPR in modo più stretto, e le scelte tecniche vanno fatte con più attenzione.",
      "Il prodotto non tocca dati personali di terzi, oppure solo il minimo (per esempio un'email per il login). Meno obblighi e meno rischi.",
    ),
  },
  {
    id: "realtime",
    section: "Dati",
    text: "Gli aggiornamenti devono comparire in tempo reale?",
    kind: "single",
    show: [T("webapp", "mobile")],
    options: yn(
      "Le novità compaiono da sole, senza ricaricare la pagina. Esempio: una chat, o una lista dove vedi subito quello che aggiunge un collega.",
      "Per vedere le novità si ricarica la pagina o si riapre l'app. Va bene per quasi tutti i prodotti ed è più semplice.",
    ),
  },

  {
    id: "ai",
    section: "Funzioni",
    text: "Il prodotto usa l'intelligenza artificiale?",
    kind: "single",
    show: [T("webapp", "mobile", "automazione", "estensione")],
    options: [
      { value: "none", label: "No", help: "Nessuna intelligenza artificiale nel prodotto. Nessun costo per l'uso di modelli." },
      { value: "text", label: "Sì, testo", help: "Il prodotto manda dei testi a un modello AI e usa la risposta. Esempio: riassumere un documento o scrivere una bozza di email.", logos: ["Anthropic"] },
      { value: "voice", label: "Sì, voce o audio", help: "Il prodotto fa parlare un testo (sintesi vocale) o trasforma una registrazione in testo (trascrizione). Esempio: leggere un articolo ad alta voce.", logos: ["ElevenLabs"] },
      { value: "both", label: "Sì, testo e voce", help: "Il prodotto usa l'AI sia per i testi sia per la voce. Esempio: un assistente che ti risponde scrivendo e ti legge anche la risposta ad alta voce.", logos: ["Anthropic", "ElevenLabs"] },
    ],
  },
  {
    id: "comms",
    section: "Funzioni",
    text: "Quali comunicazioni deve inviare?",
    note: "Puoi sceglierne più di una, o nessuna.",
    kind: "multi",
    optional: true,
    show: [T("webapp", "mobile", "automazione")],
    options: [
      { value: "email", label: "Email", help: "Il prodotto manda email da solo. Esempio: conferma di registrazione, ricevuta di pagamento, promemoria di un appuntamento.", logos: ["Resend"] },
      { value: "push", label: "Notifiche push", help: "Brevi messaggi che compaiono sul telefono o nel browser anche quando il prodotto è chiuso. Esempio: \"Il tuo ordine è partito\"." },
      { value: "sms", label: "SMS o WhatsApp", help: "Messaggi sul numero di telefono dell'utente. Serve un fornitore esterno a pagamento (ogni messaggio ha un costo). Esempio: il codice di verifica o il promemoria di un appuntamento." },
    ],
  },
  {
    id: "integrations",
    section: "Funzioni",
    text: "Deve collegarsi ad altri servizi?",
    note: "Puoi sceglierne più di una, o nessuna.",
    kind: "multi",
    optional: true,
    show: [T("webapp", "mobile", "automazione", "estensione")],
    options: [
      { value: "google", label: "Google", help: "Il prodotto legge o scrive nei servizi Google dell'utente: Calendar, Drive, Gmail. Esempio: aggiungere un appuntamento al suo calendario.", logos: ["Google"] },
      { value: "api", label: "Altre API esterne", help: "Il prodotto chiede informazioni o azioni ad altri servizi tramite il loro collegamento ufficiale (API). Esempio: leggere il meteo o i prezzi da un sito esterno." },
      { value: "webhook", label: "Webhook", help: "Un altro servizio avvisa il tuo prodotto quando succede qualcosa, invece di dover chiedere di continuo. Esempio: Stripe ti avvisa che un pagamento è andato a buon fine." },
    ],
  },
  {
    id: "platform",
    section: "Funzioni",
    text: "Come si usa la web app?",
    kind: "single",
    show: [T("webapp")],
    options: [
      { value: "web", label: "Solo da browser", help: "Si usa aprendo il sito, da computer o da telefono. Non si installa niente. È la scelta più semplice." },
      { value: "pwa", label: "Da browser e installabile sul telefono", help: "Oltre che dal browser, l'utente può aggiungerla alla schermata home del telefono e aprirla come un'app (si chiama PWA), senza passare da App Store o Google Play." },
    ],
  },
  {
    id: "stores",
    section: "Funzioni",
    text: "Su quali telefoni deve funzionare?",
    kind: "single",
    show: [T("mobile")],
    options: [
      { value: "both", label: "iPhone e Android", help: "Un'unica app che funziona su entrambi i tipi di telefono. Copre più persone; si pubblica su due store.", logos: ["Apple", "Google Play"] },
      { value: "ios", label: "Solo iPhone", help: "L'app esce solo su App Store. Serve un account sviluppatore Apple a pagamento.", logos: ["Apple"] },
      { value: "android", label: "Solo Android", help: "L'app esce solo su Google Play. Serve un account sviluppatore Google (pagamento una tantum).", logos: ["Google Play"] },
    ],
  },
  {
    id: "languages",
    section: "Funzioni",
    text: "In quali lingue deve essere?",
    kind: "single",
    show: [T("sito", "webapp", "ecommerce", "mobile")],
    options: [
      { value: "it", label: "Solo italiano", help: "Tutti i testi sono in italiano. Più semplice e veloce da fare.", flags: ["it"] },
      { value: "multi", label: "Più lingue", help: "Il prodotto nasce pronto per essere tradotto, con un selettore di lingua. Esempio: italiano e inglese, aggiungendone altre quando serve.", flags: ["it", "gb", "fr", "de", "es"] },
    ],
  },

  {
    id: "domain",
    section: "Pubblicazione",
    text: "Vuoi un dominio tuo?",
    kind: "single",
    show: [T("sito", "webapp", "ecommerce")],
    options: [
      { value: "own", label: "Sì, dominio proprio", help: "Il prodotto vive su un indirizzo tutto tuo, per esempio miosito.it. Più professionale; il dominio costa in genere pochi euro all'anno." },
      { value: "free", label: "No, va bene quello gratuito del servizio", help: "Il prodotto usa l'indirizzo gratuito del servizio, per esempio nome.vercel.app. Nessun costo, va bene per provare ma è meno professionale." },
    ],
  },
  {
    id: "staging",
    section: "Pubblicazione",
    text: "Vuoi un ambiente di prova separato da quello vero?",
    kind: "single",
    show: [T("sito", "webapp", "mobile")],
    options: yn(
      "Esiste una copia del prodotto dove provare le modifiche prima che le vedano i clienti. Più sicuro, un po' più lavoro da gestire.",
      "Le modifiche vanno direttamente nella versione vera. Più semplice, ma un errore lo vedono subito i clienti.",
    ),
  },

  {
    id: "control",
    section: "Controllo e scala",
    text: "Che strumenti di controllo ti servono?",
    note: "Puoi sceglierne più di una, o nessuna.",
    kind: "multi",
    optional: true,
    show: [T("sito", "webapp", "ecommerce", "mobile")],
    options: [
      { value: "admin", label: "Pannello admin", help: "Una pagina riservata a te dove gestisci utenti e contenuti senza toccare il codice. Esempio: vedere chi si è iscritto o nascondere un contenuto." },
      { value: "stats", label: "Statistiche di utilizzo", help: "Numeri su come viene usato il prodotto: quante visite, quali pagine, da dove arrivano le persone." },
      { value: "errors", label: "Monitoraggio errori", help: "Ti avvisa quando qualcosa si rompe per un cliente, con i dettagli per capire perché. Esempio: una mail \"il pagamento ha dato errore a un utente\".", logos: ["Sentry"] },
    ],
  },
  {
    id: "scale",
    section: "Controllo e scala",
    text: "Quanti utenti prevedi nei primi 6 mesi?",
    kind: "single",
    options: [
      { value: "tens", label: "Decine", help: "Un gruppo piccolo, fino a un centinaio di persone. Bastano servizi semplici e piani gratuiti." },
      { value: "hundreds", label: "Centinaia", help: "Da un centinaio a qualche migliaio di persone. Servono piani a pagamento di base e un po' di attenzione alle prestazioni." },
      { value: "thousands", label: "Migliaia", help: "Parecchie migliaia di persone. L'architettura va pensata per reggere il carico e i costi crescono." },
    ],
  },

  {
    id: "agentLang",
    section: "Per il tuo Agent",
    text: "Con che lingua vuoi poi continuare la conversazione con il tuo Agent?",
    help: "L'Agent è Codex o ChatGPT. Il prompt è in inglese, ma risponderà in questa lingua.",
    kind: "single",
    options: [
      { value: "it", label: "Italiano", flags: ["it"] },
      { value: "en", label: "Inglese", flags: ["gb"] },
      { value: "es", label: "Spagnolo", flags: ["es"] },
      { value: "fr", label: "Francese", flags: ["fr"] },
      { value: "de", label: "Tedesco", flags: ["de"] },
    ],
  },
  {
    id: "idea",
    section: "Per il tuo Agent",
    text: "Descrizione dell'idea (facoltativa)",
    help: "Se la scrivi finisce nel prompt. Se la lasci vuota, nel prompt trovi il segnaposto [DESCRIVI QUI L'IDEA] da compilare prima di incollare.",
    kind: "text",
    optional: true,
  },
];

export function isVisible(q: Question, answers: Answers): boolean {
  if (!q.show) return true;
  return q.show.every((c) => {
    const v = answers[c.q];
    return typeof v === "string" && c.in.includes(v);
  });
}

export function visibleQuestions(answers: Answers): Question[] {
  return QUESTIONS.filter((q) => isVisible(q, answers));
}

// Toglie le risposte a domande che, con le scelte attuali, non sono visibili
// (per esempio se cambi il tipo di prodotto dopo aver risposto).
export function pruneAnswers(answers: Answers): Answers {
  const clean: Answers = {};
  for (const q of QUESTIONS) {
    if (!isVisible(q, clean)) continue;
    const v = answers[q.id];
    if (v !== undefined) clean[q.id] = v;
  }
  return clean;
}

export function missingRequired(answers: Answers): string[] {
  return visibleQuestions(answers)
    .filter((q) => q.kind === "single" && !q.optional)
    .filter((q) => typeof answers[q.id] !== "string" || answers[q.id] === "")
    .map((q) => q.id);
}

export function optionLabel(q: Question, value: string): string {
  return q.options?.find((o) => o.value === value)?.label ?? value;
}

export function allLogoNames(): string[] {
  const names = new Set<string>();
  for (const q of QUESTIONS) {
    q.logos?.forEach((n) => names.add(n));
    q.options?.forEach((o) => o.logos?.forEach((n) => names.add(n)));
  }
  return [...names];
}
