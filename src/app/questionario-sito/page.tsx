import QuestionarioSito from "@/components/site/QuestionarioSito";
import { requireUser } from "@/lib/auth";

// Nuovo ingresso per la sola landing page: domande dedicate, poi si va
// direttamente allo style picker del sito (/progetti/[id]/sito).
export default async function Page() {
  await requireUser("/questionario-sito");
  return <QuestionarioSito />;
}
