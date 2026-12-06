import {
  Answers,
  TYPE_LABELS,
  optionLabel,
  visibleQuestions,
} from "./questions";
import { Logo, getLogo } from "./logos";

export type StackItem = {
  name: string;
  role: string;
  why: string;
  setup: string[];
  logo: Logo;
};
export type Report = {
  type: string;
  typeLabel: string;
  summary: { label: string; value: string }[];
  stack: StackItem[];
  features: string[];
  warnings: string[];
  envVars: string[];
  promptCodex: string;
  promptChatGPT: string;
  markdown: string;
};

const LOGGED = ["email", "magic", "google", "email_google"];
const LANG: Record<string, string> = {
  it: "Italian",
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
};
const TYPE_EN: Record<string, string> = {
  sito: "a marketing website",
  webapp: "a web application (SaaS)",
  ecommerce: "an e-commerce store",
  mobile: "a mobile app for iPhone and Android",
  automazione: "an automation or script that runs without user interaction",
  estensione: "a browser extension",
};

function setupSteps(name: string): string[] {
  const steps: Record<string, string[]> = {
    "Next.js": [
      "Crea il progetto con TypeScript e attiva il controllo degli errori.",
      "Collega il repository GitHub prima di iniziare le funzioni principali.",
      "Aggiungi le variabili d'ambiente solo sul server o nel provider di hosting.",
    ],
    TypeScript: [
      "Attiva la modalità strict nel file tsconfig.",
      "Non disattivare gli errori di tipo: vanno risolti, non nascosti.",
    ],
    Supabase: [
      "Crea un progetto nella regione europea più vicina ai tuoi utenti.",
      "Crea le tabelle e abilita Row Level Security su ciascuna.",
      "Aggiungi le chiavi pubbliche al frontend e conserva la service role solo sul server.",
    ],
    Stripe: [
      "Crea prodotti e prezzi in modalità test.",
      "Configura un webhook verso il server e verifica sempre la firma.",
      "Aggiungi le chiavi del test alle variabili d'ambiente prima di testare i pagamenti.",
    ],
    Vercel: [
      "Importa il repository GitHub e verifica la prima anteprima di deploy.",
      "Copia tutte le variabili d'ambiente nel progetto Vercel.",
      "Collega dominio e produzione solo dopo aver verificato l'anteprima.",
    ],
    Astro: [
      "Crea il progetto con TypeScript e definisci le pagine principali.",
      "Ottimizza immagini e metadati prima della pubblicazione.",
    ],
    Cloudflare: [
      "Collega il repository al progetto Pages.",
      "Imposta build e cartella di output, poi verifica l'anteprima.",
    ],
    Shopify: [
      "Configura paese, valuta, tasse, spedizioni e metodi di pagamento.",
      "Carica prodotti e collezioni prima di personalizzare il tema.",
      "Fai un ordine di prova prima di aprire il negozio.",
    ],
    Expo: [
      "Crea il progetto con TypeScript e testa subito su un telefono reale.",
      "Configura gli identificativi iOS e Android prima della prima build.",
    ],
    "RevenueCat": [
      "Crea i prodotti negli store e collegali alle entitlement di RevenueCat.",
      "Testa gli acquisti sandbox prima di inviare l'app agli store.",
    ],
    "Expo Notifications": [
      "Configura le credenziali push Apple e Google.",
      "Registra e prova un token di un dispositivo reale.",
    ],
    n8n: [
      "Crea le credenziali dei servizi collegati nel vault di n8n.",
      "Costruisci e prova ogni passaggio con dati fittizi.",
      "Attiva il workflow solo dopo aver configurato gestione errori e avvisi.",
    ],
    Docker: [
      "Definisci il file docker-compose e salva le variabili in un file separato.",
      "Avvia una copia locale e verifica il riavvio automatico del servizio.",
    ],
    "Trigger.dev": [
      "Collega il progetto e configura la chiave segreta nel provider.",
      "Crea un job di prova e verifica log, retry e pianificazione.",
    ],
    Python: [
      "Crea un ambiente virtuale e blocca le dipendenze in requirements.txt.",
      "Metti chiavi e configurazioni in un file .env che non entra in Git.",
    ],
    GitHub: [
      "Crea un repository privato e proteggi il branch principale.",
      "Configura Actions con i segreti solo nelle impostazioni del repository.",
    ],
    WXT: [
      "Crea l'estensione con Manifest V3 e TypeScript.",
      "Carica la build di sviluppo in Chrome e verifica permessi e pagine supportate.",
    ],
    "Chrome Web Store": [
      "Prepara icone, screenshot, privacy policy e descrizione della scheda.",
      "Carica una build di prova e completa la revisione prima del lancio.",
    ],
    Resend: [
      "Verifica il dominio di invio e configura il mittente.",
      "Invia una mail di prova dall'ambiente di sviluppo.",
    ],
    Anthropic: [
      "Salva la chiave solo nel server e imposta un limite di spesa.",
      "Registra gli errori e prova richieste brevi prima di usare dati reali.",
    ],
    ElevenLabs: [
      "Conserva la chiave sul server e configura limiti di consumo.",
      "Prova una richiesta di sintesi e una di trascrizione con dati fittizi.",
    ],
    "Plausible Analytics": [
      "Crea il sito nel pannello e aggiungi lo script nel layout globale.",
      "Verifica una visita di prova e gli obiettivi necessari.",
    ],
    Sentry: [
      "Crea il progetto e salva il DSN nelle variabili d'ambiente.",
      "Invia un errore di prova per verificare che gli avvisi funzionino.",
    ],
  };
  return steps[name] ?? [
    "Crea l'account o il progetto nel servizio.",
    "Salva credenziali e configurazioni nelle variabili d'ambiente, non nel codice.",
    "Fai una prova isolata prima di collegarlo al prodotto.",
  ];
}

