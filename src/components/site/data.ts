export type L = { it: string; en: string };

export type StackItem = { name: string; role: L; why: L };

export type StackType = {
  slug: string;
  name: L;
  short: L;
  items: StackItem[];
  features: L[];
  warnings: L[];
};

export const STACKS: StackType[] = [
  {
    slug: "sito-vetrina",
    name: { it: "Sito vetrina", en: "Showcase site" },
    short: { it: "Pagine veloci, quasi solo contenuto.", en: "Fast pages, mostly content." },
    items: [
      { name: "Astro", role: { it: "Il sito", en: "The site" }, why: { it: "Pagine leggerissime e ottime per i motori di ricerca.", en: "Very light pages that rank well in search." } },
      { name: "Cloudflare", role: { it: "Pubblicazione e dominio", en: "Hosting and domain" }, why: { it: "Gratis per siti semplici, veloce in tutto il mondo.", en: "Free for simple sites, fast worldwide." } },
    ],
    features: [
      { it: "Pagine e contenuti", en: "Pages and content" },
      { it: "Modulo di contatto", en: "Contact form" },
      { it: "Basi per la SEO", en: "SEO basics" },
      { it: "Statistiche rispettose della privacy", en: "Privacy-friendly analytics" },
    ],
    warnings: [
      { it: "Se servono login o area riservata, passa a una web app.", en: "If you need login or a members area, switch to a web app." },
      { it: "Cookie e privacy: serve un'informativa in regola con il GDPR.", en: "Cookies and privacy: you need a GDPR-compliant notice." },
    ],
  },
  {
    slug: "web-app",
    name: { it: "Web app (SaaS)", en: "Web app (SaaS)" },
    short: { it: "Login, database, pagamenti ed email insieme.", en: "Login, database, payments and email together." },
    items: [
      { name: "Next.js", role: { it: "App e interfaccia", en: "App and interface" }, why: { it: "Un solo progetto per pagine e logica del server.", en: "One project for pages and server logic." } },
      { name: "TypeScript", role: { it: "Linguaggio", en: "Language" }, why: { it: "Meno errori, codice più facile da far scrivere a un agente.", en: "Fewer errors, easier for an agent to write." } },
      { name: "Supabase", role: { it: "Database e login", en: "Database and login" }, why: { it: "Utenti, dati e regole di accesso in un posto solo.", en: "Users, data and access rules in one place." } },
      { name: "Stripe", role: { it: "Pagamenti", en: "Payments" }, why: { it: "Abbonamenti e pagamenti singoli, con modalità di prova.", en: "Subscriptions and one-off payments, with a test mode." } },
      { name: "Resend", role: { it: "Email", en: "Email" }, why: { it: "Email di conferma e reset password semplici da inviare.", en: "Confirmation and password-reset emails, easy to send." } },
      { name: "Vercel", role: { it: "Pubblicazione", en: "Hosting" }, why: { it: "Pubblichi a ogni modifica, senza gestire server.", en: "Deploy on every change, no servers to manage." } },
    ],
    features: [
      { it: "Registrazione e accesso", en: "Sign-up and login" },
      { it: "Database e regole di accesso", en: "Database and access rules" },
      { it: "Pagamenti o abbonamenti", en: "Payments or subscriptions" },
      { it: "Email transazionali", en: "Transactional emails" },
      { it: "Pubblicazione online", en: "Going live" },
    ],
    warnings: [
      { it: "Supabase gratuito: 2 progetti attivi e messa in pausa dopo un periodo di inattività.", en: "Free Supabase: 2 active projects and auto-pause after inactivity." },
      { it: "Vercel Hobby è per uso non commerciale.", en: "Vercel Hobby is for non-commercial use." },
      { it: "La fatturazione elettronica italiana non è coperta da Stripe.", en: "Italian e-invoicing is not covered by Stripe." },
    ],
  },
  {
    slug: "e-commerce",
    name: { it: "E-commerce", en: "E-commerce" },
    short: { it: "Un negozio vero, senza ripartire da zero.", en: "A real store, without starting from scratch." },
    items: [
      { name: "Shopify", role: { it: "Negozio, pagamenti, spedizioni", en: "Store, payments, shipping" }, why: { it: "Carrello, pagamenti e ordini già pronti e testati.", en: "Cart, payments and orders already built and tested." } },
    ],
    features: [
      { it: "Catalogo prodotti", en: "Product catalog" },
      { it: "Pagamenti e spedizioni", en: "Payments and shipping" },
      { it: "Pagine legali e privacy", en: "Legal and privacy pages" },
      { it: "Dominio personalizzato", en: "Custom domain" },
    ],
    warnings: [
      { it: "Shopify ha un costo mensile e commissioni sulle vendite.", en: "Shopify has a monthly fee and sales fees." },
      { it: "Per prodotti digitali servono impostazioni specifiche.", en: "Digital products need specific settings." },
    ],
  },
  {
    slug: "app-mobile",
    name: { it: "App mobile", en: "Mobile app" },
    short: { it: "Una base di codice per iPhone e Android.", en: "One codebase for iPhone and Android." },
    items: [
      { name: "Expo", role: { it: "App per iPhone e Android", en: "iPhone and Android app" }, why: { it: "Sviluppi una volta e pubblichi su entrambi gli store.", en: "Build once, publish to both stores." } },
      { name: "TypeScript", role: { it: "Linguaggio", en: "Language" }, why: { it: "Lo stesso linguaggio del web, meno cose da imparare.", en: "Same language as the web, less to learn." } },
      { name: "Supabase", role: { it: "Database e login", en: "Database and login" }, why: { it: "Dati e utenti senza costruire un server.", en: "Data and users without building a server." } },
      { name: "RevenueCat", role: { it: "Abbonamenti negli store", en: "Store subscriptions" }, why: { it: "Gestisce gli acquisti dentro l'app per Apple e Google.", en: "Handles in-app purchases for Apple and Google." } },
    ],
    features: [
      { it: "Schermate e navigazione", en: "Screens and navigation" },
      { it: "Accesso utenti", en: "User login" },
      { it: "Acquisti nell'app", en: "In-app purchases" },
      { it: "Pubblicazione sugli store", en: "Store publishing" },
    ],
    warnings: [
      { it: "Apple e Google impongono i loro pagamenti per i contenuti digitali, con commissioni.", en: "Apple and Google require their own payments for digital content, with fees." },
      { it: "Stripe vale solo per il web, non per gli acquisti nell'app.", en: "Stripe works for web only, not in-app purchases." },
    ],
  },
  {
    slug: "automazione",
    name: { it: "Automazione o script", en: "Automation or script" },
    short: { it: "Un processo che gira da solo.", en: "A process that runs by itself." },
    items: [
      { name: "n8n", role: { it: "Flussi visuali", en: "Visual workflows" }, why: { it: "Collega servizi senza scrivere codice, ideale se lo mantieni tu.", en: "Connect services without code, ideal if you maintain it." } },
      { name: "Python", role: { it: "Script a codice", en: "Code scripts" }, why: { it: "Per elaborare dati e logiche più complesse.", en: "For data processing and more complex logic." } },
    ],
    features: [
      { it: "Avvio programmato o su evento", en: "Scheduled or event trigger" },
      { it: "Collegamento ai servizi", en: "Service connections" },
      { it: "Avvisi in caso di errore", en: "Error alerts" },
    ],
    warnings: [
      { it: "Un Mac non basta per automazioni attive 24 ore su 24.", en: "A Mac is not enough for 24/7 automations." },
      { it: "n8n ha una licenza con limiti per l'uso commerciale.", en: "n8n has a license with commercial-use limits." },
    ],
  },
  {
    slug: "estensione-browser",
    name: { it: "Estensione browser", en: "Browser extension" },
    short: { it: "Un'aggiunta per Chrome e altri browser.", en: "An add-on for Chrome and other browsers." },
    items: [
      { name: "WXT", role: { it: "Estensione per più browser", en: "Multi-browser extension" }, why: { it: "Un progetto solo per Chrome, Firefox e altri.", en: "One project for Chrome, Firefox and more." } },
      { name: "TypeScript", role: { it: "Linguaggio", en: "Language" }, why: { it: "Codice più sicuro e facile da far scrivere a un agente.", en: "Safer code, easier for an agent to write." } },
    ],
    features: [
      { it: "Popup e pagina delle opzioni", en: "Popup and options page" },
      { it: "Azioni sulle pagine visitate", en: "Actions on visited pages" },
      { it: "Pubblicazione sullo store", en: "Store publishing" },
    ],
    warnings: [
      { it: "Le estensioni passano da una revisione dello store prima della pubblicazione.", en: "Extensions go through a store review before publishing." },
      { it: "I permessi richiesti vanno spiegati bene agli utenti.", en: "Requested permissions must be explained clearly to users." },
    ],
  },
];

