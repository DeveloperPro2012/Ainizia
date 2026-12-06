import type { ReactNode } from "react";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { SiteProvider } from "@/components/site/ui";
import { ALL_LOGOS } from "@/components/site/data";
import { logoMap } from "@/lib/logos";
import "@/components/site/site.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteProvider logos={logoMap(ALL_LOGOS)}>
      <div className="lp">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </div>
    </SiteProvider>
  );
}
