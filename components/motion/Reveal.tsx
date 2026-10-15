"use client";

import { motion, type Variants } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

const rise: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
};

const tags = {
  div: motion.div,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  dl: motion.dl,
  p: motion.p,
} as const;

type Tag = keyof typeof tags;

type RevealProps = {
  children: ReactNode;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  delay?: number;
};

/** Rises into place out of a slight blur the first time it scrolls into view. */
export function Reveal({ children, as = "div", className, style, delay = 0 }: RevealProps) {
  const Component = tags[as] as typeof motion.div;
  return (
    <Component
      className={className}
      style={style}
      variants={rise}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Component>
  );
}

/** The section-opening ruler, drawn in from the left. */
export function Ruler({ className }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      className={className ? `ruler ${className}` : "ruler"}
      initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.4, ease: EASE }}
    />
  );
}

/** Reveals its <StaggerItem> children one after another. */
export function Stagger({
  children,
  as = "div",
  className,
  gap = 0.07,
  delay = 0,
}: RevealProps & { gap?: number }) {
  const Component = tags[as] as typeof motion.div;
  const orchestrate: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: gap, delayChildren: delay } },
  };
  return (
    <Component
      className={className}
      variants={orchestrate}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({ children, as = "div", className, style }: RevealProps) {
  const Component = tags[as] as typeof motion.div;
  return (
    <Component
      className={className}
      style={style}
      variants={rise}
      transition={{ duration: 0.9, ease: EASE }}
    >
      {children}
    </Component>
  );
}
