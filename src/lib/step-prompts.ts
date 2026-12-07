// Prompt a passi: uno per ogni funzione dell'ordine di costruzione.
// Ogni prompt e' autosufficiente: si puo' incollare in una sessione nuova
// (si riparte da PROJECT_STATE.md) o nella stessa conversazione.
// Tutto il testo dei prompt e' in inglese, come il resto dei prompt per gli Agent.

export type StepPrompt = {
  n: number;
  total: number;
  title: string; // italiano, per la schermata
  prompt: string; // inglese, da incollare
};

export type StepContext = {
  idea: string;
  typeEn: string;
  lang: string;
  uiLine: string;
  stackEn: string[];
  decisionsEn: string[];
  constraints: string[];
  features: { it: string; en: string }[];
  envLines: string[];
};

type Detail = {
  match: RegExp;
  done: string[];
  ask: string[];
  accounts?: string;
};

// Cosa vuol dire "finito" e cosa chiedere, in base al tipo di passo.
const DETAILS: Detail[] = [
  {
    match: /^Project base/i,
    done: [
      "The project is created, uses TypeScript in strict mode where the stack says so, and it builds and lints.",
      "A local git repository exists with a clean first commit. Do not push anywhere.",
      ".env.example exists with variable names only, and .env.local is ignored by git.",
      "PROJECT_STATE.md exists (see the state file rules below).",
    ],
    ask: ["The project name, if the idea does not give one."],
    accounts: "A GitHub account and a private repository, and a Vercel account connected to it, if the stack uses them. Tell me exactly what to create. Do not push or deploy yourself unless I say so.",
  },
  {
    match: /^Database and initial schema|^Database e schema/i,
    done: [
      "Migration files exist for the schema. Row Level Security is on for every table, with explicit policies.",
      "The access rules are tested: show that one user cannot read or change another user's rows.",
      "Roles are implemented exactly as written in the decisions. The admin role is assigned by hand, never through sign-up.",
    ],
    ask: ["Any role or permission that the decisions leave unclear. Do not guess."],
    accounts: "A Supabase project: tell me which keys to copy into .env.local (names only). I will apply the migrations myself, or tell me the exact command.",
  },
  {
    match: /core feature|main steps of the workflow/i,
    done: [
      "The main flow works end to end on the screen or in the script, with realistic test data.",
      "Every screen or step handles empty, error and loading states.",
    ],
    ask: [
      "Every detail the idea does not specify (fields, screens, rules). List your questions first and wait for my answers before building.",
    ],
  },
  {
    match: /uploads/i,
    done: [
      "Files go to a private bucket, with a size limit and an allowed file type list.",
      "Access rules are tested: only the owner, and whoever the decisions allow, can read a file.",
    ],
    ask: ["Which file types and maximum size I want."],
  },
  {
    match: /real-time/i,
    done: ["Updates appear without reloading, and the access rules still apply to what is pushed."],
    ask: [],
  },
  {
    match: /AI integration|AI step/i,
    done: [
      "The AI provider is called only from server-side code. The key is read from an environment variable.",
      "Input is validated, output is validated before it is saved or shown, and errors are handled with a clear message.",
      "A spending limit exists in the code (a per-user or per-day cap) and the model name sits in one constant.",
      "No personal data goes to the provider beyond what is strictly needed.",
    ],
    ask: ["Which model and which daily limit I want, if the decisions do not say."],
    accounts: "An API key for the AI provider. Tell me to set a spending limit in the provider's dashboard.",
  },
  {
    match: /Google integration|Collegamento a Google/i,
    done: [
      "Access uses OAuth with the minimum scopes, read-only where that is enough.",
      "Tokens are stored safely on the server side only. Nothing secret reaches the browser.",
    ],
    ask: ["Which Google data or documents it must touch, if the decisions do not say."],
    accounts: "A Google Cloud project with the OAuth client. Tell me every click. If the app stays in Testing mode, warn me that access expires after 7 days.",
  },
  {
    match: /Stripe payments/i,
    done: [
      "Everything runs in Stripe test mode only. Live keys are refused by the code.",
      "The webhook verifies the signature and is idempotent: sending the same event twice changes nothing.",
      "Plan or access changes only because of the webhook, never because the browser came back from checkout.",
      "A test with the Stripe CLI or a signed sample request proves the cases above.",
    ],
    ask: ["Anything about prices, plans or trial that the decisions leave open."],
    accounts: "A Stripe account in test mode, with the secret key and the webhook secret in .env.local (names only). Tell me the exact dashboard steps.",
  },
  {
    match: /Incoming webhooks/i,
    done: [
      "The endpoint verifies the signature of every request and ignores replays.",
      "A test proves that a request with a wrong or missing signature is rejected.",
    ],
    ask: ["Which service sends the webhooks and which events I need, if the decisions do not say."],
  },
  {
    match: /Transactional emails|Sending the final messages/i,
    done: [
      "Emails are plain text with a simple HTML version, in Italian, with no emojis.",
      "The sender address comes from an environment variable. A failed send never breaks the user's action and is logged.",
      "A send is never repeated by mistake: use an idempotency key where the provider supports it.",
    ],
    ask: ["Which emails exactly, if the decisions do not say."],
    accounts: "An email provider account and a verified sending domain. Without a domain the provider can only send to my own address: tell me so.",
  },
  {
    match: /Push notifications|SMS or WhatsApp/i,
    done: ["Messages are sent only from server-side code, with consent respected and a per-message cost warning."],
    ask: ["When each message is sent and what it says."],
  },
  {
    match: /admin panel/i,
    done: [
      "The panel is read-only unless I ask for actions. The admin role is checked on the server and in the database.",
      "A non-admin gets a 404, not a hint that the page exists.",
    ],
    ask: [],
  },
  {
    match: /analytics/i,
    done: ["The script loads only when the environment variable is set, and the build works without it."],
    ask: [],
    accounts: "An analytics account with the site registered, if the stack uses one.",
  },
  {
    match: /Error monitoring|Crash reporting/i,
    done: [
      "Only errors are sent: no session recording, and cookies, headers and request bodies are not sent.",
      "The app builds and runs with no key set, with monitoring simply off.",
    ],
    ask: [],
    accounts: "An error-monitoring project: tell me which key to copy into .env.local (name only).",
  },
  {
    match: /Internationalization|Localization/i,
    done: ["All user-facing text lives in translation files, with Italian complete and the structure ready for more languages."],
    ask: ["Which languages to add, only if I ask."],
  },
  {
    match: /launch checklist|Final launch/i,
    done: [
      "A LAUNCH_CHECKLIST.md exists: what is verified, what I must configure, what to test in test mode, and the legal points.",
      "Privacy and terms are drafts with every missing fact in square brackets. Say clearly that a professional must review them.",
      "Nothing is switched to live mode and nothing is published. Preparing is allowed, doing it is not.",
    ],
    ask: ["The company details for the legal texts, and the domain name."],
  },
  {
    match: /^Page structure/i,
    done: ["All pages exist with real structure and Italian text. Missing facts are placeholders in square brackets."],
    ask: ["Every business fact the pages need: name, address, phone, email, hours, team, logo, photos."],
  },
  {
    match: /^Responsive/i,
    done: ["No horizontal scroll at 375 px width. Touch targets are at least 44 px. Forms use 16 px text."],
    ask: [],
  },
  {
    match: /Performance and basic SEO/i,
    done: ["Every page has a title and a description, there is a sitemap and a robots file, and images are optimized."],
    ask: ["The final domain, for canonical links."],
  },
  {
    match: /go live/i,
    done: ["Build and output settings are documented for the hosting service, and a README explains the steps I must do myself."],
    ask: ["The final domain name."],
    accounts: "The hosting account and the domain. Tell me exactly what to click. Do not deploy yourself.",
  },
  {
    match: /Define the trigger/i,
    done: ["The trigger is defined and can be run manually. Schedules state the time zone and handle daylight saving time."],
    ask: ["When it must run, if the idea does not say."],
  },
  {
    match: /Data persistence/i,
    done: [
      "Migration files exist, with Row Level Security and explicit policies. Writes are safe to repeat: no duplicates on a second run.",
    ],
    ask: [],
    accounts: "A database project: tell me which keys to put in .env.local (names only).",
  },
  {
    match: /Error handling/i,
    done: [
      "External calls retry a few times with a pause. A failure stops the run with a clear error and sends an alert.",
      "Running twice never duplicates rows or messages.",
    ],
    ask: ["Where the alert should go, if the decisions do not say."],
  },
  {
    match: /Deploy/i,
    done: [
      "The scheduler or host is configured. All secrets are listed by name for me to add in the service settings.",
      "A manual test run is described step by step. Do not deploy or push yourself.",
    ],
    ask: [],
    accounts: "The hosting or scheduling account. Tell me exactly what to create.",
  },
  {
    match: /Shopify|Products, collections/i,
    done: ["The settings are listed for me to apply in the Shopify admin, because you cannot reach my store."],
    ask: ["Country, currency, tax and shipping rules."],
  },
];

