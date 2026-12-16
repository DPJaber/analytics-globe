// src/components/dialogs/AvatarCustomizationDialog.js
"use client";

import { memo, useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { createAvatar } from "@dicebear/core";
import {
  AVATAR_STYLES,
  SIZE_CONFIG,
  PALETTES,
  SPEED_CONFIG,
} from "../map/constants";

const AvatarPreview = memo(({ style, seed = "preview" }) => {
  const avatarSvg = useMemo(() => {
    if (!style.style) return null;
    try {
      const avatar = createAvatar(style.style, {
        seed,
        size: 48,
        backgroundColor: ["transparent"],
      });
      return avatar.toString();
    } catch (error) {
      console.error(`Error creating avatar preview for ${style.name}:`, error);
      return null;
    }
  }, [style, seed]);

  if (!avatarSvg) {
    return <div className="text-2xl mb-1.5">{style.icon}</div>;
  }

  return (
    <div
      className="w-12 h-12 mb-1.5 mx-auto"
      dangerouslySetInnerHTML={{ __html: avatarSvg }}
    />
  );
});
AvatarPreview.displayName = "AvatarPreview";

// Corner Decorations Component for Consistency
const CornerDecorations = memo(({ isSelected = false, isHoverable = true }) => (
  <>
    <div
      className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 rounded-tl-lg transition-colors ${
        isSelected
          ? "border-cyan-400"
          : isHoverable
          ? "border-cyan-400/30 group-hover:border-cyan-400/60"
          : "border-cyan-400/40"
      }`}
    />
    <div
      className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 rounded-br-lg transition-colors ${
        isSelected
          ? "border-cyan-400"
          : isHoverable
          ? "border-cyan-400/30 group-hover:border-cyan-400/60"
          : "border-cyan-400/40"
      }`}
    />
  </>
));
CornerDecorations.displayName = "CornerDecorations";

// Standardized Button Base Component
const ButtonBase = memo(
  ({ isSelected, onClick, ariaLabel, children, type = "button" }) => (
    <button
      onClick={onClick}
      className={`relative p-3 rounded-lg border transition-all duration-300 overflow-hidden group ${
        isSelected
          ? "border-cyan-400/50 bg-slate-900/50 shadow-[0_0_20px_rgba(34,211,238,0.25)]"
          : "border-slate-700/50 bg-slate-900/30 hover:border-cyan-400/40 hover:bg-slate-800/40 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]"
      }`}
      aria-label={ariaLabel}
      type={type}
    >
      <CornerDecorations isSelected={isSelected} isHoverable={true} />
      
      {/* Hover gradient overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </button>
  )
);
ButtonBase.displayName = "ButtonBase";

const StyleButton = memo(
  ({ style, isSelected, onClick, showPreview = true, previewSeed }) => (
    <ButtonBase
      isSelected={isSelected}
      onClick={onClick}
      ariaLabel={`Select ${style.label} avatar style`}
    >
      {showPreview && style.style && previewSeed ? (
        <AvatarPreview style={style} seed={previewSeed} />
      ) : (
        <div
          className={`text-2xl mb-1.5 transition-all ${
            isSelected
              ? "filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
              : ""
          }`}
        >
          {style.icon}
        </div>
      )}
      <div
        className={`text-xs font-medium transition-colors ${
          isSelected
            ? "text-cyan-300 drop-shadow-[0_0_6px_rgba(34,211,238,0.5)]"
            : "text-slate-200"
        }`}
      >
        {style.label}
      </div>
      {style.description && (
        <div
          className={`text-[10px] mt-0.5 line-clamp-2 transition-colors ${
            isSelected ? "text-cyan-400/80" : "text-slate-400"
          }`}
        >
          {style.description}
        </div>
      )}
    </ButtonBase>
  )
);
StyleButton.displayName = "StyleButton";

const PaletteButton = memo(
  ({ palette, index, isSelected, onClick, isSpecial, specialContent }) => (
    <ButtonBase
      isSelected={isSelected}
      onClick={onClick}
      ariaLabel={isSpecial ? palette : `Select ${palette.name} palette`}
    >
      {specialContent || (
        <>
          <div className="flex gap-0.5 mb-1.5 justify-center">
            <div
              className="w-3.5 h-5 rounded-l transition-transform group-hover:scale-110"
              style={{ backgroundColor: palette.body }}
            />
            <div
              className="w-3.5 h-5 transition-transform group-hover:scale-110"
              style={{ backgroundColor: palette.head }}
            />
            <div
              className="w-3.5 h-5 transition-transform group-hover:scale-110"
              style={{ backgroundColor: palette.accent }}
            />
            <div
              className="w-3.5 h-5 rounded-r transition-transform group-hover:scale-110"
              style={{ backgroundColor: palette.glow }}
            />
          </div>
          <div
            className={`text-xs font-medium transition-colors ${
              isSelected ? "text-cyan-300" : "text-slate-200"
            }`}
          >
            {palette.name}
          </div>
        </>
      )}
    </ButtonBase>
  )
);
PaletteButton.displayName = "PaletteButton";

// Restructured CompactToggle to match button styling
const CompactToggle = memo(({ icon, title, checked, onChange }) => (
  <label className="relative flex items-center gap-3 p-3 rounded-lg bg-slate-900/30 border border-slate-700/50 hover:border-cyan-400/40 hover:bg-slate-800/40 transition-all duration-300 cursor-pointer group overflow-hidden">
    <CornerDecorations isSelected={false} isHoverable={true} />
    
    {/* Hover gradient overlay - matching button style */}
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

    <span className="text-2xl group-hover:scale-110 transition-transform relative z-10">
      {icon}
    </span>
    <span className="text-sm font-medium text-slate-200 flex-1 relative z-10">
      {title}
    </span>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-slate-900 cursor-pointer relative z-10"
    />
  </label>
));
CompactToggle.displayName = "CompactToggle";

