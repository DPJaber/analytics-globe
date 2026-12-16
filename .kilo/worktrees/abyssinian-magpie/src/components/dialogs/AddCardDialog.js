// src/components/dialogs/AddCardDialog.js
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CARD_TYPES } from "@/lib/cardTypes";

export default function AddCardDialog({
  isOpen,
  onClose,
  onSelectCard,
  usedCardTypes = [],
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  const availableCards = Object.values(CARD_TYPES).filter(
    (card) => !usedCardTypes.includes(card.id),
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-2xl shadow-[0_0_60px_rgba(34,211,238,0.3)] border-2 border-cyan-400/30 animate-scale-in overflow-hidden">
        {/* Header */}
        <header className="relative px-6 py-5 border-b border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl border border-cyan-400/40 bg-slate-900/50 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                <span className="text-xl">📊</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]">
                  Add Analytic Card
                </h2>
                <p className="text-xs text-cyan-400/70 mt-0.5">
                  Choose a metric to add to your dashboard
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/50 hover:bg-slate-800/70 flex items-center justify-center transition-all duration-200 text-slate-400 hover:text-cyan-400"
            >
              <svg
                className="w-5 h-5"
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

        {/* Card Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="flex flex-col gap-3">
            {availableCards.map((card) => (
              <button
                key={card.id}
                onClick={() => {
                  onSelectCard(card.id);
                  onClose();
                }}
                className="group relative flex flex-row items-center w-full p-4 rounded-xl bg-slate-900/40 border border-slate-700/50 hover:bg-slate-800/60 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] hover:scale-[1.01] transition-all duration-300 text-left"
              >
                <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-cyan-400/30 rounded-tl group-hover:border-cyan-400/80 transition-colors" />
                <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-cyan-400/30 rounded-br group-hover:border-cyan-400/80 transition-colors" />

                <span className="text-3xl mr-5 filter drop-shadow-[0_0_5px_rgba(255,255,255,0.3)] shrink-0">
                  {card.icon}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-200 group-hover:text-cyan-300 transition-colors text-lg mb-0.5">
                    {card.name}
                  </div>
                  <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors truncate pr-2">
                    {card.description}
                  </p>
                </div>

                <div className="ml-4 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                  <span className="text-xs font-semibold text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-400/30 whitespace-nowrap">
                    Add +
                  </span>
                </div>
              </button>
            ))}

            {availableCards.length === 0 && (
              <div className="py-12 text-center text-slate-500">
                <p>All available cards are already on your dashboard!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
