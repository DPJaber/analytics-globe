// src/components/cards/BusiestDaysCard.js
"use client";

const DAYS_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

import EmptyState from "./EmptyState";
import InfoTooltip from "@/components/ui/info-tooltip";

export default function BusiestDaysCard({ days = [] }) {
  // Normalize data map
  const dataMap = days.reduce((acc, curr) => {
    acc[curr.day] = curr.value;
    return acc;
  }, {});

  const maxValue = Math.max(...days.map((d) => d.value), 1);

  // if (!days || days.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.5s" }}
    >
      <div className="flex items-center gap-2 mb-4 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">📅</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Weekly Traffic
        </h3>
      </div>

      <div className="flex-1 min-h-0 flex items-end justify-between gap-1 relative pt-4">
        {days.length === 0 ? (
          <EmptyState message="No traffic data" icon="📅" />
        ) : (
          DAYS_ORDER.map((dayName, idx) => {
            const value = dataMap[dayName] || 0;
            const heightPercent = (value / maxValue) * 100;
            const isWeekend = idx >= 5;

            return (
              <InfoTooltip key={dayName} text={`${dayName}: ${value.toLocaleString()} sessions`}>
              <div tabIndex={0}
                className="flex-1 flex flex-col items-center group h-full justify-end relative"
              >
                <div
                  className="min-h-0 flex-1 w-full max-w-[12px] bg-slate-800 rounded-full relative overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                >
                  <div
                    className={`absolute bottom-0 w-full rounded-full transition-all duration-700 ${
                      heightPercent > 80
                        ? "bg-gradient-to-t from-cyan-600 to-cyan-300"
                        : isWeekend
                          ? "bg-slate-500/50"
                          : "bg-cyan-900/60"
                    }`}
                    style={{ height: `${value > 0 ? Math.max(heightPercent, 2) : 0}%` }}
                  />
                </div>

                <span
                  className={`shrink-0 text-[9px] mt-2 font-medium ${isWeekend ? "text-slate-500" : "text-slate-300"}`}
                >
                  {DAYS_SHORT[idx]}
                </span>

              </div>
              </InfoTooltip>
            );
          })
        )}
      </div>
    </div>
  );
}
