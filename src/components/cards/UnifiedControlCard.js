// src/components/cards/UnifiedControlCard.js

"use client";

import { useCallback, useMemo } from "react";
import EmptyState from "./EmptyState";
import InfoTooltip from "@/components/ui/info-tooltip";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function UnifiedControlCard({
  availableProperties,
  selectedPropertyId,
  onOpenPropertyDialog,
  totalVisitors,
  organicSearchSessions,
  organicSearchError,
  totalSessions,
  totalPageViews,
  updatedAt,
  timeZone,
  mode,
  selectedDateRange,
  onOpenDateDialog,
  onOpenAvatarDialog,
  onOpenThemeDialog,
  avatarPreferences,
  selectedTheme,
  isAutoRotating,
  onToggleRotation,
  onRefreshData,
  isRefreshing,
}) {
  const selectedProperty = useMemo(
    () => availableProperties?.find((p) => p.id === selectedPropertyId),
    [availableProperties, selectedPropertyId],
  );

  const hasMultipleProperties = useMemo(
    () => availableProperties && availableProperties.length > 1,
    [availableProperties],
  );

  const getDateRangeLabel = useCallback(() => {
    if (selectedDateRange.startsWith("custom-")) {
      const parts = selectedDateRange.replace("custom-", "").split("-");
      if (parts.length >= 6) {
        const startDate = `${parts[0]}-${parts[1]}-${parts[2]}`;
        const endDate = `${parts[3]}-${parts[4]}-${parts[5]}`;

        const formatDate = (dateStr) => {
          const date = new Date(dateStr);
          return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
        };

        return `${formatDate(startDate)} - ${formatDate(endDate)}`;
      }
    }

    switch (selectedDateRange) {
      case "today":
        return "Today";
      case "realtime":
        return "Realtime";
      case "7d":
        return "7 Days";
      case "30d":
        return "30 Days";
      case "1y":
        return "365 Days";
      case "all":
        return "All Time";
      default:
        return "All Time";
    }
  }, [selectedDateRange]);

  const formatNumber = useCallback((num) => {
    if (num == null) return "—";
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1).replace(/\.0$/, "") + "B";
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num.toLocaleString();
  }, []);

  const searchRatio = useMemo(
    () =>
      organicSearchSessions > 0 && totalSessions > 0
        ? ((organicSearchSessions / totalSessions) * 100).toFixed(1)
        : null,
    [organicSearchSessions, totalSessions],
  );

  const freshnessHelp = [
    updatedAt ? `Fetched ${new Date(updatedAt).toLocaleTimeString()}.` : "Waiting for analytics.",
    mode === "realtime" ? "Realtime covers the last 30 minutes." : "Google processing may delay recent historical data.",
    timeZone ? `Dates use the property's timezone: ${timeZone}.` : null,
  ].filter(Boolean).join(" ");
  const totalsHelp = [
    "Active users from Google's dedicated total, not the sum of country or category rows.",
    totalSessions != null ? `${totalSessions.toLocaleString()} sessions.` : null,
    totalPageViews != null ? `${totalPageViews.toLocaleString()} page/screen views.` : null,
    freshnessHelp,
  ].filter(Boolean).join(" ");

  // if (!availableProperties || availableProperties.length === 0) return null;

  return (
    <div
      className="analytics-control-card neon-accent-card pointer-events-auto h-full min-h-0 custom-scrollbar"
      style={{ animationDelay: "0.2s" }}
    >
      {!availableProperties || availableProperties.length === 0 ? (
        <EmptyState message="No properties found" icon="🌐" />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className={`flex items-center gap-2 flex-1 min-w-0 ${
                hasMultipleProperties
                  ? "cursor-pointer hover:opacity-80 transition-opacity"
                  : ""
              }`}
              onClick={hasMultipleProperties ? onOpenPropertyDialog : undefined}
              role={hasMultipleProperties ? "button" : undefined}
              tabIndex={hasMultipleProperties ? 0 : undefined}
              onKeyDown={
                hasMultipleProperties
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        onOpenPropertyDialog();
                      }
                    }
                  : undefined
              }
              aria-label={hasMultipleProperties ? "Change website" : undefined}
            >
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
                <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50 overflow-hidden">
                  {selectedProperty?.link ? (
                    <>
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${selectedProperty.link}&sz=64`}
                        alt={selectedProperty.name}
                        className="w-4 h-4 object-contain"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "inline";
                        }}
                      />
                      <span className="text-sm hidden">🌐</span>
                    </>
                  ) : (
                    <span className="text-sm">🌐</span>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-xs sm:text-sm font-bold text-cyan-300 truncate">
                    {selectedProperty?.name || "Unknown Property"}
                  </span>
                  {hasMultipleProperties && (
                    <svg
                      className="w-3 h-3 text-cyan-400/60 flex-shrink-0"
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
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <TooltipProvider delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={onToggleRotation}
                      className={`flex-shrink-0 w-8 h-8 rounded-lg border transition-all duration-200 flex items-center justify-center group ${
                        isAutoRotating
                          ? "border-green-400/60 bg-green-500/20 hover:bg-green-500/30"
                          : "border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-400/60"
                      }`}
                      aria-label={
                        isAutoRotating ? "Stop rotation" : "Start rotation"
                      }
                    >
                      {isAutoRotating ? (
                        <svg
                          className="w-4 h-4 text-green-400 transition-all duration-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-all duration-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="bg-slate-900 border-cyan-500/30 text-cyan-100"
                  >
                    <p>
                      {isAutoRotating
                        ? "Stop globe rotation"
                        : "Start globe rotation"}
                    </p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={onRefreshData}
                      disabled={isRefreshing}
                      className={`flex-shrink-0 w-8 h-8 rounded-lg border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-400/60 transition-all duration-200 flex items-center justify-center group ${
                        isRefreshing ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      aria-label="Refresh data"
                    >
                      <svg
                        className={`w-4 h-4 text-cyan-400 transition-transform duration-300 ${
                          isRefreshing
                            ? "animate-spin"
                            : "group-hover:rotate-180"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="bg-slate-900 border-cyan-500/30 text-cyan-100"
                  >
                    <p>{isRefreshing ? "Refreshing..." : "Refresh data"}</p>
                    <p className="mt-1 max-w-64 text-xs text-slate-300">{freshnessHelp}{organicSearchError ? " Organic sessions are unavailable. Refresh to retry." : ""}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent mb-3" />

          <div className="space-y-2 mb-3">
            <div className="flex items-center gap-2">
              <TooltipProvider delayDuration={300}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={onOpenDateDialog}
                      className="flex-shrink-0 w-7 h-7 rounded-lg border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-400/60 transition-all duration-200 flex items-center justify-center group"
                      aria-label="Change date range"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform"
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
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="bg-slate-900 border-cyan-500/30 text-cyan-100"
                  >
                    <p>Change date range</p>
                    <p className="mt-1 max-w-64 text-xs text-slate-300">{freshnessHelp}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <button
                onClick={onOpenDateDialog}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-cyan-400/80 hover:text-cyan-300 transition-colors"
                aria-label="Change date range"
              >
                {getDateRangeLabel()}
              </button>
            </div>

            <div className="flex items-stretch gap-2">
              <div className="flex-1 relative p-2 rounded-lg border border-slate-700/50 bg-slate-900/30 hover:bg-slate-800/40 transition-all duration-300 group">
                <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

                <div className="flex items-center gap-1 mb-1">
                  <svg
                    className="w-3 h-3 text-cyan-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                  <InfoTooltip text={totalsHelp}>
                    <span tabIndex={0} className="cursor-help text-[8px] sm:text-[9px] text-cyan-400/80 uppercase tracking-wide font-medium focus-visible:outline-cyan-400">
                      Active users
                    </span>
                  </InfoTooltip>
                </div>
                <div className="text-lg sm:text-xl font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                  {formatNumber(totalVisitors)}
                </div>
              </div>

              {mode !== "realtime" && (
                <div className="flex-1 relative p-2 rounded-lg border border-slate-700/50 bg-slate-900/30 hover:bg-slate-800/40 transition-all duration-300 group">
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

                  <div className="flex items-center gap-1 mb-1">
                    <svg
                      className="w-3 h-3 text-cyan-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <InfoTooltip text={organicSearchError ? "Organic sessions are unavailable. Use Refresh data to retry." : "Sessions attributed to the Organic Search channel. The percentage uses total sessions, not active users."}>
                      <span tabIndex={0} className={`cursor-help text-[8px] sm:text-[9px] uppercase tracking-wide font-medium ${organicSearchError ? "text-amber-300" : "text-cyan-400/80"}`}>
                        Organic sessions
                      </span>
                    </InfoTooltip>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg sm:text-xl font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                      {formatNumber(organicSearchSessions)}
                    </span>
                    {searchRatio && (
                      <span className="text-[8px] sm:text-[9px] text-cyan-400/60 font-medium">
                        {searchRatio}%
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent mb-3" />

          <div className="flex items-stretch gap-2">
            <button
              onClick={onOpenAvatarDialog}
              className="flex-1 relative p-2 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/30 hover:bg-slate-800/40 transition-all duration-300 group text-left"
              aria-label="Open avatar customization"
            >
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <span className="text-base filter drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]">
                    👤
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] sm:text-[9px] text-cyan-400/80 uppercase tracking-wide font-medium">
                      Avatar
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                      Style
                    </div>
                  </div>
                </div>
                <svg
                  className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>

            <button
              onClick={onOpenThemeDialog}
              className="flex-1 relative p-2 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/30 hover:bg-slate-800/40 transition-all duration-300 group text-left"
              aria-label="Open globe theme customization"
            >
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <span className="text-base filter drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]">
                    🌍
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] sm:text-[9px] text-cyan-400/80 uppercase tracking-wide font-medium">
                      Globe
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                      Theme
                    </div>
                  </div>
                </div>
                <svg
                  className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
