import type { ReactNode } from "react";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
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
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </div>
    </SiteProvider>
  );
}
