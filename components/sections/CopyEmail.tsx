"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** The address as a large mail link, with a copy button beside it. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const reset = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(reset.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // No clipboard access (insecure context, denied permission): fall
      // back to opening the mail client instead of failing silently.
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
      <a
        href={`mailto:${email}`}
        className="line-trigger group inline-flex min-w-0 items-center gap-3 text-[clamp(1.3rem,0.95rem+1.7vw,2.3rem)] font-medium tracking-[-0.035em]"
      >
        <span className="link-line truncate pb-1">{email}</span>
        <ArrowUpRight
          aria-hidden="true"
          className="nudge-diag size-[0.85em] shrink-0 text-muted transition-colors duration-300 group-hover:text-accent-text"
          strokeWidth={1.75}
        />
      </a>
      <button type="button" onClick={copy} className="btn btn-secondary btn-sm min-w-[6.75rem]">
        <span aria-hidden="true" className="relative size-3.5">
          <Copy
            className={cn(
              "absolute inset-0 size-3.5 transition-[opacity,transform,filter] duration-300 ease-out-expo",
              copied ? "scale-50 opacity-0 blur-[2px]" : "scale-100 opacity-100 blur-0",
            )}
            strokeWidth={2}
          />
          <Check
            className={cn(
              "absolute inset-0 size-3.5 text-ok transition-[opacity,transform,filter] duration-300 ease-out-expo",
              copied ? "scale-100 opacity-100 blur-0" : "scale-50 opacity-0 blur-[2px]",
            )}
            strokeWidth={2.25}
          />
        </span>
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}
