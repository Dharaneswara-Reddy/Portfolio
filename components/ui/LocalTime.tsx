"use client";

import { useSyncExternalStore } from "react";

// Re-read the clock every second, but only re-render when the minute turns:
// the snapshot is the current minute, so equal snapshots skip the render.
const subscribe = (onTick: () => void) => {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
};
const currentMinute = () => Math.floor(Date.now() / 60_000);
const noMinuteOnServer = () => null;

type LocalTimeProps = {
  timeZone: string;
  zoneLabel: string;
  className?: string;
};

/** The visitor sees the time where Venkat is, with a blinking separator. */
export function LocalTime({ timeZone, zoneLabel, className }: LocalTimeProps) {
  const minute = useSyncExternalStore(subscribe, currentMinute, noMinuteOnServer);

  let hour = "--";
  let min = "--";
  let period = "";
  if (minute !== null) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(new Date(minute * 60_000));
    hour = parts.find((p) => p.type === "hour")?.value ?? hour;
    min = parts.find((p) => p.type === "minute")?.value ?? min;
    period = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
  }

  return (
    <time className={className} suppressHydrationWarning>
      <span className="tabular">
        {hour}
        <span className="blink" aria-hidden="true">
          :
        </span>
        <span className="sr-only">:</span>
        {min}
      </span>
      {period ? ` ${period}` : ""} {zoneLabel}
    </time>
  );
}
