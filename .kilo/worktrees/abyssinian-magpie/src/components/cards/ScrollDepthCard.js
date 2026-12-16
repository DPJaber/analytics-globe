"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function ScrollDepthCard({ topEvents = [] }) {
  // Try to find a scroll event
  const scrollEvent = useMemo(
    () => topEvents.find((e) => e.name.toLowerCase().includes("scroll")),
    [topEvents],
  );

  // Try to find 'page_view' or sessionstart for ratio
  const baseEvent = useMemo(
    () =>
      topEvents.find(
        (e) => e.name === "page_view" || e.name === "session_start",
      ),
    [topEvents],
  );

  const coverage = useMemo(() => {
    if (!scrollEvent || !baseEvent /* || baseEvent.count === 0 */) return 0;
    return Math.min(
      100,
      Math.round((scrollEvent.count / baseEvent.count) * 100),
    );
  }, [scrollEvent, baseEvent]);

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "1.0s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-amber-400/60 bg-slate-900/50">
              <span className="text-sm">📜</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
            Scroll Depth
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 min-h-0">
        {scrollEvent ? (
          <div className="w-full space-y-3 px-2">
            <div className="flex justify-between text-[10px] text-slate-300 uppercase font-bold">
              <span>Scroll Activity</span>
              <span className="text-amber-300">{coverage}% of Views</span>
            </div>
            <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-600 to-amber-400"
                style={{ width: `${coverage}%` }}
              />
              {/* Markers for 25, 50, 75 */}
              <div className="absolute top-0 left-1/4 h-full w-px bg-slate-900/50" />
              <div className="absolute top-0 left-1/2 h-full w-px bg-slate-900/50" />
              <div className="absolute top-0 left-3/4 h-full w-px bg-slate-900/50" />
            </div>
            <div className="text-[9px] text-slate-400 text-center">
              Based on {scrollEvent.count.toLocaleString()} scroll events
              recorded
            </div>
          </div>
        ) : (
          <EmptyState message="No scroll data detected" icon="📜" />
        )}
      </div>
    </div>
  );
}