const STATE_RULES = [
  "State file rules",
  "- PROJECT_STATE.md is the source of truth. Read it first. If you remember this project from this conversation, still trust the file over your memory.",
  "- Keep it short and factual. Sections: Project (one line), Stack, Decisions, Steps (number, title, status: todo, in progress or done), What exists (files, commands to run and test), Open questions, Next step.",
  "- Never write keys, passwords, tokens, connection strings or any secret in PROJECT_STATE.md, in the code, in commits or in this chat. Write only the names of environment variables. If I paste a secret by mistake, tell me to rotate it and do not repeat it.",
  "- Record in Decisions every choice we make together in this step. At the end of this step, update the file and show me the list of what changed.",
];

function titleOf(it: string): string {
  const cut = it.split(/[:.]/)[0].trim();
  return cut.length > 80 ? `${cut.slice(0, 77)}...` : cut;
}

export function buildStepPrompts(ctx: StepContext): StepPrompt[] {
  const total = ctx.features.length;
  return ctx.features.map((f, i) => {
    const n = i + 1;
    const d = DETAILS.find((x) => x.match.test(f.en));
    const done = [
      ...(d?.done ?? ["The step works and I can try it myself."]),
      "Lint, type check (if the stack has one) and build pass.",
      "The work of this step is committed in the local git repository with a clear message. Create the repository first if it does not exist. Never push.",
      "You tell me how to run and test it, and you list what you could not test because it needs a real account or key.",
    ];
    const ask = d?.ask?.length ? d.ask : ["Anything unclear in this step."];
    const lines: string[] = [
      `Step ${n} of ${total}: ${f.en.replace(/\.$/, "")}`,
      "",
      "Project",
      `Idea: ${ctx.idea}`,
      `Product type: ${ctx.typeEn}`,
      "",
      "Where we are",
      n === 1
        ? "This is the first step. PROJECT_STATE.md does not exist yet: you create it."
        : "This may be a new session. Read PROJECT_STATE.md first. If it does not exist, tell me and stop. Do not redo steps already marked done.",
      "",
      "How we work",
      `Talk to me in ${ctx.lang}. Write code, comments, commit messages and file names in English.`,
      ctx.uiLine,
      "Work on this step only. Do not start the next one.",
      "Do not invent product decisions. If something is unclear, ask me before you build.",
      "",
      ...(ctx.decisionsEn.length
        ? ["Decisions already taken. Treat them as decided. If a value is in square brackets, ask me for it before the step that needs it.", ...ctx.decisionsEn, ""]
        : []),
      "Stack",
      ...ctx.stackEn,
      "",
      `Build order, for reference. You work only on step ${n}.`,
      ...ctx.features.map((x, j) => `${j + 1}. ${x.en}`),
      "",
      "Environment variables. Names only, I fill in the values.",
      "Use exactly these names. If you really need another one, add it to PROJECT_STATE.md, explain why, and tell me. Never rename these.",
      ...ctx.envLines,
      "",
      "Task",
      f.en,
      ...(d?.accounts ? ["", "Accounts and keys for this step", d.accounts, "Never ask me to paste a key into the chat: I put it in .env.local."] : []),
      "",
      "Done when",
      ...done.map((x) => `- ${x}`),
      "",
      "Ask me",
      ...ask.map((x) => `- ${x}`),
      "",
      "Constraints",
      ...ctx.constraints,
      "",
      ...STATE_RULES,
      "",
      "Visual style",
      "No gradients, no emojis, no decorative subtitles or taglines. Plain, readable and minimal.",
      "",
      ...(n === total
        ? ["This is the last step. When it is done, tell me the project is ready for my final review."]
        : []),
      "Stop here and wait for the next step.",
    ];
    return { n, total, title: titleOf(f.it), prompt: lines.join("\n") };
  });
}
