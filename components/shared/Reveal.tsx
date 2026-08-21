"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 0.61, 0.24, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}

/**
 * Fades a block up as it enters the viewport. Collapses to a plain fade when
 * the visitor has asked for reduced motion.
 */
export function Reveal({ children, delay = 0, y = 26, className, as = "div" }: RevealProps) {
  const reduced = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
      transition={{ duration: reduced ? 0.3 : 0.85, delay: reduced ? 0 : delay, ease: EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

export interface HeadingLine {
  text: string;
  accent?: boolean;
}

interface RevealHeadingProps {
  /** Each entry is one visual line; words inside animate individually. */
  lines: (string | HeadingLine)[];
  className?: string;
  lineClassName?: string;
  accentClassName?: string;
  as?: "h1" | "h2";
  delay?: number;
  /** Target for the parent section's aria-labelledby. */
  id?: string;
}

/**
 * Cinematic heading reveal: lines stagger, and words within each line stagger
 * again, so a long heading unfurls instead of appearing all at once.
 */
export function RevealHeading({
  lines,
  className,
  lineClassName,
  accentClassName = "text-sky-300",
  as = "h2",
  delay = 0,
  id,
}: RevealHeadingProps) {
  const reduced = useReducedMotion();
  const Heading = as;

  const normalised: HeadingLine[] = lines.map((line) =>
    typeof line === "string" ? { text: line, accent: false } : line,
  );

  return (
    <Heading id={id} className={className}>
      {normalised.map((line, lineIndex) => {
        const words = line.text.split(" ");

        return (
          <span key={`${line.text}-${lineIndex}`} className={cn("block", lineClassName)}>
            {words.map((word, wordIndex) => (
              <Fragment key={`${word}-${wordIndex}`}>
                {/* The clipping wrapper is what makes words rise out of nothing. */}
                <span className="inline-block overflow-hidden align-bottom">
                  <motion.span
                    initial={{ opacity: 0, y: reduced ? 0 : "90%" }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                    transition={{
                      duration: reduced ? 0.3 : 0.9,
                      delay: reduced ? 0 : delay + lineIndex * 0.09 + wordIndex * 0.05,
                      ease: EASE,
                    }}
                    className={cn("inline-block", line.accent && accentClassName)}
                  >
                    {word}
                  </motion.span>
                </span>
                {/* A real space between the clipped boxes: trailing whitespace
                    inside an inline-block collapses, so the words would
                    otherwise run together. */}
                {wordIndex < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
        );
      })}
    </Heading>
  );
}