export const FAQ: { q: L; a: L }[] = [
  { q: { it: "Il questionario chiede qual è la mia idea?", en: "Does the questionnaire ask what my idea is?" }, a: { it: "No. Chiede solo cose tecniche, come login, pagamenti, database e lingue. L'idea la aggiungi tu al prompt, se vuoi.", en: "No. It only asks technical things like login, payments, database and languages. You add the idea to the prompt if you want." } },
  { q: { it: "Metto le mie chiavi segrete nel prompt?", en: "Do I put my secret keys in the prompt?" }, a: { it: "Mai. Nei prompt finiscono solo i nomi delle variabili d'ambiente. I valori restano con te.", en: "Never. Only environment variable names go into prompts. The values stay with you." } },
  { q: { it: "In che lingua è il prompt?", en: "What language is the prompt in?" }, a: { it: "In inglese, perché gli agenti lo capiscono meglio. Scegli tu in che lingua continuare a parlare con l'agente.", en: "English, because agents understand it better. You choose which language to keep talking to the agent in." } },
  { q: { it: "Funziona con Codex e ChatGPT?", en: "Does it work with Codex and ChatGPT?" }, a: { it: "Sì. Ricevi un prompt per ciascuno dei due, da copiare e incollare.", en: "Yes. You get one prompt for each, ready to copy and paste." } },
];

export const ALL_LOGOS = [
  "Astro",
  "Cloudflare",
  "Next.js",
  "Supabase",
  "Stripe",
  "Resend",
  "Vercel",
  "Shopify",
  "Expo",
  "RevenueCat",
  "n8n",
  "Python",
  "WXT",
  "GitHub",
  "TypeScript",
  "React",
  "PostgreSQL",
  "Docker",
];
