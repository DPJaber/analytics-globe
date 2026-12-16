// src/components/cards/PeakHoursCard.js
"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

const formatHour = (hour) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}${period}`;
};

const ClockTooltip = ({ hour, sessions }) => {
  return (
    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-sm border border-cyan-500/30 p-2 rounded-xl text-cyan-100 z-50 shadow-[0_0_20px_rgba(34,211,238,0.15)] min-w-[80px] animate-fade-in-up">
      <div className="flex flex-col items-center gap-1.5">
        {/* Text Details */}
        <div className="text-center">
          <div className="text-xs font-bold text-cyan-300">
            {formatHour(hour)}
          </div>
          <div className="text-[10px] text-cyan-400/70 font-medium">
            {sessions.toLocaleString()} sessions
          </div>
        </div>
      </div>

      {/* Triangle pointer */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-slate-900/95" />
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[2px] border-4 border-transparent border-t-cyan-500/30 -z-10" />
    </div>
  );
};

export default function PeakHoursCard({ hours = [] }) {
  // hours expected format: [{ hour: '00', sessions: 120 }, ...]

  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Sort by hour to ensure correct order
  const sortedHours = useMemo(() => {
    return [...hours].sort((a, b) => parseInt(a.hour) - parseInt(b.hour));
  }, [hours]);

  const maxSessions = Math.max(...hours.map((h) => h.sessions), 1);

  // if (!hours || hours.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.4s" }}
    >
      <div className="flex items-center gap-2 mb-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">🕐</span>
        </div>
        <div>
          <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
            Peak Hours
          </h3>
          <p className="text-[9px] text-cyan-400/60">24-Hour Activity</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full flex items-end gap-[2px] pt-12 pb-2 px-1 relative">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 opacity-20 pt-10">
          <div className="w-full border-t border-dashed border-cyan-100" />
          <div className="w-full border-t border-dashed border-cyan-100" />
          <div className="w-full border-t border-dashed border-cyan-100" />
        </div>

        {/* Bars */}
        {hours.length === 0 ? (
          <EmptyState message="No peak hours data" icon="🕐" />
        ) : (
          Array.from({ length: 24 }).map((_, i) => {
            const hourData = sortedHours.find(
              (h) => parseInt(h.hour) === i,
            ) || {
              sessions: 0,
            };
            const heightPercent = (hourData.sessions / maxSessions) * 100;
            const isPeak = heightPercent > 80;

            return (
              <div
                key={i}
                className="flex-1 flex flex-col items-center h-full justify-end relative cursor-crosshair transition-colors duration-200 hover:bg-slate-800/30 rounded-t-sm"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div
                  className={`w-full min-w-[3px] rounded-t-sm transition-all duration-300 ${
                    isPeak
                      ? "bg-gradient-to-t from-cyan-500 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                      : "bg-slate-700/50 hover:bg-cyan-600/50"
                  }`}
                  style={{ height: `${Math.max(heightPercent, 5)}%` }}
                />

                {hoveredIndex === i && (
                  <ClockTooltip hour={i} sessions={hourData.sessions} />
                )}

                {(i === 0 || i === 6 || i === 12 || i === 18) && (
                  <span className="absolute -bottom-4 text-[8px] text-slate-500 select-none pointer-events-none whitespace-nowrap">
                    {formatHour(i)}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
