import { profile } from "@/lib/profile";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#080b12] px-4 py-8 text-center light:border-slate-200 light:bg-slate-50">
      <p className="mono text-xs text-slate-600 light:text-slate-500 sm:text-sm">
        Built by {profile.name} · © 2026 · {profile.email}
      </p>
    </footer>
  );
}