type Stk = { it: StackItem; en: string };

export function buildReport(answers: Answers): Report {
  const type = String(answers.type ?? "");
  const s = (id: string) =>
    typeof answers[id] === "string" ? (answers[id] as string) : "";
  const m = (id: string) =>
    Array.isArray(answers[id]) ? (answers[id] as string[]) : [];

  const login = LOGGED.includes(s("login"));
  const payments = ["once", "subscription", "usage"].includes(s("payments"));
  const needsDb = s("db") === "yes" || login || payments;
  const uploads = s("uploads") === "yes";
  const realtime = s("realtime") === "yes";
  const sensitive = s("sensitive") === "yes";
  const aiText = ["text", "both"].includes(s("ai"));
  const aiVoice = ["voice", "both"].includes(s("ai"));
  const comms = m("comms");
  const integrations = m("integrations");
  const control = m("control");
  const multiLang = s("languages") === "multi";
  const roles = s("roles");
  const invite = s("signup") === "invite";

  const stk: Stk[] = [];
  const env: string[] = [];
  const features: { it: string; en: string }[] = [];
  const warnings: string[] = [];
  const cons: string[] = [];

  const add = (
    name: string,
    role: string,
    why: string,
    en: string,
    vars: string[] = [],
  ) => {
    stk.push({ it: { name, role, why, setup: setupSteps(name), logo: getLogo(name) }, en });
    env.push(...vars);
  };
  const feat = (it: string, en: string) => features.push({ it, en });
  const hasStack = (name: string) => stk.some((x) => x.it.name === name);

  const pub =
    type === "mobile"
      ? "EXPO_PUBLIC_"
      : type === "webapp" || (type === "sito" && login)
        ? "NEXT_PUBLIC_"
        : "";

  const supabaseVars = [
    `${pub}SUPABASE_URL`,
    `${pub}SUPABASE_PUBLISHABLE_KEY`,
    "SUPABASE_SERVICE_ROLE_KEY (server only)",
  ];
  const stripeVars = [
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    `${pub}STRIPE_PUBLISHABLE_KEY`,
  ];

  // ---------- Stack per tipo ----------
  if (type === "webapp") {
    add(
      "Next.js",
      "Interfaccia e server",
      "Interfaccia e parte server stanno nello stesso progetto, con un solo deploy.",
      "Next.js (App Router) with TypeScript for UI and server code in one project",
    );
    add(
      "TypeScript",
      "Linguaggio",
      "Gli errori si scoprono mentre scrivi, non quando il cliente usa il prodotto.",
      "TypeScript in strict mode",
    );
    if (needsDb || uploads || realtime) {
      const parts = [
        "database Postgres",
        login ? "login" : "",
        uploads ? "archivio file" : "",
        realtime ? "tempo reale" : "",
      ].filter(Boolean);
      add(
        "Supabase",
        parts.join(", "),
        "Un unico servizio copre dati, accesso e file, con regole di sicurezza per riga (RLS).",
        `Supabase: Postgres database${login ? ", Auth" : ""}${uploads ? ", Storage" : ""}${realtime ? ", Realtime" : ""}, with Row Level Security on every table`,
        supabaseVars,
      );
    }
    if (payments)
      add(
        "Stripe",
        s("payments") === "once"
          ? "Pagamento singolo"
          : s("payments") === "subscription"
            ? "Abbonamenti"
            : "Fatturazione a consumo",
        "Gestisce carte, ricevute e addebiti ricorrenti senza che tu tocchi dati di carta.",
        `Stripe for ${s("payments") === "once" ? "one-time payments" : s("payments") === "subscription" ? "subscriptions" : "usage-based billing"} (Checkout, webhooks, customer portal)`,
        stripeVars,
      );
    if (comms.includes("email") || s("login") === "magic" || payments)
      add(
        "Resend",
        "Email transazionali",
        "Per link di accesso, ricevute e promemoria con un solo servizio.",
        "Resend for transactional email",
        ["RESEND_API_KEY"],
      );
    if (aiText)
      add(
        "Anthropic",
        "Modello di testo (Claude)",
        "Le chiamate al modello partono dal server, così la chiave resta segreta.",
        "Anthropic Claude API, called only from the server",
        ["ANTHROPIC_API_KEY"],
      );
    if (aiVoice)
      add(
        "ElevenLabs",
        "Voce e trascrizione",
        "Sintesi vocale e trascrizione del parlato in un unico servizio.",
        "ElevenLabs for text-to-speech and speech-to-text, called only from the server",
        ["ELEVENLABS_API_KEY"],
      );
    if (comms.includes("push") && s("platform") === "pwa")
      add(
        "Web Push",
        "Notifiche push",
        "Standard del browser, serve una PWA installata.",
        "Web Push with a service worker (PWA)",
        ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY"],
      );
    if (comms.includes("sms"))
      add(
        "Fornitore SMS o WhatsApp",
        "Messaggi (per esempio Twilio)",
        "Servizio esterno a pagamento, si paga per messaggio.",
        "An SMS/WhatsApp provider (for example Twilio) behind a small server-side wrapper",
        ["SMS_PROVIDER_API_KEY"],
      );
    if (integrations.includes("google"))
      add(
        "Google",
        "Calendar, Drive o Gmail",
        "Accesso ai dati Google dell'utente con il suo consenso (OAuth).",
        "Google APIs with OAuth consent",
        ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      );
    if (control.includes("stats"))
      add(
        "Plausible Analytics",
        "Statistiche",
        "Statistiche semplici e rispettose della privacy, senza banner cookie in molti casi.",
        "Plausible Analytics (privacy-friendly)",
      );
    if (control.includes("errors"))
      add(
        "Sentry",
        "Monitoraggio errori",
        "Ti avvisa quando qualcosa si rompe per un cliente.",
        "Sentry error monitoring",
        ["SENTRY_DSN"],
      );
    add(
      "Vercel",
      "Hosting",
      "Ogni push su GitHub pubblica il sito; le anteprime sono automatiche.",
      "Vercel hosting with preview deployments, connected to a private GitHub repository",
    );
  }

  if (type === "sito") {
    if (!login) {
      add(
        "Astro",
        "Sito",
        "Pagine veloci con pochissimo codice nel browser: ideale per contenuti da leggere.",
        "Astro static site with TypeScript",
      );
      add(
        "Cloudflare",
        "Hosting",
        "Hosting statico gratuito e veloce per siti senza logica per utente.",
        "Static hosting on Cloudflare Pages (Vercel is an acceptable alternative)",
      );
    } else {
      add(
        "Next.js",
        "Sito con accesso",
        "Con login serve logica per utente, quindi Astro non basta.",
        "Next.js with TypeScript, because the site has user accounts",
      );
      add(
        "Supabase",
        "Login e dati",
        "Account e dati utente con regole di sicurezza per riga.",
        "Supabase Auth and Postgres with Row Level Security",
        supabaseVars,
      );
      add(
        "Vercel",
        "Hosting",
        "Pubblicazione automatica a ogni push su GitHub.",
        "Vercel hosting connected to a private GitHub repository",
      );
    }
    if (control.includes("stats"))
      add(
        "Plausible Analytics",
        "Statistiche",
        "Statistiche semplici e rispettose della privacy.",
        "Plausible Analytics (privacy-friendly)",
      );
    if (control.includes("errors"))
      add(
        "Sentry",
        "Monitoraggio errori",
        "Ti avvisa quando qualcosa si rompe.",
        "Sentry error monitoring",
        ["SENTRY_DSN"],
      );
  }

  if (type === "ecommerce") {
    add(
      "Shopify",
      "Negozio completo",
      "Checkout, pagamenti, spedizioni, tasse e hosting sono già inclusi: tu lavori su prodotti e tema.",
      "Shopify as the whole store (checkout, payments, shipping, tax, hosting), customized through a theme",
    );
    if (s("shopType") === "digital")
      add(
        "App Shopify per prodotti digitali",
        "Consegna dei file",
        "Shopify di base vende prodotti fisici: per file, corsi e licenze serve un'app.",
        "A Shopify app for digital product delivery",
      );
    if (s("shopType") === "subscription")
      add(
        "App Shopify per abbonamenti",
        "Addebiti ricorrenti",
        "Gli abbonamenti si gestiscono con un'app apposita.",
        "A Shopify subscriptions app for recurring billing",
      );
    if (multiLang)
      add(
        "Shopify Markets",
        "Più lingue e paesi",
        "Gestione di lingue e valute dentro Shopify.",
        "Shopify Markets for multiple languages and currencies",
      );
    if (control.includes("stats"))
      add(
        "Shopify Analytics",
        "Statistiche",
        "Già inclusi nel pannello di Shopify.",
        "Shopify built-in analytics",
      );
  }

  if (type === "mobile") {
    add(
      "Expo",
      "App per iPhone e Android",
      "Un solo codice per entrambi i telefoni e build nel cloud senza Mac dedicato.",
      "Expo (React Native) with TypeScript, builds through EAS",
    );
    add(
      "TypeScript",
      "Linguaggio",
      "Gli errori si scoprono mentre scrivi.",
      "TypeScript in strict mode",
    );
    if (needsDb || uploads || realtime)
      add(
        "Supabase",
        "Dati, login e file",
        "Un unico servizio per dati, accesso e archivio file.",
        `Supabase: Postgres${login ? ", Auth" : ""}${uploads ? ", Storage" : ""}${realtime ? ", Realtime" : ""}, with Row Level Security`,
        supabaseVars,
      );
    if (payments) {
      add(
        "RevenueCat",
        "Acquisti dentro l'app",
        "Apple e Google chiedono di norma i loro acquisti interni per contenuti digitali: Stripe da solo non basta.",
        "RevenueCat for in-app purchases and subscriptions (App Store and Google Play)",
        ["REVENUECAT_API_KEY"],
      );
      add(
        "Stripe",
        "Pagamenti sul web",
        "Solo per acquisti fuori dall'app, per esempio dal sito.",
        "Stripe only for purchases made outside the app (web)",
        stripeVars,
      );
    }
    if (comms.includes("push"))
      add(
        "Expo Notifications",
        "Notifiche push",
        "Notifiche push integrate in Expo per iPhone e Android.",
        "Expo push notifications",
      );
    if (comms.includes("email"))
      add(
        "Resend",
        "Email transazionali",
        "Per link di accesso e ricevute.",
        "Resend for transactional email, sent from a server function",
        ["RESEND_API_KEY"],
      );
    if (aiText)
      add(
        "Anthropic",
        "Modello di testo (Claude)",
        "Le chiamate partono da un server tuo, mai dall'app: la chiave resterebbe esposta.",
        "Anthropic Claude API, called only from a server function (never from the app)",
        ["ANTHROPIC_API_KEY"],
      );
    if (aiVoice)
      add(
        "ElevenLabs",
        "Voce e trascrizione",
        "Chiamate da server per non esporre la chiave.",
        "ElevenLabs for speech, called only from a server function",
        ["ELEVENLABS_API_KEY"],
      );
    if (control.includes("errors"))
      add(
        "Sentry",
        "Monitoraggio errori",
        "Ti avvisa dei crash sui telefoni degli utenti.",
        "Sentry crash reporting",
        ["SENTRY_DSN"],
      );
  }

  if (type === "automazione") {
    const owner = s("owner");
    if (owner === "visual") {
      add(
        "n8n",
        "Flussi visuali",
        "Si costruiscono collegando blocchi, con centinaia di integrazioni pronte.",
        "n8n for visual workflows",
        ["N8N_ENCRYPTION_KEY"],
      );
      add(
        "Docker",
        "Dove gira",
        "n8n si avvia in un contenitore, in locale o su un piccolo server.",
        "Docker to run n8n",
      );
    } else if (owner === "typescript") {
      add(
        "Trigger.dev",
        "Lavori in background",
        "Programmazione, ripetizioni automatiche e osservabilità per funzioni TypeScript.",
        "Trigger.dev for scheduled and background jobs in TypeScript",
        ["TRIGGER_SECRET_KEY"],
      );
      add(
        "TypeScript",
        "Linguaggio",
        "Lo stesso linguaggio del resto del tuo stack.",
        "TypeScript in strict mode",
      );
    } else {
      add(
        "Python",
        "Script",
        "Il più comodo per elaborare dati e file.",
        "Python 3 with a virtual environment and a requirements file",
      );
      add(
        "GitHub",
        "Esecuzione programmata",
        "GitHub Actions può lanciare lo script a orari fissi senza un server tuo.",
        "GitHub Actions to run the script on a schedule",
      );
    }
    if (needsDb)
      add(
        "Supabase",
        "Dati",
        "Dove l'automazione salva e rilegge le informazioni.",
        "Supabase Postgres to store data",
        supabaseVars,
      );
    if (comms.includes("email"))
      add(
        "Resend",
        "Email",
        "Per inviare messaggi dall'automazione.",
        "Resend for outgoing email",
        ["RESEND_API_KEY"],
      );
    if (aiText)
      add(
        "Anthropic",
        "Modello di testo (Claude)",
        "Per classificare, riassumere o decidere dentro il flusso.",
        "Anthropic Claude API",
        ["ANTHROPIC_API_KEY"],
      );
    if (aiVoice)
      add(
        "ElevenLabs",
        "Voce e trascrizione",
        "Per trascrivere o generare audio.",
        "ElevenLabs for speech",
        ["ELEVENLABS_API_KEY"],
      );
    if (integrations.includes("google"))
      add(
        "Google",
        "Calendar, Drive o Gmail",
        "Accesso ai servizi Google con OAuth.",
        "Google APIs with OAuth",
        ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      );
  }

  if (type === "estensione") {
    add(
      "WXT",
      "Strumento di sviluppo",
      "È oggi il più consigliato per i progetti nuovi e funziona su più browser.",
      "WXT framework with TypeScript (Manifest V3)",
    );
    add(
      "TypeScript",
      "Linguaggio",
      "Gli errori si scoprono mentre scrivi.",
      "TypeScript in strict mode",
    );
    if (login || payments || needsDb || aiText || aiVoice) {
      add(
        "Vercel",
        "Server di supporto",
        "Un'estensione non può custodire segreti: login, pagamenti e AI passano da un piccolo server.",
        "A small backend on Vercel for anything that needs secrets (auth, payments, AI)",
      );
    }
    if (needsDb)
      add(
        "Supabase",
        login ? "Login e dati" : "Dati",
        "Account e dati degli utenti con regole di sicurezza per riga.",
        `Supabase Postgres${login ? " and Auth" : ""} with Row Level Security`,
        supabaseVars,
      );
    if (payments)
      add(
        "Stripe",
        "Pagamenti",
        "Abbonamento o pagamento gestito dal server di supporto.",
        "Stripe, handled by the backend",
        stripeVars,
      );
    if (aiText)
      add(
        "Anthropic",
        "Modello di testo (Claude)",
        "Chiamato dal server di supporto, mai dentro l'estensione.",
        "Anthropic Claude API, called only from the backend",
        ["ANTHROPIC_API_KEY"],
      );
    if (aiVoice)
      add(
        "ElevenLabs",
        "Voce e trascrizione",
        "Chiamato dal server di supporto.",
        "ElevenLabs, called only from the backend",
        ["ELEVENLABS_API_KEY"],
      );
    add(
      "Chrome Web Store",
      "Pubblicazione",
      "Dove gli utenti installano l'estensione.",
      "Publish through the Chrome Web Store",
    );
  }

  // ---------- Funzioni in ordine ----------
  if (type === "webapp") {
    feat("Progetto base: Next.js con TypeScript, repository GitHub privato e anteprima su Vercel.", "Project base: Next.js with TypeScript, private GitHub repository and a Vercel preview deployment.");
    if (needsDb || login)
      feat(
        `Database e schema iniziale${login ? ", login" : ""}${roles === "admin" ? ", ruolo admin" : roles === "team" ? ", organizzazioni e team con dati separati" : ""}${invite ? ", registrazione solo su invito" : ""}. Regole RLS su ogni tabella.`,
        `Database and initial schema${login ? ", authentication" : ""}${roles === "admin" ? ", admin role" : roles === "team" ? ", organizations and teams with isolated data" : ""}${invite ? ", invite-only sign-up" : ""}. RLS policies on every table.`,
      );
    feat("Funzione principale del prodotto, come descritta nell'idea.", "The core feature of the product, as described in the idea.");
    if (uploads) feat("Caricamento di file e immagini con regole di accesso.", "File and image uploads with access rules.");
    if (realtime) feat("Aggiornamenti in tempo reale.", "Real-time updates.");
    if (aiText || aiVoice) feat("Integrazione AI, sempre da funzioni lato server.", "AI integration, always from server-side functions.");
    if (integrations.includes("google")) feat("Collegamento a Google con consenso dell'utente.", "Google integration with user consent.");
    if (integrations.includes("webhook")) feat("Ricezione di webhook con verifica della firma.", "Incoming webhooks with signature verification.");
    if (payments)
      feat(
        `Pagamenti Stripe in modalità di prova: prodotti e prezzi, checkout, webhook, portale cliente${s("trial") === "yes" ? ", prova gratuita" : ""}${s("invoicing") === "yes" ? ", collegamento a un servizio di fatturazione elettronica" : ""}.`,
        `Stripe payments in test mode: products and prices, checkout, webhook, customer portal${s("trial") === "yes" ? ", free trial" : ""}${s("invoicing") === "yes" ? ", integration with an Italian e-invoicing (SDI) service" : ""}.`,
      );
    if (comms.includes("email") || s("login") === "magic") feat("Email transazionali.", "Transactional emails.");
    if (comms.includes("push")) feat("Notifiche push.", "Push notifications.");
    if (comms.includes("sms")) feat("Invio di SMS o WhatsApp.", "SMS or WhatsApp sending.");
    if (control.includes("admin")) feat("Pannello admin riservato.", "Restricted admin panel.");
    if (control.includes("stats")) feat("Statistiche di utilizzo.", "Usage analytics.");
    if (control.includes("errors")) feat("Monitoraggio errori.", "Error monitoring.");
    if (multiLang) feat("Predisposizione per più lingue.", "Internationalization set up for more languages.");
    feat(
      `${s("staging") === "yes" ? "Ambiente di prova separato, poi " : ""}${s("domain") === "own" ? "dominio proprio, " : ""}passaggio di Stripe in produzione e controllo finale (privacy, termini, test).`,
      `${s("staging") === "yes" ? "A separate staging environment, then " : ""}${s("domain") === "own" ? "custom domain, " : ""}switch Stripe to live mode and run a launch checklist (privacy, terms, tests).`,
    );
  }

  if (type === "sito") {
    feat("Struttura delle pagine e contenuti.", "Page structure and content.");
    feat("Design responsive, leggibile da telefono.", "Responsive design that reads well on phones.");
    if (login) feat("Account utente e aree riservate.", "User accounts and protected areas.");
    if (multiLang) feat("Predisposizione per più lingue.", "Internationalization for more languages.");
    feat("Velocità e SEO di base: titoli, descrizioni, sitemap, immagini ottimizzate.", "Performance and basic SEO: titles, descriptions, sitemap, optimized images.");
    if (control.includes("stats")) feat("Statistiche di visita.", "Visit analytics.");
    if (control.includes("errors")) feat("Monitoraggio errori.", "Error monitoring.");
    feat(
      `${s("staging") === "yes" ? "Ambiente di prova separato, poi " : ""}${s("domain") === "own" ? "dominio proprio e " : ""}pubblicazione.`,
      `${s("staging") === "yes" ? "A separate staging environment, then " : ""}${s("domain") === "own" ? "custom domain and " : ""}go live.`,
    );
  }

  if (type === "ecommerce") {
    feat("Creazione del negozio Shopify e impostazioni di base (paese, valuta, tasse, spedizioni).", "Create the Shopify store and base settings (country, currency, tax, shipping).");
    feat("Caricamento prodotti, collezioni e pagine legali.", "Products, collections and legal pages.");
    feat("Personalizzazione del tema.", "Theme customization.");
    if (s("shopType") === "digital") feat("Consegna automatica dei prodotti digitali.", "Automatic delivery of digital products.");
    if (s("shopType") === "subscription") feat("Piani di abbonamento.", "Subscription plans.");
    if (multiLang) feat("Lingue e valute aggiuntive.", "Additional languages and currencies.");
    if (control.includes("stats")) feat("Statistiche di vendita e visite.", "Sales and traffic analytics.");
    feat(
      `${s("domain") === "own" ? "Collegamento del dominio proprio, " : ""}ordine di prova e pubblicazione.`,
      `${s("domain") === "own" ? "Connect the custom domain, " : ""}place a test order and go live.`,
    );
  }

  if (type === "mobile") {
    feat("Progetto base: Expo con TypeScript, repository GitHub privato e prima build di prova.", "Project base: Expo with TypeScript, private GitHub repository and a first test build.");
    if (needsDb || login)
      feat(
        `Database e schema iniziale${login ? ", login" : ""}${roles === "admin" ? ", ruolo admin" : roles === "team" ? ", organizzazioni e team" : ""}. Regole RLS su ogni tabella.`,
        `Database and initial schema${login ? ", authentication" : ""}${roles === "admin" ? ", admin role" : roles === "team" ? ", organizations and teams" : ""}. RLS policies on every table.`,
      );
    feat("Funzione principale del prodotto, come descritta nell'idea.", "The core feature of the product, as described in the idea.");
    if (uploads) feat("Caricamento di foto e file.", "Photo and file uploads.");
    if (realtime) feat("Aggiornamenti in tempo reale.", "Real-time updates.");
    if (aiText || aiVoice) feat("Integrazione AI tramite una funzione lato server.", "AI integration through a server function.");
    if (payments) feat("Acquisti nell'app con RevenueCat, in modalità di prova.", "In-app purchases with RevenueCat, in sandbox mode.");
    if (comms.includes("push")) feat("Notifiche push.", "Push notifications.");
    if (comms.includes("email")) feat("Email transazionali.", "Transactional emails.");
    if (control.includes("errors")) feat("Monitoraggio dei crash.", "Crash reporting.");
    if (multiLang) feat("Predisposizione per più lingue.", "Localization for more languages.");
    feat("Test su telefoni veri, poi pubblicazione negli store (account sviluppatore, schede, revisione).", "Test on real devices, then store submission (developer accounts, listings, review).");
  }

  if (type === "automazione") {
    feat("Definizione dell'evento che avvia l'automazione (orario, webhook o azione manuale).", "Define the trigger (schedule, webhook or manual action).");
    feat("Passi principali del flusso, come descritto nell'idea.", "The main steps of the workflow, as described in the idea.");
    if (needsDb) feat("Salvataggio dei dati.", "Data persistence.");
    if (aiText || aiVoice) feat("Passaggio AI dentro il flusso.", "AI step inside the workflow.");
    if (integrations.includes("google")) feat("Collegamento a Google.", "Google integration.");
    if (integrations.includes("webhook")) feat("Ricezione di webhook con verifica della firma.", "Incoming webhooks with signature verification.");
    if (comms.length) feat("Invio dei messaggi finali.", "Sending the final messages.");
    feat("Gestione degli errori: ripetizioni automatiche e avviso se qualcosa fallisce.", "Error handling: retries and an alert when something fails.");
    feat("Messa in esecuzione dove resta sempre acceso.", "Deploy somewhere that stays always on.");
  }

  if (type === "estensione") {
    feat("Progetto base: WXT con TypeScript e prima versione caricabile in Chrome.", "Project base: WXT with TypeScript and a first version loadable in Chrome.");
    feat("Funzione principale, come descritta nell'idea.", "The core feature, as described in the idea.");
    if (login || needsDb) feat("Account e dati tramite il server di supporto.", "Accounts and data through the backend.");
    if (payments) feat("Pagamento o abbonamento gestito dal server di supporto.", "Payment or subscription handled by the backend.");
    if (aiText || aiVoice) feat("Integrazione AI tramite il server di supporto.", "AI integration through the backend.");
    feat("Pagina di presentazione, informativa privacy e pubblicazione sul Chrome Web Store.", "Listing page, privacy policy and Chrome Web Store submission.");
  }

  // ---------- Vincoli per i prompt ----------
  cons.push("Never put API keys or secrets in source code. Read them from environment variables and provide a .env.example with names only.");
  if (hasStack("Supabase")) cons.push("Enable Row Level Security on every table and write explicit policies. Use the service role key on the server only.");
  if (hasStack("Stripe")) cons.push("Stripe stays in test mode until I explicitly say otherwise. Verify the webhook signature and make webhook handling idempotent.");
  if (aiText || aiVoice) cons.push("Call AI providers only from server-side code, never from the browser or the app.");
  if (sensitive) cons.push("The product handles sensitive personal data: minimize what is stored, keep data in the EU where possible, and flag every GDPR implication you notice.");
  if (s("scale") === "thousands") cons.push("Plan for thousands of users: add database indexes, pagination, and avoid per-request work that grows with data size.");
  if (type === "mobile" && payments) cons.push("Digital goods sold inside the app must use the store in-app purchase systems.");

  // ---------- Avvertenze ----------
  if (hasStack("Supabase"))
    warnings.push("Supabase gratuito permette solo 2 progetti attivi e mette in pausa quelli senza uso per circa una settimana. Per un prodotto vero serve il piano a pagamento.");
  if (hasStack("Vercel") && (payments || type === "ecommerce"))
    warnings.push("Il piano Hobby di Vercel è pensato per uso non commerciale: quando incassi serve il piano Pro.");
  if (sensitive)
    warnings.push("Dati sensibili: servono informativa privacy, contratti con i fornitori che trattano i dati, dati in Europa e un registro dei trattamenti. Chiedi un parere a un professionista prima del lancio.");
  else if (login || needsDb || type === "ecommerce")
    warnings.push("Anche senza dati sensibili, raccogliere email e dati degli utenti richiede informativa privacy e cookie policy.");
  if (aiText || aiVoice)
    warnings.push("L'AI si paga a consumo e i testi degli utenti vengono inviati a un fornitore esterno: va scritto nell'informativa privacy e conviene fissare un limite di spesa.");
  if (s("invoicing") === "yes")
    warnings.push("Stripe non emette fatture elettroniche italiane. Serve un servizio di fatturazione elettronica con API, da collegare ai pagamenti.");
  if (s("payments") === "usage")
    warnings.push("La fatturazione a consumo richiede di misurare l'uso con precisione fin dal primo giorno: decidi prima cosa si conta.");
  if (type === "mobile")
    warnings.push("Per pubblicare servono un account sviluppatore Apple (circa 99 dollari l'anno) e uno Google Play (circa 25 dollari una tantum). Importi indicativi, da verificare. La revisione dello store può richiedere giorni.");
  if (type === "mobile" && payments)
    warnings.push("Apple e Google chiedono di norma i loro sistemi di acquisto interno per contenuti digitali, con una commissione. Verifica le regole attuali prima di fissare i prezzi.");
  if (type === "estensione")
    warnings.push("Un'estensione non può nascondere segreti: ogni chiave va tenuta sul server di supporto. La pubblicazione sul Chrome Web Store richiede una quota di registrazione una tantum (circa 5 dollari, da verificare).");
  if (type === "ecommerce")
    warnings.push("Un negozio su misura (al posto di Shopify) conviene di rado sotto circa 50.000 dollari al mese di incasso. È l'indicazione di una sola fonte: usala come ordine di grandezza.");
  if (type === "automazione" && s("owner") === "visual")
    warnings.push("n8n ha una licenza che limita certi usi commerciali se lo ospiti tu: leggila prima di venderne il risultato come servizio.");
  if (type === "automazione")
    warnings.push("Se l'automazione deve girare 24 ore su 24, il tuo Mac non basta: serve un server o un servizio cloud sempre acceso.");
  if (comms.includes("sms"))
    warnings.push("SMS e WhatsApp hanno un costo per messaggio e regole di consenso da rispettare.");
  if (s("scale") === "thousands")
    warnings.push("Con migliaia di utenti i piani gratuiti non bastano: controlla limiti e costi di ogni servizio prima del lancio.");
  warnings.push("Le chiavi dei servizi non vanno mai nel codice né nei prompt: solo nei file .env.local e nelle impostazioni del servizio di hosting.");

  // ---------- Riepilogo ----------
  const vis = visibleQuestions(answers);
  const summary: { label: string; value: string }[] = [];
  for (const q of vis) {
    if (q.kind === "text") continue;
    const a = answers[q.id];
    if (q.kind === "multi") {
      const arr = Array.isArray(a) ? a : [];
      summary.push({
        label: q.text,
        value: arr.length ? arr.map((v) => optionLabel(q, v)).join(", ") : "Nessuna",
      });
    } else if (typeof a === "string" && a) {
      summary.push({ label: q.text, value: optionLabel(q, a) });
    }
  }

  const idea = (s("idea") || "").trim() || "[DESCRIVI QUI L'IDEA]";
  const lang = LANG[s("agentLang")] ?? "Italian";
  const typeEn = TYPE_EN[type] ?? "a digital product";
  const uiLine = multiLang
    ? "All text visible to end users is in Italian, with the structure ready for more languages (ask me which ones before adding them)."
    : "All text visible to end users is in Italian.";
  const stackEn = stk.map((x) => x.en);
  const featEn = features.map((f, i) => `${i + 1}. ${f.en}`);
  const uniqueEnv = [...new Set(env)];
  const envLines = uniqueEnv.length ? uniqueEnv : ["None for now"];

  const promptCodex = [
    "Project brief",
    "",
    "Idea",
    idea,
    "",
    "Product type",
    typeEn.charAt(0).toUpperCase() + typeEn.slice(1),
    "",
    "How we work",
    `Talk to me in ${lang}. Write code, comments, commit messages and file names in English.`,
    uiLine,
    "Work in small steps. After each step, tell me what changed, how to run and test it, then wait for my confirmation before the next step.",
    "Do not invent product decisions. If something is unclear, ask me.",
    "",
    "Stack",
    ...stackEn,
    "",
    "Build order",
    ...featEn,
    "",
    "Constraints",
    ...cons,
    "",
    "Environment variables. Names only, I fill in the values.",
    ...envLines,
    "",
    "Visual style",
    "No gradients, no emojis, no decorative subtitles or taglines. Plain, readable and minimal.",
    "",
    "First task",
    "Read this brief. In five lines, tell me what you understood about the product and the stack. List any questions you have. Then do step 1 only and stop.",
  ].join("\n");

  const promptChatGPT = [
    "You are my senior full-stack developer and technical mentor. I am not a professional developer, so explain decisions briefly and in plain language, and add a one-line explanation whenever you use a technical term.",
    "",
    `I want to build ${typeEn}. Here is the idea:`,
    idea,
    "",
    `Please talk to me in ${lang}. Write code, comments and file names in English. ${uiLine}`,
    "",
    "I have already chosen the technical stack, so do not propose alternatives unless you see a real problem, and in that case tell me why:",
    ...stackEn,
    "",
    "Build it in this order, one step at a time:",
    ...featEn,
    "",
    "Rules I want you to follow:",
    ...cons,
    "After each step, tell me what changed and how to check that it works, then ask me to confirm before moving on.",
    "Do not make product decisions for me. Ask when something is unclear.",
    "No gradients, no emojis and no decorative subtitles in the interface. Keep it plain and readable.",
    "",
    "These are the environment variables the project will need. Use only these names, I will fill in the values myself:",
    ...envLines,
    "",
    "Start by telling me, in five lines, what you understood, and ask me any question you have. Then do step 1 only.",
  ].join("\n");

  // ---------- Esportazione testuale ----------
  const md: string[] = [];
  md.push(`Report Ainizia: ${TYPE_LABELS[type] ?? type}`, "");
  md.push("Riepilogo delle risposte", "");
  for (const r of summary) md.push(`${r.label}: ${r.value}`);
  md.push("", "Stack consigliato", "");
  for (const x of stk) md.push(`${x.it.name}: ${x.it.role}. ${x.it.why}`);
  md.push("", "Funzioni da costruire, in ordine", "");
  features.forEach((f, i) => md.push(`${i + 1}. ${f.it}`));
  md.push("", "Avvertenze", "");
  for (const w of warnings) md.push(w);
  md.push("", "Variabili d'ambiente. Solo i nomi.", "");
  for (const l of envLines) md.push(l);
  md.push("", "Prompt per Codex", "", promptCodex);
  md.push("", "Prompt per ChatGPT", "", promptChatGPT, "");

  return {
    type,
    typeLabel: TYPE_LABELS[type] ?? type,
    summary,
    stack: stk.map((x) => x.it),
    features: features.map((f) => f.it),
    warnings,
    envVars: uniqueEnv,
    promptCodex,
    promptChatGPT,
    markdown: md.join("\n"),
  };
}
