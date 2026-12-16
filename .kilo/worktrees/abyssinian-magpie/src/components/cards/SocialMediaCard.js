"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function SocialMediaCard({ referrers = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  // Filter for social media domains
  const socialDomains = [
    "facebook",
    "instagram",
    "twitter",
    "t.co",
    "linkedin",
    "pinterest",
    "tiktok",
    "reddit",
    "youtube",
    "snapchat",
    "whatsapp",
    "telegram",
  ];

  const socialReferrers = useMemo(() => {
    return referrers.filter((r) =>
      socialDomains.some((d) => r.referrer.toLowerCase().includes(d)),
    );
  }, [referrers]);

  const totalSocial = useMemo(
    () => socialReferrers.reduce((sum, r) => sum + r.count, 0),
    [socialReferrers],
  );

  const getSocialIcon = (referrer) => {
    const ref = referrer.toLowerCase();
    if (ref.includes("facebook")) return "📘";
    if (ref.includes("instagram")) return "📸";
    if (
      ref.includes("twitter") ||
      ref.includes("t.co") ||
      ref.includes("x.com")
    )
      return "🐦";
    if (ref.includes("linkedin")) return "💼";
    if (ref.includes("youtube")) return "▶️";
    if (ref.includes("reddit")) return "🤖";
    if (ref.includes("tiktok")) return "🎵";
    if (ref.includes("pinterest")) return "📌";
    return "🗣️";
  };

  // if (socialReferrers.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.55s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-blue-500/60 bg-slate-900/50">
              <span className="text-sm">👍</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-400">
            Social Media
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-blue-500/50 bg-blue-600/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-blue-400">
            {totalSocial.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
          {socialReferrers.length === 0 ? (
            <EmptyState message="No social media data" icon="👍" />
          ) : (
            socialReferrers.map((referrer, index) => {
              const percentage =
                totalSocial > 0
                  ? ((referrer.count / totalSocial) * 100).toFixed(1)
                  : 0;
              const isExpanded = expandedIndex === index;

              return (
                <div
                  key={index}
                  className="group cursor-pointer"
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                >
                  <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-blue-500/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40">
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-blue-500/40 rounded-tl-lg group-hover:border-blue-500/80 transition-colors" />
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-blue-500/40 rounded-br-lg group-hover:border-blue-500/80 transition-colors" />

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-base flex-shrink-0">
                          {getSocialIcon(referrer.referrer)}
                        </span>
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                            {referrer.referrer}
                          </span>
                          <div className="w-full h-1 mt-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] sm:text-xs font-bold text-blue-400">
                          {referrer.count.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
