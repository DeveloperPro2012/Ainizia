// Scelte di stile per il sito generato dall'agente. Parte pura, senza rete.
// Niente template: queste scelte (più un "spunto" casuale) orientano un sito scritto da zero.

export type Choice = { id: string; label: string; hint: string; brief: string };

export const MOODS: Choice[] = [
  {
    id: "immersive",
    label: "Immersivo",
    hint: "Una grande scena, navigazione sospesa, invito all'azione in primo piano.",
    brief: "Immersivo e premium: una scena visiva a tutta altezza, navigazione bianca sospesa, tipografia enorme, una tinta viola brillante per l'azione principale e un pannello funzionale sovrapposto al bordo inferiore dell'hero. L'immagine non è decorazione: deve raccontare il mondo dell'attività.",
  },
  { id: "minimal", label: "Minimal", hint: "Poche cose, molto spazio, testo curato.", brief: "Minimale: molto spazio vuoto, tipografia curata e grande, una sola tinta d'accento, nessun elemento superfluo." },
  { id: "bold", label: "Audace", hint: "Grande, grafico, contrasti forti.", brief: "Audace e grafico: titoli enormi, contrasti forti, blocchi di colore netti, composizione asimmetrica." },
  { id: "game", label: "Da gioco", hint: "Colori pieni, blocchi, stile videogioco.", brief: "Stile videogioco in chiave Roblox: colori saturi piatti, forme a blocchi, bordi spessi, ombre dure, font tondo e pesante, elementi da interfaccia di gioco (pulsanti Play, barre di livello, punteggi), movimenti a scatti." },
  { id: "editorial", label: "Elegante", hint: "Come una rivista: serif, griglie, ritmo.", brief: "Elegante ed editoriale: font con grazie, griglia da rivista, didascalie piccole, filetti sottili, palette sobria." },
  { id: "tech", label: "Tecnologico", hint: "Scuro, preciso, da strumento.", brief: "Tecnologico: fondo scuro, font monospazio per i dettagli, linee e griglie sottili, accenti al neon usati con parsimonia, impressione di precisione." },
  { id: "warm", label: "Caldo e artigianale", hint: "Terra, carta, mani, cose fatte bene.", brief: "Caldo e artigianale: toni terra e carta, texture disegnate in CSS/SVG, forme morbide e irregolari, tono umano e vicino." },
  { id: "retro", label: "Retrò", hint: "Anni '70-'90, poster, pixel.", brief: "Retrò: richiami a poster e interfacce di un'epoca precisa (scegline una), palette d'epoca, font caratteristici, dettagli di stampa." },
];

export const MOTIONS: Choice[] = [
  { id: "still", label: "Statico", hint: "Nessuna animazione.", brief: "Nessuna animazione: solo cambi di stato al passaggio del mouse." },
  { id: "light", label: "Sottile", hint: "Piccole animazioni all'ingresso.", brief: "Animazioni sottili: comparsa degli elementi allo scorrimento, transizioni brevi, nulla di invadente." },
  { id: "rich", label: "Ricco", hint: "Scorrimento animato, movimento ovunque.", brief: "Animazioni ricche: scorrimento guidato (GSAP con ScrollTrigger), testi che si compongono, parallasse, sezioni che cambiano mentre si scorre." },
  { id: "threed", label: "3D", hint: "Una scena 3D vera, che reagisce al mouse.", brief: "3D interattivo: una scena three.js legata al prodotto (non un cubo generico) che reagisce al mouse e allo scorrimento, con alternativa statica se WebGL non c'è." },
];

export type SiteStyle = { mood: string; motion: string; reference: string; notes: string };

export const DEFAULT_STYLE: SiteStyle = { mood: "immersive", motion: "light", reference: "", notes: "" };

const clip = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const pick = (list: Choice[], v: unknown, fallback: string) => (typeof v === "string" && list.some((c) => c.id === v) ? v : fallback);

// Lo stile arriva dal browser: si ripulisce sempre.
export function cleanStyle(raw: unknown): SiteStyle {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    mood: pick(MOODS, o.mood, DEFAULT_STYLE.mood),
    motion: pick(MOTIONS, o.motion, DEFAULT_STYLE.motion),
    reference: clip(o.reference, 300),
    notes: clip(o.notes, 500),
  };
}

export const moodBrief = (id: string) => MOODS.find((m) => m.id === id)?.brief ?? MOODS[0].brief;
export const motionBrief = (id: string) => MOTIONS.find((m) => m.id === id)?.brief ?? MOTIONS[1].brief;

// Nome pubblico del sito: minuscolo, cifre e trattini, 3-30 caratteri, non riservato.
export const RESERVED_SLUGS = new Set(["www", "app", "api", "admin", "s", "site", "sito", "login", "signup", "ainizia", "mail", "support", "help", "stripe", "static", "assets", "blog", "docs", "status", "test"]);

export function cleanSlug(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(s)) return null;
  if (s.includes("--") || RESERVED_SLUGS.has(s)) return null;
  return s;
}
