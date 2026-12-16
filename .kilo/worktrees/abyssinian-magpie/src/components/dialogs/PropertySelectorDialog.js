// src/components/dialogs/PropertySelectorDialog.js

"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function PropertySelectorDialog({
  isOpen,
  onClose,
  properties,
  selectedId,
  onSelect,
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

  const handleSelect = (propertyId) => {
    onSelect(propertyId);
    onClose(); // Close immediately for faster response
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div className="relative w-full max-w-md bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-2xl shadow-[0_0_60px_rgba(34,211,238,0.3)] border-2 border-cyan-400/30 animate-scale-in overflow-hidden">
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
                  <span className="text-xl drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
                    🌐
                  </span>
                </div>
              </div>

              {/* Text */}
              <div>
                <h2
                  id="property-dialog-title"
                  className="text-xl font-bold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                >
                  Select Website
                </h2>
                <p className="text-xs text-cyan-400/70 mt-0.5 font-medium">
                  Choose which property to display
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

        {/* Property List */}
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="p-4 space-y-2">
            {properties.map((property) => (
              <button
                key={property.id}
                onClick={() => handleSelect(property.id)}
                className={`relative w-full p-4 rounded-xl text-left transition-all duration-300 flex items-center gap-4 group overflow-hidden ${
                  property.id === selectedId
                    ? "bg-slate-900/50 border-2 border-cyan-400/50 shadow-[0_0_25px_rgba(34,211,238,0.3)]"
                    : "bg-slate-900/30 border-2 border-slate-700/50 hover:border-cyan-400/40 hover:bg-slate-800/40 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                }`}
              >
                {/* Corner accents */}
                <div
                  className={`absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-xl transition-colors ${
                    property.id === selectedId
                      ? "border-cyan-400/70"
                      : "border-cyan-400/30 group-hover:border-cyan-400/60"
                  }`}
                />
                <div
                  className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-xl transition-colors ${
                    property.id === selectedId
                      ? "border-cyan-400/70"
                      : "border-cyan-400/30 group-hover:border-cyan-400/60"
                  }`}
                />

                {/* Hover gradient */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

                {/* Status Indicator */}
                <div className="flex-shrink-0 relative z-10">
                  <div className="relative">
                    {/* Only show glow on selection, not the dot itself when icon is present */}
                    {property.id === selectedId && (
                      <div className="absolute inset-0 bg-cyan-400/30 blur-md rounded-full animate-pulse" />
                    )}

                    {/* Website Icon */}
                    {property.link ? (
                      <div
                        className={`relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-slate-800 transition-all ${
                          property.id === selectedId
                            ? "ring-2 ring-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                            : "border border-slate-700 group-hover:border-cyan-400/30"
                        }`}
                      >
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${property.link}&sz=64`}
                          alt={property.name}
                          className="w-5 h-5 object-contain"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "block";
                          }}
                        />
                        {/* Fallback Icon */}
                        <div
                          className="hidden w-5 h-5 text-slate-400"
                          style={{ display: "none" }}
                        >
                          🌐
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`relative w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                          property.id === selectedId
                            ? "bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                            : "bg-slate-700 group-hover:bg-slate-600 border border-slate-600 group-hover:border-cyan-400/40"
                        }`}
                      >
                        <span className="text-sm">🌐</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Property Info */}
                <div className="flex-1 min-w-0 relative z-10 ml-1">
                  <div
                    className={`text-base font-semibold truncate transition-colors ${
                      property.id === selectedId
                        ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                        : "text-slate-100 group-hover:text-cyan-400/90"
                    }`}
                  >
                    {property.name}
                  </div>
                </div>

                {/* Checkmark */}
                {property.id === selectedId && (
                  <div className="flex-shrink-0 relative z-10">
                    <div className="relative">
                      <div className="absolute inset-0 bg-cyan-400/30 blur-lg rounded-full" />
                      <div className="relative w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                        <svg
                          className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="relative px-6 py-4 border-t border-cyan-400/20 bg-slate-900/50">
          <div className="flex items-center gap-2 text-xs">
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
            <span className="text-cyan-400/80 font-medium">
              {properties.length}{" "}
              {properties.length === 1 ? "website" : "websites"} available
            </span>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
