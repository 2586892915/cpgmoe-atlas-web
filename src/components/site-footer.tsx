import Link from "next/link";
import { Logo } from "@/components/logo";
import { IS_PILOT } from "@/lib/data-mode";

const PORTAL_LINKS = [
  ["/explore", "Explore"],
  ["/spatial", "Spatial"],
  ["/tools", "Tools"],
  ["/downloads", "Downloads & API"],
  ["/docs", "Documentation"],
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-paper-tint">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink-soft">
            A searchable atlas of predicted single-cell methylation.
          </p>
        </div>
        <div>
          <p className="micro-label">Portal</p>
          <ul className="mt-3 grid gap-2 text-[13px] text-ink-soft">
            {PORTAL_LINKS.map(([href, label]) => (
              <li key={href}>
                <Link className="hover:text-primary" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="micro-label">Documentation</p>
          <ul className="mt-3 grid gap-2 text-[13px] text-ink-soft">
            <li><Link className="hover:text-primary" href="/docs#start">Getting started</Link></li>
            <li><Link className="hover:text-primary" href="/docs#model">Model &amp; aggregation</Link></li>
            <li><Link className="hover:text-primary" href="/docs#boundaries">Limitations</Link></li>
            <li><Link className="hover:text-primary" href="/docs#about">Data policy &amp; citation</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-col gap-1 py-4 text-[11px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <span>CPGMoE Atlas · {IS_PILOT ? "Predicted release" : "Phase 0"}</span>
          <span>
            {IS_PILOT
              ? "Research use · predicted values, not measured methylation"
              : "Synthetic demo only · Research use"}
          </span>
        </div>
      </div>
    </footer>
  );
}
