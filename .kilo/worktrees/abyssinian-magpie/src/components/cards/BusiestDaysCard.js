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
              <div
                key={dayName}
                className="flex-1 flex flex-col items-center group h-full justify-end relative"
              >
                <div
                  className={`w-full max-w-[12px] bg-slate-800 rounded-full relative overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]`}
                  style={{ height: "100%" }}
                >
                  <div
                    className={`absolute bottom-0 w-full rounded-full transition-all duration-700 ${
                      heightPercent > 80
                        ? "bg-gradient-to-t from-cyan-600 to-cyan-300"
                        : isWeekend
                          ? "bg-slate-500/50"
                          : "bg-cyan-900/60"
                    }`}
                    style={{ height: `${Math.max(heightPercent, 5)}%` }}
                  />
                </div>

                <span
                  className={`text-[9px] mt-2 font-medium ${isWeekend ? "text-slate-500" : "text-slate-300"}`}
                >
                  {DAYS_SHORT[idx]}
                </span>

                {/* Tooltip */}
                <div className="absolute bottom-[calc(100%+5px)] bg-slate-900 border border-cyan-500/30 px-2 py-1 rounded text-[10px] text-cyan-300 opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity">
                  {value.toLocaleString()}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
