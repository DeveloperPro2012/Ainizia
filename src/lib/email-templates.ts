// Testi delle email transazionali. Funzioni pure: nessuna chiamata esterna. Testi in bozza.
export type Mail = { subject: string; text: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function build(subject: string, lines: string[], cta?: { label: string; url: string }): Mail {
  const text = [...lines, ...(cta ? ["", `${cta.label}: ${cta.url}`] : []), "", "Ainizia"].join("\n");
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#151414">` +
    lines.map((l) => `<p>${esc(l)}</p>`).join("") +
    (cta ? `<p><a href="${esc(cta.url)}">${esc(cta.label)}</a></p>` : "") +
    `<p>Ainizia</p></div>`;
  return { subject, text, html };
}

export function paymentReceived(appUrl: string, amount: string | null): Mail {
  return build(
    "Pagamento ricevuto",
    ["Grazie, abbiamo ricevuto il tuo pagamento" + (amount ? ` di ${amount}` : "") + ".", "Il piano Pro è attivo. Trovi la fattura nella pagina Abbonamento."],
    { label: "Apri l'abbonamento", url: `${appUrl}/abbonamento` },
  );
}

export function paymentFailed(appUrl: string): Mail {
  return build(
    "Pagamento non riuscito",
    ["Non siamo riusciti a incassare l'ultimo pagamento del tuo abbonamento.", "Controlla la carta nella pagina Abbonamento: riproveremo in automatico nei prossimi giorni."],
    { label: "Aggiorna la carta", url: `${appUrl}/abbonamento` },
  );
}

export function subscriptionCanceled(appUrl: string): Mail {
  return build(
    "Abbonamento terminato",
    ["Il tuo abbonamento Pro è terminato. Il tuo account resta attivo con il piano Free e i tuoi progetti restano salvati.", "Puoi riattivare il Pro quando vuoi."],
    { label: "Vedi i piani", url: `${appUrl}/prezzi` },
  );
}

export function formatAmount(cents: number | null | undefined, currency: string | null | undefined): string | null {
  if (typeof cents !== "number" || !currency) return null;
  try {
    return new Intl.NumberFormat("it-IT", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
  } catch {
    return null;
  }
}
