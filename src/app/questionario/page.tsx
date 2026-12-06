import Wizard from "@/components/Wizard";
import { QUESTIONS, allLogoNames } from "@/lib/questions";
import { logoMap } from "@/lib/logos";

export default function Page() {
  return <Wizard questions={QUESTIONS} logos={logoMap(allLogoNames())} />;
}
