"use client";

import { useL } from "@/components/site/ui";

export function PrivacyView() {
  const l = useL();
  return (
    <div className="lp-frame ac-page ac-narrow">
      <h1 className="lp-h2">{l({ it: "Informativa privacy", en: "Privacy notice" })}</h1>
      <p className="ac-muted">[DA COMPLETARE]</p>
    </div>
  );
}
