"use client";

import { usePathname } from "next/navigation";
import { useL } from "@/components/site/ui";

const ITEMS = [
  { href: "/percorso", it: "Il mio percorso", en: "My path", icon: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h5a4 4 0 004-4V8M6 16V9a3 3 0 013-3h7" /></> },
  { href: "/progetti", it: "Progetti", en: "Projects", icon: <><path d="M4 7h6l2 2h8v9H4z" /><path d="M4 7V5h6l2 2" /></> },
  { href: "/abbonamento", it: "Abbonamento", en: "Subscription", icon: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 10h16M8 15h2" /></> },
  { href: "/impostazioni", it: "Impostazioni", en: "Settings", icon: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.34 1.88l.06.06-1.8 1.8-.06-.06A1.7 1.7 0 0016 18.34a1.7 1.7 0 00-1 1.56V20h-2v-.1A1.7 1.7 0 0012 18.34a1.7 1.7 0 00-1.88.34l-.06.06-1.8-1.8.06-.06A1.7 1.7 0 008.6 15a1.7 1.7 0 00-1.56-1H7v-2h.04A1.7 1.7 0 008.6 11a1.7 1.7 0 00-.34-1.88l-.06-.06 1.8-1.8.06.06A1.7 1.7 0 0012 7.66a1.7 1.7 0 001-1.56V6h2v.1A1.7 1.7 0 0016 7.66a1.7 1.7 0 001.88-.34l.06-.06 1.8 1.8-.06.06A1.7 1.7 0 0019.4 11a1.7 1.7 0 001.56 1H21v2h-.04A1.7 1.7 0 0019.4 15z" /></> },
];

export default function AccountNav() {
  const pathname = usePathname();
  const l = useL();

  return (
    <nav className="ac-account-nav" aria-label={l({ it: "Area account", en: "Account area" })}>
      <span className="ac-account-label">Ainizia</span>
      <div>
        {ITEMS.map((item) => {
          const active = item.href === "/progetti" || item.href === "/percorso" ? pathname === item.href || pathname.startsWith(`${item.href}/`) : pathname === item.href;
          return (
            <a key={item.href} href={item.href} className={active ? "on" : ""} aria-current={active ? "page" : undefined}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{item.icon}</svg>
              {l({ it: item.it, en: item.en })}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
