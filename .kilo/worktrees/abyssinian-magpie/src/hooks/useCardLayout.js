// src/hooks/useCardLayout.js
import { useState, useEffect } from "react";
import { DEFAULT_LEFT_CARDS, DEFAULT_RIGHT_CARDS } from "@/lib/cardTypes";

const STORAGE_KEY = "analytics_globe_card_layout_v3";

export function useCardLayout() {
  const [layout, setLayout] = useState({
    left: DEFAULT_LEFT_CARDS,
    right: DEFAULT_RIGHT_CARDS,
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setLayout(JSON.parse(stored));
        }
      }
    } catch (e) {
      console.warn("Failed to load card layout:", e);
    }
    setIsLoaded(true);
  }, []);

  // Save to storage on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
      }
    } catch (e) {
      console.warn("Failed to save card layout:", e);
    }
  }, [layout, isLoaded]);

  const addCard = (position, index, cardType) => {
    setLayout((prev) => {
      const newLayout = { ...prev };
      const column = [...newLayout[position]];

      // If we are filling an existing empty slot (null), replace it.
      // Otherwise (adding to the end), insert it.
      if (index < column.length && column[index] === null) {
        column[index] = cardType;
      } else {
        column.splice(index, 0, cardType);
      }

      newLayout[position] = column;
      return newLayout;
    });
  };

  const removeCard = (position, index) => {
    setLayout((prev) => {
      const newLayout = { ...prev };
      const column = [...newLayout[position]];
      // Remove the card, but we want to potentially leave a "hole" or just shrink the list?
      // "A reserved space for the card will remain with a transparent background"
      // This implies we replace the card ID with null/undefined to mark it as empty
      column[index] = null;

      // Filter out trailing nulls if we want to cleanup, but the user requested:
      // "The card's location will remain, with a hidden structure."

      newLayout[position] = column;
      return newLayout;
    });
  };

  const replaceCard = (position, index, cardType) => {
    setLayout((prev) => {
      const newLayout = { ...prev };
      const column = [...newLayout[position]];
      column[index] = cardType;
      newLayout[position] = column;
      return newLayout;
    });
  };

  return {
    layout,
    addCard,
    removeCard,
    replaceCard,
    isLoaded,
  };
}
