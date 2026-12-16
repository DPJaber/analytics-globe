// src/components/dialogs/GlobeThemeDialog.js
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";

// ============================================================================
// Constants
// ============================================================================

const THEME_DIALOG = {
  ANIMATION_DELAY: 200,
  FOCUS_DELAY: 100,
  MAX_HEIGHT: "65vh",
};

const DEFAULT_THEME_PREVIEW = {
  background: "#1f2937",
  land: "#374151",
  water: "#1e40af",
  text: "#f9fafb",
};

const LAND_PATHS = [
  "M 5 15 Q 10 10, 20 12 Q 25 15, 22 20 Q 18 25, 12 22 Q 5 20, 5 15 Z",
  "M 30 25 Q 40 20, 50 25 Q 55 30, 52 38 Q 45 45, 35 42 Q 28 38, 30 25 Z",
  "M 55 50 Q 65 48, 72 52 Q 75 58, 70 65 Q 63 70, 58 66 Q 52 60, 55 50 Z",
];

const KEYBOARD_KEYS = {
  ENTER: "Enter",
  SPACE: " ",
  ESCAPE: "Escape",
};

// ============================================================================
// Image Preloading Utilities
// ============================================================================

/**
 * Preload images as soon as dialog opens for instant display
 */
function preloadImages(themes) {
  themes.forEach((theme) => {
    if (theme?.preview?.isImage && theme.preview.imageUrl) {
      const img = new Image();
      img.decoding = "async"; // Non-blocking decode
      img.fetchPriority = "high"; // Prioritize these images
      img.src = theme.preview.imageUrl;
    }
  });
}

/**
 * Hook to preload images when dialog opens
 */
function useImagePreload(isOpen, themes) {
  const hasPreloaded = useRef(false);

  useEffect(() => {
    if (isOpen && !hasPreloaded.current && themes.length > 0) {
      hasPreloaded.current = true;
      preloadImages(themes);
    }
  }, [isOpen, themes]);
}

// ============================================================================
// Custom Hooks
// ============================================================================

function useDialogFocus(isOpen, mounted) {
  const dialogRef = useRef(null);
  const previouslyFocusedElement = useRef(null);

  useEffect(() => {
    if (!isOpen || !mounted) return;

    previouslyFocusedElement.current = document.activeElement;

    const focusDialog = () => {
      const firstButton = dialogRef.current?.querySelector(
        'button[aria-pressed="true"], button[type="button"]'
      );
      firstButton?.focus();
    };

    const timeoutId = setTimeout(focusDialog, THEME_DIALOG.FOCUS_DELAY);

    return () => {
      clearTimeout(timeoutId);
      previouslyFocusedElement.current?.focus();
    };
  }, [isOpen, mounted]);

  return dialogRef;
}

function useBodyScrollLock(isOpen) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);
}

function useEscapeKey(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === KEYBOARD_KEYS.ESCAPE) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);
}

// ============================================================================
// Utility Functions
// ============================================================================

function getPreviewClasses(isSelected) {
  const base =
    "w-20 h-20 rounded-lg border-2 transition-all duration-300 overflow-hidden relative";
  const selected =
    "border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)] ring-2 ring-cyan-400/30";
  const unselected =
    "border-slate-700/50 group-hover:border-cyan-400/50 group-hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]";

  return `${base} ${isSelected ? selected : unselected}`;
}

function getCardClasses(isSelected) {
  const base =
    "relative p-3.5 rounded-xl text-left transition-all duration-300 flex items-start gap-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400";
  const selected =
    "bg-slate-900/50 border border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)]";
  const unselected =
    "bg-slate-900/30 border border-slate-700/50 hover:border-cyan-400/60 hover:bg-slate-800/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]";

  return `${base} ${isSelected ? selected : unselected}`;
}

// ============================================================================
// UI Components
// ============================================================================

const CloseButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="relative w-9 h-9 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/50 hover:bg-slate-800/70 flex items-center justify-center transition-all duration-200 group"
    aria-label="Close dialog"
    type="button"
  >
    {/* Corner accents */}
    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

    <svg
      className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors relative z-10"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  </button>
);

