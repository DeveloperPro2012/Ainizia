import * as simpleIcons from "simple-icons";

export type Logo = { name: string; path: string; hex: string } | null;

type Icon = { path: string; hex: string; title: string };

// Nome mostrato -> chiave in simple-icons. I prodotti senza logo disponibile
// nel pacchetto (OpenAI, Twilio, Trigger.dev, React Native, Codex) non sono
// elencati: la interfaccia mostra un riquadro neutro con l'iniziale.
const KEYS: Record<string, string> = {
  Stripe: "siStripe",
  Supabase: "siSupabase",
  Vercel: "siVercel",
  Shopify: "siShopify",
  Expo: "siExpo",
  Resend: "siResend",
  "Next.js": "siNextdotjs",
  Astro: "siAstro",
  Cloudflare: "siCloudflare",
  n8n: "siN8n",
  Python: "siPython",
  TypeScript: "siTypescript",
  Flutter: "siFlutter",
  Google: "siGoogle",
  Anthropic: "siAnthropic",
  ElevenLabs: "siElevenlabs",
  Sentry: "siSentry",
  RevenueCat: "siRevenuecat",
  "Plausible Analytics": "siPlausibleanalytics",
  "Chrome Web Store": "siChromewebstore",
  GitHub: "siGithub",
  Docker: "siDocker",
  Apple: "siApple",
  "Google Play": "siGoogleplay",
  WXT: "siWxt",
  React: "siReact",
  PostgreSQL: "siPostgresql",
};

export function getLogo(name: string): Logo {
  const key = KEYS[name];
  if (!key) return null;
  const icon = (simpleIcons as unknown as Record<string, Icon | undefined>)[key];
  if (!icon) return null;
  return { name, path: icon.path, hex: icon.hex };
}

export function logoMap(names: string[]): Record<string, Logo> {
  const out: Record<string, Logo> = {};
  for (const n of names) out[n] = getLogo(n);
  return out;
}
