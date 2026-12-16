// src/components/map/AvatarMarker.js
"use client";

import { createAvatar } from "@dicebear/core";
import { memo, useEffect, useMemo } from "react";
import { Marker } from "react-map-gl";
import {
  AVATAR_STYLES,
  DEFAULT_PALETTE,
  PALETTES,
  SIZE_CONFIG,
} from "./constants";
import { createSeededRandom, pickRandom } from "./utils";

const avatarCache = new Map();
const MAX_CACHE_SIZE = 1000;

const generateAvatarDataUrl = (svg) => {
  // Use base64 data URIs instead of blob URLs to avoid memory leaks
  if (typeof window === "undefined") {
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  }
  const encoded = window.btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${encoded}`;
};

const AvatarMarker = memo(
  ({ point, preferences }) => {
    const { avatarData, palette, seed } = useMemo(() => {
      const seed =
        `${point.city || "unknown"}-${point.country || "XX"}-` +
        `${point.lat}-${point.lng}`;
      const cacheKey =
        `${seed}-${preferences.avatarStyle}-` +
        `${preferences.avatarSize}-${preferences.colorPalette}`;

      if (avatarCache.has(cacheKey)) {
        return avatarCache.get(cacheKey);
      }

      const random = createSeededRandom(seed);

      const selectedStyle =
        preferences.avatarStyle === "random"
          ? pickRandom(random, AVATAR_STYLES)
          : AVATAR_STYLES.find((s) => s.name === preferences.avatarStyle) ??
            AVATAR_STYLES[0];

      let selectedPalette;
      if (preferences.colorPalette === "transparent") {
        selectedPalette = {
          ...DEFAULT_PALETTE,
          base: "transparent",
          body: "rgba(226, 232, 240, 0.15)", 
        };
      } else if (preferences.colorPalette === "random") {
        selectedPalette = pickRandom(random, PALETTES);
      } else {
        selectedPalette = PALETTES[preferences.colorPalette] ?? PALETTES[0];
      }

      const sizeConfig =
        SIZE_CONFIG[preferences.avatarSize] ?? SIZE_CONFIG.medium;
      const baseSize = 32;
      const calculatedSize = Math.round(baseSize * sizeConfig.multiplier);

      let svg;
      try {
        svg = createAvatar(selectedStyle.style, {
          seed,
          size: calculatedSize,
          backgroundColor: ["transparent"],
        }).toString();
      } catch (error) {
        console.error("Error creating avatar:", error);
        return { avatarData: null, palette: null, seed };
      }

      const avatarData = {
        size: calculatedSize,
        dataUrl: generateAvatarDataUrl(svg),
      };

      if (avatarCache.size >= MAX_CACHE_SIZE) {
        const firstKey = avatarCache.keys().next().value;
        avatarCache.delete(firstKey);
      }

      const result = { avatarData, palette: selectedPalette, seed };
      avatarCache.set(cacheKey, result);
      return result;
    }, [
      point.city,
      point.country,
      point.lat,
      point.lng,
      preferences.avatarStyle,
      preferences.avatarSize,
      preferences.colorPalette,
    ]);

    useEffect(() => {
      return () => {};
    }, []);

    if (!avatarData || !palette) return null;

    const ringSize = Math.round(avatarData.size * 1.3);
    const innerSize = Math.round(avatarData.size * 1.1);
    const isTransparent = palette.base === "transparent";

    const animationDuration =
      preferences.animationSpeed === "slow"
        ? "20s"
        : preferences.animationSpeed === "fast"
        ? "10s"
        : "6.8s";

    return (
      <Marker longitude={point.lng} latitude={point.lat} anchor="bottom">
        <div className="relative pointer-events-none">
          {preferences.showGlow && !isTransparent && (
            <div
              className="absolute inset-0 rounded-full"
              style={{
                width: ringSize * 1.22,
                height: ringSize * 1.22,
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(circle, ${palette.glow}33 0%, transparent 65%)`,
                animation: `ring-halo ${animationDuration} ease-in-out infinite`,
                filter: `drop-shadow(0 0 12px ${palette.glow}55)`,
              }}
            />
          )}

          {/* Ring with avatar inside */}
          <div
            className="avatar-ring relative flex items-center justify-center"
            style={{
              width: ringSize,
              height: ringSize,
              background: isTransparent
                ? "transparent"
                : `radial-gradient(circle at 30% 20%, ${palette.body}55 0%, ${palette.base} 55%, ${palette.base} 100%)`,
              boxShadow: isTransparent
                ? `0 4px 12px -4px ${palette.glow}40`
                : `0 12px 25px -12px ${palette.glow}60`,
              animation: `${animationDuration} ease-in-out infinite`,
            }}
          >
            {/* Border shimmer - adjust for transparent mode */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                border: `2px solid ${palette.accent}${
                  isTransparent ? "60" : "40"
                }`,
                boxShadow: isTransparent
                  ? `inset 0 0 0 1px ${palette.glow}40`
                  : `inset 0 0 0 1px ${palette.glow}1f`,
                background: isTransparent
                  ? "transparent"
                  : `conic-gradient(from 220deg, ${palette.accent}60 0deg, transparent 120deg, ${palette.glow}80 240deg, transparent 360deg)`,
                mask: isTransparent
                  ? "none"
                  : "linear-gradient(#000, #000) content-box, linear-gradient(#000, #000)",
                maskComposite: isTransparent ? "unset" : "exclude",
                padding: isTransparent ? "0" : "2px",
              }}
            />

            <div
              role="img"
              aria-label={`Visitor avatar ${point.city ?? ""} ${
                point.country ?? ""
              }`}
              className="relative rounded-full overflow-hidden border border-white/10"
              style={{
                width: innerSize,
                height: innerSize,
                backgroundImage: `url(${avatarData.dataUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                boxShadow:
                  preferences.showGlow && !isTransparent
                    ? `0 0 0 1px ${palette.head}30, 0 8px 18px -6px ${palette.glow}80`
                    : "0 0 0 1px rgba(255,255,255,0.08)",
              }}
            />
          </div>

          {preferences.showParticles && (
            <>
              <div
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: 6,
                  height: 6,
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  backgroundColor: palette.accent,
                  boxShadow: `0 0 8px ${palette.accent}`,
                  animation: `particle-orbit-1 ${animationDuration} linear infinite`,
                }}
              />
              <div
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: 4,
                  height: 4,
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  backgroundColor: palette.glow,
                  boxShadow: `0 0 6px ${palette.glow}`,
                  animation: `particle-orbit-2 ${animationDuration} linear infinite`,
                }}
              />
            </>
          )}
        </div>
      </Marker>
    );
  },
  (prevProps, nextProps) =>
    prevProps.point.lat === nextProps.point.lat &&
    prevProps.point.lng === nextProps.point.lng &&
    prevProps.preferences.avatarStyle === nextProps.preferences.avatarStyle &&
    prevProps.preferences.avatarSize === nextProps.preferences.avatarSize &&
    prevProps.preferences.colorPalette === nextProps.preferences.colorPalette &&
    prevProps.preferences.showGlow === nextProps.preferences.showGlow &&
    prevProps.preferences.showParticles ===
      nextProps.preferences.showParticles &&
    prevProps.preferences.animationSpeed ===
      nextProps.preferences.animationSpeed
);

AvatarMarker.displayName = "AvatarMarker";

export default AvatarMarker;
