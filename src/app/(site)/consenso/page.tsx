import { redirect } from "next/navigation";
import ConsentForm from "@/components/auth/ConsentForm";
import { requireUser, safeNext } from "@/lib/auth";
import { hasConsent } from "@/lib/consent";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next, "/percorso");
  const user = await requireUser(`/consenso?next=${encodeURIComponent(next)}`);
  if (hasConsent(user.app_metadata)) redirect(next);
  return (
    <div className="lp-frame ac-page ac-narrow">
      <ConsentForm next={next} />
    </div>
  );
}
