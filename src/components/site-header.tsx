"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { HeaderSearch } from "@/components/header-search";
import { Logo } from "@/components/logo";

const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/spatial", label: "Spatial" },
  { href: "/tools", label: "Tools" },
  { href: "/downloads", label: "Downloads" },
  { href: "/docs", label: "Docs" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/95 backdrop-blur">
      <div className="shell flex h-14 items-center gap-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="CPGMoE Atlas home">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden h-full items-stretch gap-1 lg:flex">
          {NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`relative flex items-center px-2.5 text-[13px] font-medium transition-colors ${
                isActive(link.href) ? "text-primary" : "text-ink-soft hover:text-ink"
              }`}
            >
              {link.label}
              {isActive(link.href) ? (
                <span className="absolute inset-x-2.5 bottom-0 h-[2px] bg-primary" />
              ) : null}
            </Link>
          ))}
        </nav>

        <HeaderSearch />

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto flex h-9 w-9 items-center justify-center text-ink-soft lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <nav aria-label="Mobile" className="border-t border-line bg-white lg:hidden">
          <div className="shell grid py-2">
            {NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`py-2.5 text-[14px] ${
                  isActive(link.href) ? "text-primary" : "text-ink-soft"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
