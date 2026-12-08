"use client";

import { useL } from "@/components/site/ui";

const TABS = [
  { href: "/impostazioni", it: "Profilo", en: "Profile" },
  { href: "/abbonamento", it: "Abbonamento", en: "Subscription" },
];

// Schede in alto nelle pagine di impostazioni: Profilo e Abbonamento.
export default function SettingsTabs({ current }: { current: "/impostazioni" | "/abbonamento" }) {
  const l = useL();
  return (
    <div className="sb-head">
      <h1 className="lp-h2">{l({ it: "Impostazioni", en: "Settings" })}</h1>
      <nav className="sb-tabs" aria-label={l({ it: "Sezioni delle impostazioni", en: "Settings sections" })}>
        {TABS.map((t) => (
          <a key={t.href} href={t.href} className={t.href === current ? "on" : ""} aria-current={t.href === current ? "page" : undefined}>
            {l({ it: t.it, en: t.en })}
          </a>
        ))}
      </nav>
    </div>
  );
}