const HeaderIcon = () => (
  <div className="relative flex-shrink-0">
    <div className="absolute inset-0 bg-cyan-400/30 blur-xl rounded-full" />
    <div
      className="relative w-11 h-11 rounded-xl border-2 border-cyan-400/60 bg-slate-900/50 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)]"
      aria-hidden="true"
    >
      <span className="text-2xl filter drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
        🗺️
      </span>
    </div>
  </div>
);

const HeaderText = ({ count, text }) => (
  <div>
    <h2
      id="theme-dialog-title"
      className="text-xl font-bold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]"
    >
      Map Themes
    </h2>
    <p className="text-xs text-cyan-400/70 mt-0.5 font-medium">
      Choose from {count} available {text}
    </p>
  </div>
);

const DialogHeader = ({ onClose, themeCount }) => {
  const themeText = themeCount === 1 ? "style" : "styles";

  return (
    <header className="relative px-6 py-5 border-b border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10">
      {/* Top corner accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-2xl" />
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400/40 rounded-tr-2xl" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <HeaderIcon />
          <HeaderText count={themeCount} text={themeText} />
        </div>
        <CloseButton onClick={onClose} />
      </div>
    </header>
  );
};

const CheckIcon = () => (
  <div className="flex-shrink-0 animate-scale-in">
    <div className="relative w-9 h-9 rounded-lg border border-cyan-400/60 bg-cyan-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400 rounded-tl-lg" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400 rounded-br-lg" />

      <svg
        className="w-5 h-5 text-cyan-400 relative z-10 drop-shadow-[0_0_4px_rgba(34,211,238,0.8)]"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  </div>
);

const ImagePreview = ({ imageUrl, themeName, background, className }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const handleImageError = useCallback(
    (e) => {
      e.target.style.display = "none";
      e.target.parentElement.style.backgroundColor = background;
    },
    [background]
  );

  return (
    <div className={className}>
      {/* Corner accents for preview */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors z-10" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors z-10" />

      {/* Show background color while loading */}
      {!imageLoaded && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{ backgroundColor: background }}
        />
      )}

      <img
        src={imageUrl}
        alt={`${themeName || "Theme"} preview`}
        className="w-full h-full object-cover"
        onLoad={handleImageLoad}
        onError={handleImageError}
        decoding="async"
        fetchpriority="high"
      />
    </div>
  );
};

const MapPreview = ({ preview, className }) => {
  const colors = {
    water: preview.water || DEFAULT_THEME_PREVIEW.water,
    land: preview.land || DEFAULT_THEME_PREVIEW.land,
    text: preview.text || DEFAULT_THEME_PREVIEW.text,
  };

  return (
    <div
      className={`${className} relative`}
      style={{ backgroundColor: colors.water }}
      aria-hidden="true"
    >
      {/* Corner accents for preview */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors z-10" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors z-10" />

      <svg
        viewBox="0 0 80 80"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {LAND_PATHS.map((path, index) => (
          <path key={index} d={path} fill={colors.land} opacity="0.95" />
        ))}

        <ellipse
          cx="15"
          cy="60"
          rx="6"
          ry="8"
          fill={colors.land}
          opacity="0.9"
        />

        <text
          x="40"
          y="75"
          fontSize="8"
          fill={colors.text}
          textAnchor="middle"
          opacity="0.7"
          fontWeight="600"
        >
          MAP
        </text>
      </svg>
    </div>
  );
};

const ThemePreview = ({ theme, isSelected }) => {
  const preview = theme?.preview || {};
  const isImage = preview.isImage === true;
  const previewClasses = getPreviewClasses(isSelected);

  if (isImage && preview.imageUrl) {
    return (
      <ImagePreview
        imageUrl={preview.imageUrl}
        themeName={theme?.name}
        background={preview.background || DEFAULT_THEME_PREVIEW.background}
        className={previewClasses}
      />
    );
  }

  return <MapPreview preview={preview} className={previewClasses} />;
};

const ThemeInfo = ({ theme, isSelected }) => (
  <div className="flex-1 min-w-0">
    <h3
      className={`text-base font-semibold truncate mb-1 transition-all duration-200 ${
        isSelected
          ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
          : "text-slate-100 group-hover:text-cyan-300"
      }`}
    >
      {theme.name}
    </h3>
    <p
      className={`text-xs line-clamp-2 leading-relaxed transition-colors ${
        isSelected
          ? "text-cyan-400/80"
          : "text-slate-400 group-hover:text-slate-300"
      }`}
    >
      {theme.description}
    </p>
  </div>
);

const ThemeCard = ({ theme, isSelected, onSelect }) => {
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === KEYBOARD_KEYS.ENTER || e.key === KEYBOARD_KEYS.SPACE) {
        e.preventDefault();
        onSelect(theme.id);
      }
    },
    [theme.id, onSelect]
  );

  const handleClick = useCallback(() => {
    onSelect(theme.id);
  }, [theme.id, onSelect]);

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={getCardClasses(isSelected)}
      aria-pressed={isSelected}
      aria-label={`${theme.name} - ${theme.description}`}
      tabIndex={0}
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

      <ThemePreview theme={theme} isSelected={isSelected} />
      <ThemeInfo theme={theme} isSelected={isSelected} />
      {isSelected && <CheckIcon />}
    </button>
  );
};

