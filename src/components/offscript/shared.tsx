import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
export function Pill({
  href,
  children,
  light = false,
}: {
  href: string;
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <a className={`pill magnetic ${light ? "pill-light" : ""}`} href={href}>
      {children}
      <ArrowUpRight size={17} />
    </a>
  );
}
export function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div className="section-label">
      <span className="section-number">{number} /</span>
      <span>{children}</span>
    </div>
  );
}
