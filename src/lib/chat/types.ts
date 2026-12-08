// Chat con l'agente: tipi condivisi tra schermata, agente di prova e (poi) percorso server.
export type Role = "agent" | "user";

export type ChatMessage = {
  id: string;
  role: Role;
  text: string;
  at: number;
  // Risposte rapide proposte dall'agente sotto il suo messaggio.
  suggestions?: string[];
};

// Scheda del progetto: si riempie mentre si parla. Le voci iniziali arrivano dal questionario.
export type SheetField = { key: string; label: string; value: string; source: "brief" | "chat" };

export type ChatState = {
  messages: ChatMessage[];
  sheet: SheetField[];
  // Quante domande dell'agente hanno già avuto risposta (decide il prossimo passo).
  step: number;
  // Messaggi inviati dall'utente nel mese (conta per il limite del piano).
  used: number;
  month: string;
};