const EmptyState = () => (
  <div className="p-12 text-center">
    <div className="relative inline-block mb-4">
      <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full" />
      <div
        className="relative w-16 h-16 rounded-xl border-2 border-cyan-400/40 bg-slate-900/50 flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
          🗺️
        </span>
      </div>
    </div>
    <h3 className="text-cyan-300 font-semibold mb-2">No themes available</h3>
    <p className="text-sm text-cyan-400/60">There are no themes to display</p>
  </div>
);

const DialogOverlay = ({ onClick, children }) => (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
    role="dialog"
    aria-modal="true"
    aria-labelledby="theme-dialog-title"
  >
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-md"
      onClick={onClick}
      aria-hidden="true"
    />
    {children}
  </div>
);

const DialogContainer = ({ children, forwardedRef }) => (
  <div
    ref={forwardedRef}
    className="relative w-full max-w-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-2xl shadow-[0_0_60px_rgba(34,211,238,0.3)] border-2 border-cyan-400/30 animate-scale-in overflow-hidden"
    role="document"
  >
    {/* Corner accents for main dialog */}
    <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400/60 rounded-tl-2xl pointer-events-none" />
    <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-400/60 rounded-tr-2xl pointer-events-none" />
    <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-cyan-400/60 rounded-bl-2xl pointer-events-none" />
    <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400/60 rounded-br-2xl pointer-events-none" />

    {/* Glow effect */}
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 pointer-events-none" />

    {children}
  </div>
);

const DialogContent = ({ themes, selectedThemeId, onSelectTheme }) => {
  if (themes.length === 0) {
    return <EmptyState />;
  }

  return (
    <div
      className="max-h-[65vh] overflow-y-auto custom-scrollbar"
      style={{ maxHeight: THEME_DIALOG.MAX_HEIGHT }}
    >
      <div
        className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
        role="radiogroup"
        aria-label="Map theme selection"
      >
        {themes.map((theme) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            isSelected={theme.id === selectedThemeId}
            onSelect={onSelectTheme}
          />
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// DNS Prefetch Component (add to your layout or _app)
// ============================================================================

export function MapboxDNSPrefetch() {
  return (
    <>
      <link rel="dns-prefetch" href="https://api.mapbox.com" />
      <link
        rel="preconnect"
        href="https://api.mapbox.com"
        crossOrigin="anonymous"
      />
    </>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function GlobeThemeDialog({
  isOpen,
  onClose,
  themes = [],
  selectedThemeId,
  onSelectTheme,
}) {
  const [mounted, setMounted] = useState(false);

  // Preload images immediately when dialog opens
  useImagePreload(isOpen, themes);

  // Custom hooks for side effects
  const dialogRef = useDialogFocus(isOpen, mounted);
  useBodyScrollLock(isOpen);
  useEscapeKey(isOpen, onClose);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSelectTheme = useCallback(
    (themeId) => {
      onSelectTheme(themeId);
      setTimeout(onClose, THEME_DIALOG.ANIMATION_DELAY);
    },
    [onSelectTheme, onClose]
  );

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  if (!mounted || !isOpen) return null;

  return createPortal(
    <DialogOverlay onClick={handleBackdropClick}>
      <DialogContainer forwardedRef={dialogRef}>
        <DialogHeader onClose={onClose} themeCount={themes.length} />
        <DialogContent
          themes={themes}
          selectedThemeId={selectedThemeId}
          onSelectTheme={handleSelectTheme}
        />
      </DialogContainer>
    </DialogOverlay>,
    document.body
  );
}
