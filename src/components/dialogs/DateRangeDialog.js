// src/components/dialogs/DateRangeDialog.js
"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

const DATE_RANGES = [
  {
    id: "realtime",
    label: "Realtime",
    icon: "⚡",
    desc: "Active in the last 30 minutes",
  },
  { id: "today", label: "Today", icon: "📅", desc: "Current day" },
  { id: "7d", label: "Last Week", icon: "📆", desc: "Past 7 days" },
  { id: "30d", label: "Last Month", icon: "🗓️", desc: "Past 30 days" },
  { id: "1y", label: "Last Year", icon: "📊", desc: "Past 365 days" },
];

export default function DateRangeDialog({
  isOpen,
  onClose,
  selectedRange,
  onSelectRange,
}) {
  const [mounted, setMounted] = useState(false);
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setShowCustomPicker(false);
      setCustomStartDate("");
      setCustomEndDate("");
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  const handleRangeSelect = (rangeId) => {
    onSelectRange(rangeId);
    onClose();
  };

  const handleCustomDateApply = () => {
    if (customStartDate && customEndDate && customStartDate <= customEndDate) {
      const customRangeId = `custom-${customStartDate}-${customEndDate}`;
      onSelectRange(customRangeId);
      onClose();
    }
  };

  const isCustomRangeSelected =
    typeof selectedRange === "string" && selectedRange.startsWith("custom-");

  const today = new Date().toLocaleDateString("en-CA");
  const minDate = "2015-08-14";

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-range-dialog-title"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-2xl shadow-[0_0_60px_rgba(34,211,238,0.3)] border-2 border-cyan-400/30 animate-scale-in overflow-hidden">
        {/* Corner accents for main dialog */}
        <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400/60 rounded-tl-2xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-400/60 rounded-tr-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-cyan-400/60 rounded-bl-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400/60 rounded-br-2xl pointer-events-none" />

        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 pointer-events-none" />

        {/* Header */}
        <header className="relative px-6 py-5 border-b border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10">
          {/* Top corner accents */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-2xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400/40 rounded-tr-2xl" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 bg-cyan-400/30 blur-xl rounded-full" />
                <div className="relative w-11 h-11 rounded-xl border-2 border-cyan-400/60 bg-slate-900/50 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                  <svg
                    className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>

              {/* Text */}
              <div>
                <h2
                  id="date-range-dialog-title"
                  className="text-xl font-bold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                >
                  Select Time Period
                </h2>
                <p className="text-xs text-cyan-400/70 mt-0.5 font-medium">
                  Choose a date range for visitor data
                </p>
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="relative w-9 h-9 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/50 hover:bg-slate-800/70 flex items-center justify-center transition-all duration-200 group"
              aria-label="Close dialog"
            >
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

              <svg
                className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors relative z-10"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-cyan-400/80 uppercase tracking-[0.2em] mb-4 drop-shadow-[0_0_8px_rgba(34,211,238,0.3)]">
                Quick Picks
              </h3>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {DATE_RANGES.map((range) => {
                  const isSelected = range.id === selectedRange;

                  return (
                    <button
                      key={range.id}
                      onClick={() => handleRangeSelect(range.id)}
                      className={`group relative rounded-xl transition-all duration-300 overflow-hidden border focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                        isSelected
                          ? "bg-slate-900/50 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] scale-[1.02]"
                          : "bg-slate-900/30 border-slate-700/50 hover:border-cyan-400/60 hover:bg-slate-800/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] hover:scale-[1.01]"
                      }`}
                    >
                      {/* Corner accents */}
                      <div
                        className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-xl transition-colors ${
                          isSelected
                            ? "border-cyan-400"
                            : "border-cyan-400/40 group-hover:border-cyan-400/80"
                        }`}
                      />
                      <div
                        className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-xl transition-colors ${
                          isSelected
                            ? "border-cyan-400"
                            : "border-cyan-400/40 group-hover:border-cyan-400/80"
                        }`}
                      />

                      <div
                        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10`}
                      />

                      <div className="relative z-10 p-4 text-center space-y-2">
                        <div className="flex items-center justify-center">
                          <span
                            className={`text-2xl transition-all duration-200 ${
                              isSelected
                                ? "filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                                : ""
                            }`}
                          >
                            {range.icon}
                          </span>
                        </div>
                        <div>
                          <p
                            className={`text-sm font-semibold transition-colors ${
                              isSelected
                                ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                                : "text-slate-100 group-hover:text-cyan-300"
                            }`}
                          >
                            {range.label}
                          </p>
                          <p
                            className={`text-xs mt-1 transition-colors ${
                              isSelected
                                ? "text-cyan-400/80"
                                : "text-slate-400 group-hover:text-slate-300"
                            }`}
                          >
                            {range.desc}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="pt-2 animate-scale-in">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-300 bg-cyan-500/20 px-2 py-1 rounded-full border border-cyan-400/30 shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                              Active
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}

                <button
                  onClick={() => setShowCustomPicker(!showCustomPicker)}
                  className={`group relative rounded-xl transition-all duration-300 overflow-hidden border focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                    isCustomRangeSelected
                      ? "bg-slate-900/50 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] scale-[1.02]"
                      : "bg-slate-900/30 border-slate-700/50 hover:border-cyan-400/60 hover:bg-slate-800/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] hover:scale-[1.01]"
                  }`}
                >
                  {/* Corner accents */}
                  <div
                    className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-xl transition-colors ${
                      isCustomRangeSelected
                        ? "border-cyan-400"
                        : "border-cyan-400/40 group-hover:border-cyan-400/80"
                    }`}
                  />
                  <div
                    className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-xl transition-colors ${
                      isCustomRangeSelected
                        ? "border-cyan-400"
                        : "border-cyan-400/40 group-hover:border-cyan-400/80"
                    }`}
                  />

                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

                  <div className="relative z-10 p-4 text-center space-y-2">
                    <div className="flex items-center justify-center">
                      <span
                        className={`text-2xl transition-all duration-200 ${
                          isCustomRangeSelected
                            ? "filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                            : ""
                        }`}
                      >
                        🧭
                      </span>
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold transition-colors ${
                          isCustomRangeSelected
                            ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                            : "text-slate-100 group-hover:text-cyan-300"
                        }`}
                      >
                        Custom Range
                      </p>
                      <p
                        className={`text-xs mt-1 transition-colors ${
                          isCustomRangeSelected
                            ? "text-cyan-400/80"
                            : "text-slate-400 group-hover:text-slate-300"
                        }`}
                      >
                        {isCustomRangeSelected ? "Custom period" : "Pick dates"}
                      </p>
                    </div>
                    <div className="pt-2 flex items-center justify-center">
                      <svg
                        className={`w-4 h-4 transition-all duration-300 ${
                          showCustomPicker
                            ? "rotate-180 text-cyan-400"
                            : "text-slate-400 group-hover:text-cyan-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {showCustomPicker && (
              <div className="relative p-5 rounded-xl bg-slate-900/70 border border-cyan-400/30 space-y-4 animate-fade-in shadow-[0_0_30px_rgba(34,211,238,0.2)]">
                {/* Corner accents */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400/50 rounded-tl-xl" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-400/50 rounded-br-xl" />

                <h4 className="text-xs font-semibold text-cyan-400/80 uppercase tracking-[0.15em] drop-shadow-[0_0_8px_rgba(34,211,238,0.3)]">
                  Custom Range
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="analytics-start-date" className="block text-sm font-medium text-cyan-300/90">
                      Start Date
                    </label>
                    <input
                      id="analytics-start-date"
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      min={minDate}
                      max={customEndDate || today}
                      className="w-full px-3 py-3 bg-slate-900/80 border border-slate-700/50 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 hover:border-cyan-400/40 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="analytics-end-date" className="block text-sm font-medium text-cyan-300/90">
                      End Date
                    </label>
                    <input
                      id="analytics-end-date"
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      min={customStartDate || minDate}
                      max={today}
                      className="w-full px-3 py-3 bg-slate-900/80 border border-slate-700/50 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 hover:border-cyan-400/40 transition-all"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCustomDateApply}
                  disabled={!customStartDate || !customEndDate || customStartDate > customEndDate}
                  className={`relative w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 overflow-hidden ${
                    customStartDate && customEndDate
                      ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:scale-[1.02] border border-cyan-400/30"
                      : "bg-slate-800/50 text-slate-500 cursor-not-allowed border border-slate-700/50"
                  }`}
                >
                  {customStartDate && customEndDate && (
                    <>
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-300/50 rounded-tl-lg" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-300/50 rounded-br-lg" />
                    </>
                  )}
                  <span className="relative z-10">Apply Custom Range</span>
                </button>

                {customStartDate && customEndDate && (
                  <div className="text-xs text-center pt-2 border-t border-cyan-400/20">
                    {new Date(customEndDate).getTime() -
                      new Date(customStartDate).getTime() >
                    0 ? (
                      <span className="text-cyan-400/90">
                        Viewing{" "}
                        {Math.ceil(
                          (new Date(customEndDate) -
                            new Date(customStartDate)) /
                            (1000 * 60 * 60 * 24),
                        )}{" "}
                        days
                      </span>
                    ) : (
                      <span className="text-red-400">
                        End date must be after start date
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="relative px-6 py-4 border-t border-cyan-400/20 bg-slate-900/50">
          <div className="flex items-center gap-3 text-xs text-cyan-400/80">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-slate-900/70 border border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/50 rounded-tl-lg" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/50 rounded-br-lg" />

              <svg
                className="w-4 h-4 text-cyan-400 relative z-10"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="font-medium">Data updates automatically</span>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
