import { ArrowUp } from "lucide-react";
import { profile } from "@/lib/profile";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="page flex flex-col gap-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {profile.name}
        </p>
        <p className="eyebrow hidden lg:block">Set in Geist &amp; Instrument Serif · Built with Next.js</p>
        <a href="#top" className="line-trigger inline-flex items-center gap-1.5 self-start text-fg sm:self-auto">
          <span className="link-line">Back to top</span>
          <ArrowUp aria-hidden="true" className="nudge-up size-3.5" strokeWidth={2} />
        </a>
      </div>
    </footer>
  );
}
