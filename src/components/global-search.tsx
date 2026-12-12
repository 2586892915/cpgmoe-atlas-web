"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { parseSearchQuery } from "@/lib/coordinate-utils";
import { Badge } from "@/components/ui/badge";

export function GlobalSearch({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const parsed = useMemo(() => parseSearchQuery(value), [value]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) {
      setError("Enter a gene symbol, CpG probe ID, or GRCh38 region.");
      return;
    }
    setError(null);
    const cpg = /^cg\d+$/i.test(query);
    router.push(
      `/explore?tab=gene&q=${encodeURIComponent(query)}${cpg ? `&cpg=${encodeURIComponent(query)}` : ""}`,
    );
  };

  return (
    <div>
      <form onSubmit={submit} role="search" aria-label="Search the atlas">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="atlas-search" className="sr-only">
            Gene, CpG probe, or GRCh38 region
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <input
              id="atlas-search"
              name="q"
              autoFocus={autoFocus}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
              placeholder="Gene, CpG probe, or GRCh38 region"
              className={`field h-11 pl-9 text-[14px] ${value.trim() ? "pr-24" : "pr-3"}`}
              autoComplete="off"
              aria-describedby="atlas-search-hint"
              aria-invalid={Boolean(error)}
            />
            {value.trim() ? (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <Badge tone="muted">
                  {parsed.kind === "gene"
                    ? "Gene"
                    : parsed.kind === "probe"
                      ? "Probe"
                      : parsed.kind === "region"
                        ? "Region"
                        : "Query"}
                </Badge>
              </span>
            ) : null}
          </div>
          <button type="submit" className="btn btn-primary h-11 px-5">
            Search
          </button>
        </div>
      </form>
      <p id="atlas-search-hint" className="mt-2 text-[11px] text-ink-faint">
        GRCh38/hg38 · 485,403 panel probes · predicted β only
      </p>
      {error ? (
        <p className="mt-1.5 text-[12px] text-warm" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
