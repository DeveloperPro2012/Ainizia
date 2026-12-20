// Lettura dello stream (Server-Sent Events) di Anthropic. Parte pura.
// Il sito è lungo: si legge a pezzi mentre arriva, così la richiesta non resta muta per minuti.

export type StreamState = { buffer: string; text: string; stop: string | null; input: number; output: number; error: string | null };

export const newStreamState = (): StreamState => ({ buffer: "", text: "", stop: null, input: 0, output: 0, error: null });

// Aggiunge un pezzo di dati; restituisce il testo nuovo arrivato in questo pezzo.
export function pushChunk(st: StreamState, chunk: string): string {
  st.buffer += chunk;
  let fresh = "";
  let i: number;
  // Gli eventi sono separati da una riga vuota.
  while ((i = st.buffer.search(/\r?\n\r?\n/)) >= 0) {
    const raw = st.buffer.slice(0, i);
    st.buffer = st.buffer.slice(i).replace(/^\r?\n\r?\n/, "");
    const data = raw
      .split(/\r?\n/)
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim())
      .join("");
    if (!data) continue;
    let ev: { type?: string; delta?: { type?: string; text?: string; stop_reason?: string }; message?: { usage?: { input_tokens?: number } }; usage?: { output_tokens?: number }; error?: { message?: string } };
    try {
      ev = JSON.parse(data);
    } catch {
      continue;
    }
    if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && typeof ev.delta.text === "string") {
      st.text += ev.delta.text;
      fresh += ev.delta.text;
    } else if (ev.type === "message_start") {
      st.input = ev.message?.usage?.input_tokens ?? st.input;
    } else if (ev.type === "message_delta") {
      if (ev.delta?.stop_reason) st.stop = ev.delta.stop_reason;
      if (typeof ev.usage?.output_tokens === "number") st.output = ev.usage.output_tokens;
    } else if (ev.type === "error") {
      st.error = ev.error?.message ?? "errore";
    }
  }
  return fresh;
}

// Separatore tra il codice in arrivo e il risultato finale che la route manda in coda.
export const RESULT_MARK = "\u0001RISULTATO\u0001";