const SizeButton = memo(({ sizeKey, config, isSelected, onClick }) => (
  <ButtonBase
    isSelected={isSelected}
    onClick={onClick}
    ariaLabel={`Select ${config.label} size`}
  >
    <div
      className={`text-2xl mb-1.5 transition-all ${
        isSelected ? "filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" : ""
      }`}
    >
      {config.icon}
    </div>
    <div
      className={`text-xs font-medium transition-colors ${
        isSelected ? "text-cyan-300" : "text-slate-200"
      }`}
    >
      {config.label}
    </div>
  </ButtonBase>
));
SizeButton.displayName = "SizeButton";

const SpeedButton = memo(({ speedKey, config, isSelected, onClick }) => (
  <ButtonBase
    isSelected={isSelected}
    onClick={onClick}
    ariaLabel={`Select ${config.label} animation speed`}
  >
    <div
      className={`text-2xl mb-1.5 transition-all ${
        isSelected ? "filter drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" : ""
      }`}
    >
      {config.icon}
    </div>
    <div
      className={`text-xs font-medium transition-colors ${
        isSelected ? "text-cyan-300" : "text-slate-200"
      }`}
    >
      {config.label}
    </div>
  </ButtonBase>
));
SpeedButton.displayName = "SpeedButton";

const SectionHeader = memo(({ gradient, title, subtitle }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className={`w-1 h-5 ${gradient} rounded-full`} />
    <h3 className="text-sm font-semibold text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
      {title}
    </h3>
    {subtitle && (
      <span className="text-xs text-slate-500 ml-auto">{subtitle}</span>
    )}
  </div>
));
SectionHeader.displayName = "SectionHeader";

