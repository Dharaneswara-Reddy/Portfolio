import { profile } from "@/lib/profile";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-100/8 px-5 py-9 sm:px-8 lg:px-20 xl:px-28">
      <div className="mono flex flex-col gap-3 text-[0.58rem] uppercase tracking-[0.24em] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {profile.initials} — {profile.name}
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-sky-300"
          >
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-sky-300"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="transition-colors hover:text-sky-300"
          >
            Email
          </a>
          <span aria-hidden="true" className="h-2.5 w-px bg-slate-700" />
          <span>&copy; {year}</span>
        </span>
      </div>
    </footer>
  );
}
