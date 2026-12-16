"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ReferrersStatsCard({ referrers = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalReferrers = useMemo(
    () => referrers.reduce((sum, r) => sum + r.count, 0),
    [referrers],
  );

  const getReferrerIcon = (referrer) => {
    const ref = referrer.toLowerCase();
    if (ref === "direct" || ref === "(direct)") return "🔗";
    if (ref.includes("google")) return "🔍";
    if (ref.includes("facebook") || ref.includes("fb")) return "👥";
    if (
      ref.includes("twitter") ||
      ref.includes("x.com") ||
      ref.includes("t.co")
    )
      return "🐦";
    if (ref.includes("linkedin")) return "💼";
    if (ref.includes("instagram")) return "📸";
    if (ref.includes("youtube")) return "📺";
    if (ref.includes("reddit")) return "🤖";
    if (ref.includes("github")) return "🐙";
    if (ref.includes("bing")) return "🅱️";
    if (ref.includes("yahoo")) return "❓";
    if (ref.includes("duckduckgo")) return "🦆";
    return "🌐";
  };

  const getCategoryColor = (referrer) => {
    const ref = referrer.toLowerCase();
    if (ref === "direct" || ref === "(direct)") return "text-slate-400"; // Direct
    if (
      ref.includes("google") ||
      ref.includes("bing") ||
      ref.includes("yahoo") ||
      ref.includes("duckduckgo")
    )
      return "text-blue-400"; // Search
    if (
      ref.includes("facebook") ||
      ref.includes("twitter") ||
      ref.includes("x.com") ||
      ref.includes("linkedin") ||
      ref.includes("instagram") ||
      ref.includes("reddit")
    )
      return "text-purple-400"; // Social
    return "text-cyan-400"; // Referral/Other
  };

  const getCategoryLabel = (referrer) => {
    const ref = referrer.toLowerCase();
    if (ref === "direct" || ref === "(direct)") return "Direct";
    if (
      ref.includes("google") ||
      ref.includes("bing") ||
      ref.includes("yahoo") ||
      ref.includes("duckduckgo")
    )
      return "Search";
    if (
      ref.includes("facebook") ||
      ref.includes("twitter") ||
      ref.includes("x.com") ||
      ref.includes("linkedin") ||
      ref.includes("instagram") ||
      ref.includes("reddit")
    )
      return "Social";
    return "Referral";
  };

  const formatReferrerDetail = (referrer) => {
    if (!referrer.includes(".") && !referrer.startsWith("http")) {
      return { display: referrer, full: referrer, domain: referrer, path: "" };
    }
    if (referrer === "direct" || referrer === "(direct)") {
      return {
        display: "Direct / None",
        full: "Direct traffic (no referrer)",
        domain: "Direct",
        path: "",
      };
    }

    try {
      // Try to parse as URL
      const url = new URL(
        referrer.startsWith("http") ? referrer : `https://${referrer}`,
      );
      return {
        display: url.hostname.replace("www.", ""),
        full: referrer,
        domain: url.hostname,
        path: url.pathname + url.search + url.hash,
      };
    } catch {
      // If not a valid URL, return as-is
      return {
        display: referrer,
        full: referrer,
        domain: referrer,
        path: "",
      };
    }
  };

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.6s" }}
    >
      {/* Neon header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">🔗</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
              Traffic Sources
            </div>
            <div className="text-[9px] text-slate-400 font-medium">
              Sessions by source
            </div>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
            {totalReferrers.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Referrer list with neon accents */}
      <div className="space-y-3 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {referrers.length === 0 ? (
          <EmptyState message="No traffic source data" icon="🔗" />
        ) : (
          referrers.map((referrer, index) => {
            const percentage =
              totalReferrers > 0
                ? ((referrer.count / totalReferrers) * 100).toFixed(1)
                : 0;

            const details = formatReferrerDetail(referrer.referrer);
            const isExpanded = expandedIndex === index;
            const categoryColor = getCategoryColor(referrer.referrer);
            const categoryLabel = getCategoryLabel(referrer.referrer);

            return (
              <div
                key={index}
                className="group cursor-pointer relative"
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
              >
                {/* Background Progress Bar */}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-slate-800/40 to-transparent rounded-lg pointer-events-none transition-all duration-500"
                  style={{ width: `${percentage}%`, opacity: 0.3 }}
                />

                <div
                  className={`relative p-2.5 rounded-lg border transition-all duration-200 ${isExpanded ? "border-cyan-500/50 bg-slate-800/60" : "border-slate-800/50 hover:border-cyan-500/30 hover:bg-slate-800/30"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Left: Icon & Name */}
                    <div className="flex items-start gap-2.5 w-[40%] min-w-0">
                      <div
                        className={`flex items-center justify-center w-8 h-8 rounded-md bg-slate-900/80 border border-slate-700/50 flex-shrink-0 text-base shadow-sm group-hover:shadow-cyan-500/20 transition-shadow ${categoryColor}`}
                      >
                        {getReferrerIcon(referrer.referrer)}
                      </div>

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-100 truncate group-hover:text-cyan-200 transition-colors">
                            {details.domain}
                          </span>
                          {isExpanded && (
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 ${categoryColor} opacity-80`}
                            >
                              {categoryLabel}
                            </span>
                          )}
                        </div>

                        {/* Sub-path or category label */}
                        <div className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                          {!isExpanded && (
                            <span className={`${categoryColor} opacity-70`}>
                              {categoryLabel}
                            </span>
                          )}
                          {details.path &&
                            details.path !== "/" &&
                            !isExpanded && (
                              <>
                                <span className="text-slate-600">•</span>
                                <span className="truncate opacity-60 max-w-[120px]">
                                  {details.path}
                                </span>
                              </>
                            )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Stats */}
                    <div className="flex flex-col items-end gap-0.5 flex-1 min-w-0">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.3)]">
                          {referrer.count.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 w-full justify-end">
                        <div className="h-1.5 w-full max-w-[140px] bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cyan-500 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-medium text-slate-400 w-8 text-right">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="mt-3 pt-2 border-t border-slate-700/50 animate-fade-in-down">
                      <div className="flex flex-col gap-1.5">
                        {details.full !== details.domain && (
                          <div className="text-[10px]">
                            <span className="text-slate-500 block mb-0.5 uppercase tracking-wider text-[9px] font-semibold">
                              Full URL
                            </span>
                            <a
                              href={
                                details.full.startsWith("http")
                                  ? details.full
                                  : `https://${details.full}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-400 hover:text-cyan-300 hover:underline break-all transition-colors flex items-start gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="flex-1">{details.full}</span>
                              <span className="text-xs">↗</span>
                            </a>
                          </div>
                        )}

                        {/* Example of adding more metrics if available in future */}
                        {/* <div className="grid grid-cols-2 gap-2 mt-2"> ... </div> */}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
