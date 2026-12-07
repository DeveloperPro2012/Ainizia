import type { ReactNode } from "react";
import "@/components/modules/modules.css";

export default function PercorsoLayout({ children }: { children: ReactNode }) {
  return <div className="lp-frame ac-page">{children}</div>;
}
