// src/components/cards/TopPagesCard.js
"use client";
import EmptyState from "./EmptyState";

export default function TopPagesCard({ pages = [] }) {
  // if (!pages || pages.length === 0) return null;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.7s" }}
    >
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800/50 border border-cyan-500/30 flex items-center justify-center">
          <span className="text-base">📄</span>
        </div>
        <h3 className="text-xs font-bold text-cyan-100 uppercase tracking-wider">
          Top Content
        </h3>
      </div>

      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
        {pages.length === 0 ? (
          <EmptyState message="No page data" icon="📄" />
        ) : (
          pages.slice(0, 5).map((page, idx) => (
            <div
              key={idx}
              className="group relative p-2 rounded-lg bg-slate-800/20 border border-slate-700/50 hover:bg-slate-800/50 hover:border-cyan-500/30 transition-all duration-200"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div
                    className="text-[11px] font-medium text-slate-200 truncate group-hover:text-cyan-200 transition-colors"
                    title={page.title}
                  >
                    {page.title === "(not set)" ? page.path : page.title}
                  </div>
                  <div className="text-[9px] text-slate-500 truncate font-mono mt-0.5">
                    {page.path}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[10px] font-bold text-cyan-400 bg-cyan-950/30 px-1.5 py-0.5 rounded border border-cyan-500/20">
                    {page.views.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
