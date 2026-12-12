import Link from "next/link";
import { ArrowRight } from "lucide-react";

const LINKS = [
  { href: "/explore?tab=overview", label: "Explore the atlas" },
  { href: "/explore?tab=tissues", label: "Browse tissues & cells" },
  { href: "/explore?tab=gene", label: "Search a gene or CpG" },
  { href: "/spatial", label: "Spatial sections" },
];

export default function NotFound() {
  return (
    <div className="shell py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <p className="micro-label text-primary">404</p>
        <h1 className="mt-3 font-serif text-[32px] leading-tight text-[#0B2A6F] sm:text-[40px]">
          Page not found
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
          The address may be mistyped, or the record may have been renamed. These
          pages cover the whole atlas.
        </p>

        <div className="mt-7 divide-y divide-line border-y border-line">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center justify-between gap-4 py-3.5"
            >
              <span className="text-[14px] font-medium text-ink transition-colors group-hover:text-primary">
                {link.label}
              </span>
              <ArrowRight
                className="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-7 inline-flex h-10 items-center gap-2 bg-primary px-4 text-[12px] font-semibold text-white transition-colors hover:bg-primary-dark"
          style={{ borderRadius: 3 }}
        >
          Back to the home page
        </Link>
      </div>
    </div>
  );
}
