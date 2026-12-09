import { buildBlocks, toPdfText } from "./blocks";

// Crea il PDF nel browser (libreria caricata solo al clic). Carattere standard, nero su bianco,
// una barra gialla piatta in testa: niente sfumature.
const MM = { w: 210, h: 297, left: 20, right: 20, top: 22, bottom: 22 };

export async function buildPdf(opts: { name: string; document: string; technical: string; subtitle?: string }): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = MM.w - MM.left - MM.right;
  let y = MM.top;
  const name = toPdfText(opts.name).slice(0, 80) || "Progetto";

  const ensure = (need: number) => {
    if (y + need > MM.h - MM.bottom) {
      doc.addPage();
      y = MM.top;
    }
  };
  const write = (text: string, size: number, font: "helvetica" | "courier", style: "normal" | "bold", indent = 0, lead = 1.45, after = 0) => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    const line = (size * 0.3528) * lead;
    const lines = doc.splitTextToSize(text || " ", width - indent) as string[];
    for (const l of lines) {
      ensure(line);
      doc.text(l, MM.left + indent, y + size * 0.3528 * 0.85);
      y += line;
    }
    y += after;
  };

  // Intestazione
  doc.setFillColor(255, 214, 10);
  doc.rect(MM.left, y - 6, 24, 2.2, "F");
  doc.setTextColor(21, 20, 20);
  write("AINIZIA", 9, "helvetica", "bold", 0, 1.4, 2);
  write(name, 24, "helvetica", "bold", 0, 1.25, 2);
  write(`${toPdfText(opts.subtitle ?? "Pacchetto del progetto")} · ${new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}`, 10, "helvetica", "normal", 0, 1.4, 8);

  for (const b of buildBlocks(opts.document, opts.technical)) {
    doc.setTextColor(21, 20, 20);
    if ("pageBreak" in b && b.pageBreak) {
      doc.addPage();
      y = MM.top;
    }
    switch (b.t) {
      case "h1":
        if (b.text === name) break; // il titolo è già in testa
        y += 2;
        ensure(14);
        write(b.text, 17, "helvetica", "bold", 0, 1.3, 3);
        break;
      case "h2":
        y += 3;
        ensure(12);
        write(b.text, 13, "helvetica", "bold", 0, 1.3, 2);
        break;
      case "h3":
        y += 2;
        ensure(10);
        write(b.text, 11, "helvetica", "bold", 0, 1.3, 1.5);
        break;
      case "p":
        write(b.text, 10.5, "helvetica", "normal", 0, 1.5, 2.5);
        break;
      case "li": {
        const x = MM.left;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10.5);
        ensure(5.5);
        doc.text(b.marker, x + 1, y + 10.5 * 0.3528 * 0.85);
        write(b.text, 10.5, "helvetica", "normal", 7, 1.5, 1.2);
        break;
      }
      case "mono":
        write(b.text, 8.5, "courier", "normal", 0, 1.35, 0);
        break;
      case "hr":
        y += 2;
        ensure(4);
        doc.setDrawColor(200, 200, 200);
        doc.line(MM.left, y, MM.w - MM.right, y);
        y += 4;
        break;
      case "gap":
        y += 4;
        break;
    }
  }

  // Piè di pagina con numero
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(110, 110, 110);
    doc.text(`Ainizia · ${name}`, MM.left, MM.h - 12);
    doc.text(`${i} / ${total}`, MM.w - MM.right, MM.h - 12, { align: "right" });
  }
  return doc.output("blob");
}
