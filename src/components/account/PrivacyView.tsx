"use client";

import { useL } from "@/components/site/ui";
import AccountNav from "./AccountNav";

export function PrivacyView() {
  const l = useL();
  return (
    <div className="lp-frame ac-page ac-narrow ac-privacy">
      <AccountNav />
      <h1 className="lp-h2">{l({ it: "Informativa privacy", en: "Privacy notice" })}</h1>
      <p className="ac-muted">[DA COMPLETARE]</p>
      <div className="ac-privacy-notice">
        <p>{l({ it: "Stiamo completando questa informativa.", en: "We are completing this notice." })}</p>
        <p className="ac-muted">{l({ it: "Prima della pubblicazione verranno riportati in modo completo finalità, basi giuridiche, tempi di conservazione e i fornitori coinvolti.", en: "Before publication, this notice will fully describe purposes, legal bases, retention periods and involved providers." })}</p>
      </div>
    </div>
  );
}
