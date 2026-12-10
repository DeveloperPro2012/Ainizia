import Wizard from "@/components/Wizard";
import { requireUser } from "@/lib/auth";
import { QUESTIONS, allLogoNames } from "@/lib/questions";
import { logoMap } from "@/lib/logos";

// Il progetto nasce nell'account alla fine delle domande: senza accesso si passa prima dal login.
export default async function Page() {
  await requireUser("/questionario");
  return <Wizard questions={QUESTIONS} logos={logoMap(allLogoNames())} />;
}
