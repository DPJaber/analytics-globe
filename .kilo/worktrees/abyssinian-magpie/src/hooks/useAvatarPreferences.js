// src/hooks/useAvatarPreferences.js
"use client";

import { useCallback, useState } from "react";

const DEFAULT_PREFERENCES = {
  avatarStyle: "random",
  colorPalette: 3,
  avatarSize: "medium",
  showGlow: true,
  showParticles: true,
  animationSpeed: "slow",
};

const STORAGE_KEY = "avatarPreferences";

export function useAvatarPreferences() {
  const [preferences, setPreferences] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_PREFERENCES;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved
        ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) }
        : DEFAULT_PREFERENCES;
    } catch (error) {
      console.error("Failed to load avatar preferences:", error);
      return DEFAULT_PREFERENCES;
    }
  });

  const updatePreferences = useCallback((newPreferences) => {
    setPreferences(newPreferences);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newPreferences));
      } catch (error) {
        console.error("Failed to save avatar preferences:", error);
      }
    }
  }, []);

  const resetPreferences = useCallback(() => {
    updatePreferences(DEFAULT_PREFERENCES);
  }, [updatePreferences]);

  return {
    preferences,
    updatePreferences,
    resetPreferences,
    defaultPreferences: DEFAULT_PREFERENCES,
  };
}