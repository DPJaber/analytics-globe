// src/components/cards/PeakHoursCard.js
"use client";

import { useMemo } from "react";
import InfoTooltip from "@/components/ui/info-tooltip";
import EmptyState from "./EmptyState";

const formatHour = (hour) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}${period}`;
};

export default function PeakHoursCard({ hours = [] }) {
  // hours expected format: [{ hour: '00', sessions: 120 }, ...]

  const byHour = useMemo(() => new Map(hours.map((hour) => [Number(hour.hour), hour.sessions])), [hours]);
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

      <div className="flex-1 min-h-0 w-full flex items-end gap-[2px] pt-2 pb-4 px-1 relative">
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
            const sessions = byHour.get(i) || 0;
            const heightPercent = (sessions / maxSessions) * 100;
            const isPeak = heightPercent > 80;

            return (
              <InfoTooltip key={i} text={`${formatHour(i)}: ${sessions.toLocaleString()} sessions`}>
              <div tabIndex={0}
                className="flex-1 flex flex-col items-center h-full justify-end relative cursor-crosshair transition-colors duration-200 hover:bg-slate-800/30 rounded-t-sm"
              >
                <div
                  className={`w-full min-w-[3px] rounded-t-sm transition-all duration-300 ${
                    isPeak
                      ? "bg-gradient-to-t from-cyan-500 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                      : "bg-slate-700/50 hover:bg-cyan-600/50"
                  }`}
                  style={{ height: `${sessions > 0 ? Math.max(heightPercent, 2) : 0}%` }}
                />


                {(i === 0 || i === 6 || i === 12 || i === 18) && (
                  <span className="absolute -bottom-4 text-[8px] text-slate-500 select-none pointer-events-none whitespace-nowrap">
                    {formatHour(i)}
                  </span>
                )}
              </div>
              </InfoTooltip>
            );
          })
        )}
      </div>
    </div>
  );
}
