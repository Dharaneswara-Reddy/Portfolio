import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DisplayCard = {
  icon: ReactNode;
  title: string;
  description: string;
  date: string;
  className?: string;
  iconClassName?: string;
  titleClassName?: string;
};

export function DisplayCards({ cards }: { cards: DisplayCard[] }) {
  return (
    <div className="mx-auto grid min-h-[320px] w-full max-w-[520px] scale-[0.86] place-items-center [grid-template-areas:'stack'] sm:scale-100">
      {cards.map((card) => (
        <article
          key={card.title}
          className={cn(
            "group/card [grid-area:stack] w-[min(92vw,360px)] rounded-2xl border border-slate-700/80 bg-[#0a0f1a]/92 p-5 shadow-2xl shadow-slate-950/30 backdrop-blur transition-all duration-500 ease-out hover:z-20 hover:-translate-y-8 hover:rotate-0 hover:border-blue-400/45 hover:shadow-blue-glow light:border-slate-200 light:bg-white light:shadow-slate-200/60",
            card.className,
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div
              className={cn(
                "grid size-10 place-items-center rounded-full border border-slate-700/80 bg-slate-950/70 text-blue-300 light:border-slate-200 light:bg-slate-50",
                card.iconClassName,
              )}
            >
              {card.icon}
            </div>
            <span className="mono rounded-full border border-slate-700/70 bg-slate-950/60 px-3 py-1 text-xs text-slate-400 light:border-slate-200 light:bg-slate-50 light:text-slate-500">
              {card.date}
            </span>
          </div>
          <div className="mt-8 space-y-2">
            <h3
              className={cn(
                "text-xl font-semibold text-blue-300",
                card.titleClassName,
              )}
            >
              {card.title}
            </h3>
            <p className="text-sm leading-6 text-slate-400 light:text-slate-600">
              {card.description}
            </p>
          </div>
          <div className="mt-8 h-2 overflow-hidden rounded-full bg-slate-900 light:bg-slate-100">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-500 group-hover/card:w-full" />
          </div>
        </article>
      ))}
    </div>
  );
}
