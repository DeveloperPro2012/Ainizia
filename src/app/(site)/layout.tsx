import type { ReactNode } from "react";
import AppFrame from "@/components/site/AppFrame";
import { SiteProvider } from "@/components/site/ui";
import { ALL_LOGOS } from "@/components/site/data";
import { logoMap } from "@/lib/logos";
import { getUser } from "@/lib/auth";
import "@/components/site/site.css";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  return (
    <SiteProvider logos={logoMap(ALL_LOGOS)} signedIn={!!user}>
      <div className="lp">
        <AppFrame email={user?.email ?? null}>{children}</AppFrame>
      </div>
    </SiteProvider>
  );
}
