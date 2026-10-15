"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowDown, Github, Linkedin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { profile, sections, type SectionId } from "@/lib/profile";
import { asset, cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);
  const [hovered, setHovered] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, restDelta: 0.001 });

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 8);
    // The last section can be too short to cross the middle of the screen.
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
      setActive("contact");
    }
  });

  // A section is current while it crosses a band just above mid-screen.
  useEffect(() => {
    const targets = ["top", ...sections.map((section) => section.id)]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setActive(id === "top" ? null : (id as SectionId));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  // While the mobile menu is open: hold the page still, close on Escape,
  // and close if the window grows past the breakpoint.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  const resumeHref = asset(profile.resumePath);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
          scrolled || open
            ? "border-fg/10 bg-bg/80 backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-transparent",
        )}
      >
        <div className="page flex h-16 items-center justify-between gap-4">
          <a
            href="#top"
            onClick={() => setOpen(false)}
            className="group -m-1 flex items-center gap-2.5 rounded-xl p-1"
            aria-label={`${profile.displayName}, back to top`}
          >
            <Monogram />
            <span className="text-[15px] font-medium tracking-[-0.015em]">{profile.displayName}</span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center" onMouseLeave={() => setHovered(null)}>
              {sections.map((section) => {
                const isActive = active === section.id;
                return (
                  <li key={section.id} className="relative">
                    <a
                      href={`#${section.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onMouseEnter={() => setHovered(section.id)}
                      onFocus={() => setHovered(section.id)}
                      onBlur={() => setHovered(null)}
                      className={cn(
                        "relative z-10 block rounded-full px-3.5 py-2 text-sm transition-colors duration-200",
                        isActive ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {section.label}
                    </a>
                    <AnimatePresence>
                      {hovered === section.id ? (
                        <motion.span
                          layoutId="nav-hover"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-fg/[0.06]"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 520,
                            damping: 42,
                            opacity: { duration: 0.15 },
                          }}
                        />
                      ) : null}
                    </AnimatePresence>
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 mx-auto size-[3px] rounded-full bg-accent"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <a
              href={resumeHref}
              download
              className="btn btn-secondary btn-sm ml-2 hidden md:inline-flex"
            >
              Résumé
              <ArrowDown aria-hidden="true" className="nudge-down size-3.5" strokeWidth={2} />
            </a>
            <button
              ref={menuButton}
              type="button"
              className="icon-btn md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden="true" className="relative block h-3 w-[18px]">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-out-expo",
                    open && "translate-y-[5.25px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-out-expo",
                    open && "-translate-y-[5.25px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Reading progress, drawn along the header's bottom edge. */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className={cn(
            "absolute inset-x-0 -bottom-px h-px origin-left bg-accent transition-opacity duration-300",
            scrolled && !open ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-bg pt-16 md:hidden"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="page flex flex-1 flex-col justify-between pb-10 pt-6">
              <ul>
                {sections.map((section, i) => (
                  <motion.li
                    key={section.id}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ delay: 0.18 + i * 0.05, duration: 0.7, ease: EASE }}
                    className="border-b border-fg/10"
                  >
                    <a
                      href={`#${section.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active === section.id ? "location" : undefined}
                      className="group flex items-baseline gap-4 py-4"
                    >
                      <span className="font-mono text-xs text-subtle tabular">{section.index}</span>
                      <span
                        className={cn(
                          "text-[2.4rem] font-medium leading-none tracking-[-0.04em] transition-colors duration-200",
                          active === section.id ? "text-fg" : "text-fg/65 group-hover:text-fg",
                        )}
                      >
                        {section.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
                className="space-y-5"
              >
                <a href={resumeHref} download className="btn btn-primary btn-md w-full">
                  Download résumé
                  <ArrowDown aria-hidden="true" className="size-4" strokeWidth={2} />
                </a>
                <div className="flex items-center justify-between gap-4">
                  <a href={`mailto:${profile.email}`} className="truncate text-sm text-muted">
                    {profile.email}
                  </a>
                  <div className="flex shrink-0">
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub"
                      className="icon-btn"
                    >
                      <Github aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                    </a>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="icon-btn"
                    >
                      <Linkedin aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** A lowercase italic v on an ink tile, with the accent as a status dot. */
function Monogram() {
  return (
    <span
      aria-hidden="true"
      className="relative grid size-8 place-items-center rounded-[10px] bg-fg text-bg shadow-[inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-500 ease-out-expo group-hover:-rotate-6"
    >
      <span className="-translate-y-[2px] font-serif text-[23px] italic leading-none">v</span>
      <span className="absolute -right-[3px] -top-[3px] size-[11px] rounded-full border-2 border-bg bg-accent transition-transform duration-500 ease-out-expo group-hover:scale-125" />
    </span>
  );
}
