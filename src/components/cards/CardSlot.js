// src/components/cards/CardSlot.js
"use client";

import React from "react";

export default function CardSlot({ children, onRemove, onAdd, isEmpty, isControl = false, cardType }) {
  if (isEmpty) {
    return (
      <div data-card-slot="empty" className="analytics-card-slot relative group w-full h-full min-h-0 min-w-0 pointer-events-auto">
        <div className="absolute inset-0 rounded-xl border border-dashed border-cyan-400/20 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px]" />

        <button
          onClick={onAdd}
          className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
          aria-label="Add card"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-slate-900/80 border border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.3)] group-active:scale-95 transition-transform">
            <svg
              className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </div>
          <span className="text-xs font-semibold text-cyan-300/80 tracking-wide uppercase">
            Add Card
          </span>
        </button>
      </div>
    );
  }

  return (
    <div data-card-slot={cardType || "card"} className="analytics-card-slot relative group w-full h-full min-h-0 min-w-0 pointer-events-auto">
      {/* Content wrapper */}
      <div className="relative z-0 h-full min-h-0">{children}</div>

      {/* Remove button overlay - Top Right */}
      {!isControl && <button
        onClick={onRemove}
        className="absolute -top-1 -right-1 z-20 w-6 h-6 rounded-full bg-slate-900 border border-red-400/50 text-red-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-red-500/10 hover:border-red-400 hover:scale-110 shadow-[0_0_10px_rgba(248,113,113,0.3)] flex items-center justify-center transition-all duration-200 pointer-events-none group-hover:pointer-events-auto focus-visible:pointer-events-auto"
        aria-label="Remove card"
      >
        <svg
          className="w-3 h-3"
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
      </button>}
    </div>
  );
}