// Standardized Action Button Component
const ActionButton = memo(
  ({ onClick, variant = "secondary", icon, children, className = "" }) => {
    const baseClasses =
      "relative px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 overflow-hidden group";
    
    const variantClasses = {
      primary:
        "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg hover:shadow-cyan-500/50 border-2 border-cyan-400/30",
      secondary:
        "border-2 border-slate-600/80 bg-slate-900/30 text-slate-300 hover:bg-slate-800/50 hover:text-white hover:border-slate-500",
    };

    return (
      <button
        onClick={onClick}
        className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        type="button"
      >
        <CornerDecorations 
          isSelected={false} 
          isHoverable={true}
        />
        
        {/* Hover gradient overlay */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />
        
        <span className="relative z-10 flex items-center justify-center gap-2">
          {icon && <span>{icon}</span>}
          {children}
        </span>
      </button>
    );
  }
);
ActionButton.displayName = "ActionButton";

const AvatarCustomizationDialog = memo(
  ({ isOpen, onClose, preferences, onApply }) => {
    const [mounted, setMounted] = useState(false);
    const [stylePreviews, setStylePreviews] = useState({});

    useEffect(() => {
      setMounted(true);
    }, []);

    useEffect(() => {
      if (isOpen) {
        document.body.style.overflow = "hidden";
        const newPreviews = {};
        AVATAR_STYLES.forEach((style) => {
          newPreviews[style.name] = `${Math.random()
            .toString(36)
            .substring(2, 15)}-${Date.now()}`;
        });
        setStylePreviews(newPreviews);
      } else {
        document.body.style.overflow = "unset";
      }
      return () => {
        document.body.style.overflow = "unset";
      };
    }, [isOpen]);

    const updatePreference = useCallback(
      (key, value) => {
        const newPreferences = { ...preferences, [key]: value };
        onApply(newPreferences);
      },
      [preferences, onApply]
    );

    const handleReset = useCallback(() => {
      const defaultPreferences = {
        avatarStyle: "random",
        colorPalette: 3,
        avatarSize: "medium",
        showGlow: true,
        showParticles: true,
        animationSpeed: "slow",
      };
      onApply(defaultPreferences);
    }, [onApply]);

    if (!mounted || !isOpen) return null;

    const totalOptions = AVATAR_STYLES.length + 1;
    const totalPalettes = PALETTES.length + 2;

    return createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-dialog-title"
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
          onClick={onClose}
          aria-hidden="true"
        />

        <div className="relative w-full max-w-5xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-2xl shadow-[0_0_60px_rgba(34,211,238,0.3)] border-2 border-cyan-400/30 animate-scale-in overflow-hidden">
          {/* Main dialog corner decorations */}
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400/60 rounded-tl-2xl pointer-events-none" />
          <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-400/60 rounded-tr-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-cyan-400/60 rounded-bl-2xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400/60 rounded-br-2xl pointer-events-none" />

          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 pointer-events-none" />

          {/* Header */}
          <header className="relative px-6 py-5 border-b border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-2xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400/40 rounded-tr-2xl" />

            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-cyan-400/30 blur-xl rounded-full" />
                  <div className="relative w-11 h-11 rounded-xl border-2 border-cyan-400/60 bg-slate-900/50 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                    <span className="text-xl drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
                      🎨
                    </span>
                  </div>
                </div>

                <div>
                  <h2
                    id="avatar-dialog-title"
                    className="text-xl font-bold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                  >
                    Avatar Customization
                  </h2>
                  <p className="text-xs text-cyan-400/70 mt-0.5 font-medium">
                    Changes apply instantly
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="relative w-9 h-9 rounded-lg border-2 border-slate-700/50 hover:border-cyan-400/60 bg-slate-900/50 hover:bg-slate-800/70 flex items-center justify-center transition-all duration-300 group overflow-hidden"
                aria-label="Close dialog"
                type="button"
              >
                <CornerDecorations isSelected={false} isHoverable={true} />
                
                {/* Hover gradient overlay */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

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
          <div className="max-h-[calc(90vh-220px)] overflow-y-auto custom-scrollbar">
            <div className="p-6 space-y-6">
              {/* Avatar Style Section */}
              <section>
                <SectionHeader
                  gradient="bg-gradient-to-b from-cyan-400 to-blue-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                  title="Avatar Style"
                  subtitle="New random examples each time you open"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
                  <StyleButton
                    style={{ name: "random", icon: "🎲", label: "Random" }}
                    isSelected={preferences.avatarStyle === "random"}
                    onClick={() => updatePreference("avatarStyle", "random")}
                    showPreview={false}
                  />
                  {AVATAR_STYLES.map((style) => (
                    <StyleButton
                      key={style.name}
                      style={style}
                      isSelected={preferences.avatarStyle === style.name}
                      onClick={() =>
                        updatePreference("avatarStyle", style.name)
                      }
                      showPreview={true}
                      previewSeed={stylePreviews[style.name]}
                    />
                  ))}
                </div>
              </section>

              <div className="border-t border-cyan-400/20 shadow-[0_1px_10px_rgba(34,211,238,0.1)]" />

              {/* Two Column Layout: Color Palette (Left) and Visual Effects (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Color Palette */}
                <section>
                  <SectionHeader
                    gradient="bg-gradient-to-b from-purple-400 to-pink-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                    title="Color Palette"
                  />
                  <div className="grid grid-cols-4 gap-2.5">
                    {/* Random Palette Button */}
                    <PaletteButton
                      palette="Random color palette"
                      isSelected={preferences.colorPalette === "random"}
                      onClick={() => updatePreference("colorPalette", "random")}
                      isSpecial={true}
                      specialContent={
                        <>
                          <div className="flex gap-0.5 mb-1.5 justify-center">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 group-hover:scale-110 transition-transform" />
                          </div>
                          <div
                            className={`text-xs font-medium transition-colors ${
                              preferences.colorPalette === "random"
                                ? "text-cyan-300"
                                : "text-slate-200"
                            }`}
                          >
                            Random
                          </div>
                        </>
                      }
                    />

                    {/* Transparent Button */}
                    <PaletteButton
                      palette="Transparent background"
                      isSelected={preferences.colorPalette === "transparent"}
                      onClick={() =>
                        updatePreference("colorPalette", "transparent")
                      }
                      isSpecial={true}
                      specialContent={
                        <>
                          <div className="flex gap-0.5 mb-1.5 justify-center">
                            <div className="w-5 h-5 rounded-full border-2 border-slate-500 group-hover:scale-110 transition-transform flex items-center justify-center relative overflow-hidden">
                              <div
                                className="absolute inset-0 opacity-30"
                                style={{
                                  backgroundImage: `
                                  linear-gradient(45deg, #64748b 25%, transparent 25%),
                                  linear-gradient(-45deg, #64748b 25%, transparent 25%),
                                  linear-gradient(45deg, transparent 75%, #64748b 75%),
                                  linear-gradient(-45deg, transparent 75%, #64748b 75%)
                                `,
                                  backgroundSize: "4px 4px",
                                  backgroundPosition:
                                    "0 0, 0 2px, 2px -2px, -2px 0px",
                                }}
                              />
                            </div>
                          </div>
                          <div
                            className={`text-xs font-medium transition-colors ${
                              preferences.colorPalette === "transparent"
                                ? "text-cyan-300"
                                : "text-slate-200"
                            }`}
                          >
                            Transparent
                          </div>
                        </>
                      }
                    />

                    {/* Regular Palettes */}
                    {PALETTES.map((palette, index) => (
                      <PaletteButton
                        key={index}
                        palette={palette}
                        index={index}
                        isSelected={preferences.colorPalette === index}
                        onClick={() => updatePreference("colorPalette", index)}
                      />
                    ))}
                  </div>
                </section>

                {/* Right Column: Visual Effects */}
                <section>
                  <SectionHeader
                    gradient="bg-gradient-to-b from-yellow-400 to-orange-500 shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                    title="Visual Effects"
                  />
                  <div className="space-y-7">
                    <CompactToggle
                      icon="✨"
                      title="Glow"
                      checked={preferences.showGlow}
                      onChange={(e) =>
                        updatePreference("showGlow", e.target.checked)
                      }
                    />
                    <CompactToggle
                      icon="💫"
                      title="Particles"
                      checked={preferences.showParticles}
                      onChange={(e) =>
                        updatePreference("showParticles", e.target.checked)
                      }
                    />
                  </div>
                </section>
              </div>

              <div className="border-t border-cyan-400/20 shadow-[0_1px_10px_rgba(34,211,238,0.1)]" />

              {/* Two Column Layout: Avatar Size (Left) and Animation Speed (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Avatar Size */}
                <section>
                  <SectionHeader
                    gradient="bg-gradient-to-b from-green-400 to-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                    title="Avatar Size"
                  />
                  <div className="grid grid-cols-5 gap-2">
                    {Object.entries(SIZE_CONFIG).map(([key, config]) => (
                      <SizeButton
                        key={key}
                        sizeKey={key}
                        config={config}
                        isSelected={preferences.avatarSize === key}
                        onClick={() => updatePreference("avatarSize", key)}
                      />
                    ))}
                  </div>
                </section>

                {/* Right Column: Animation Speed */}
                <section>
                  <SectionHeader
                    gradient="bg-gradient-to-b from-blue-400 to-indigo-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                    title="Animation Speed"
                  />
                  <div className="grid grid-cols-3 gap-2.5">
                    {Object.entries(SPEED_CONFIG).map(([key, config]) => (
                      <SpeedButton
                        key={key}
                        speedKey={key}
                        config={config}
                        isSelected={preferences.animationSpeed === key}
                        onClick={() => updatePreference("animationSpeed", key)}
                      />
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="px-6 py-4 border-t border-cyan-400/20 bg-slate-900/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  {totalOptions} styles • {totalPalettes} palettes
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-green-400">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Live Preview Active</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <ActionButton
                onClick={handleReset}
                variant="secondary"
                icon="🔄"
              >
                Reset to Default
              </ActionButton>
              
              <ActionButton
                onClick={onClose}
                variant="primary"
                icon="✨"
                className="sm:ml-auto"
              >
                Close
              </ActionButton>
            </div>
          </footer>
        </div>
      </div>,
      document.body
    );
  }
);

AvatarCustomizationDialog.displayName = "AvatarCustomizationDialog";

export default AvatarCustomizationDialog;