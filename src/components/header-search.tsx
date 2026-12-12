"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

/**
 * Compact search box that lives in the site header so the whole portal is
 * queryable from any page. Mirrors the home page search: gene symbol, CpG
 * probe id, or a GRCh38 interval, resolved by /browser.
 */
export function HeaderSearch({ variant = "inline" }: { variant?: "inline" | "drawer" }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const drawer = variant === "drawer";

  useEffect(() => {
    if (drawer) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if (typing) return;
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || event.key === "/") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  const go = (raw: string) => {
    const query = raw.trim();
    if (!query) {
      inputRef.current?.focus();
      return;
    }
    if (/^rs\d+$/i.test(query)) {
      router.push(`/variants/${query.toLowerCase()}`);
      return;
    }
    if (/^EH38E/i.test(query)) {
      router.push(`/genome?q=${encodeURIComponent(query)}`);
      return;
    }
    router.push(`/browser?q=${encodeURIComponent(query)}`);
  };

  return (
    <form
      role="search"
      aria-label="Search the atlas"
      onSubmit={(event) => {
        event.preventDefault();
        go(value);
      }}
      className={drawer ? "relative w-full" : "relative hidden w-[210px] xl:block"}
    >
      <label htmlFor={`header-search-${variant}`} className="sr-only">
        Gene, CpG probe, or GRCh38 region
      </label>
      <Search
        className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint ${
          drawer ? "left-2.5" : "left-2.5"
        }`}
        aria-hidden="true"
      />
      <input
        id={`header-search-${variant}`}
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={drawer ? "Gene, CpG or region" : "Search…"}
        autoComplete="off"
        spellCheck={false}
        className={`w-full border border-line bg-white text-[12px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-primary ${
          drawer ? "h-10 pl-8 pr-3" : "h-8 pl-8 pr-12"
        }`}
        style={{ borderRadius: 3 }}
      />
      {drawer ? null : (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 border border-line bg-paper-tint px-1 text-[9px] leading-4 text-ink-faint"
        >
          /
        </kbd>
      )}
    </form>
  );
}
