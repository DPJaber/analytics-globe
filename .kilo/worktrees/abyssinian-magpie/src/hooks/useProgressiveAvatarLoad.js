// src/hooks/useProgressiveAvatarLoad.js
"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// Larger batches since clustering handles visual density
const BATCH_SIZE = 500;
const BATCH_DELAY_MS = 16; // one frame between batches for UI painting

export function useProgressiveAvatarLoad(points, enabled = true) {
  const [loadedCount, setLoadedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [visiblePoints, setVisiblePoints] = useState([]);
  const cancelledRef = useRef(false);
  const timeoutRef = useRef(null);

  const totalPoints = points?.length || 0;
  const progress =
    totalPoints > 0 ? Math.round((loadedCount / totalPoints) * 100) : 0;

  useEffect(() => {
    if (!enabled || !points || points.length === 0) {
      setIsLoading(false);
      setVisiblePoints(points || []);
      setLoadedCount(points?.length || 0);
      return;
    }

    cancelledRef.current = false;
    setIsLoading(true);
    setLoadedCount(0);

    // For small datasets, load everything at once
    if (points.length <= BATCH_SIZE) {
      setVisiblePoints(points);
      setLoadedCount(points.length);
      setIsLoading(false);
      return;
    }

    // For larger datasets, batch-load with yields for UI painting
    let currentIndex = 0;

    const loadNextBatch = () => {
      if (cancelledRef.current) return;

      const endIdx = Math.min(currentIndex + BATCH_SIZE, points.length);
      // Set the full slice up to endIdx to avoid repeated array concatenation
      const slice = points.slice(0, endIdx);
      setVisiblePoints(slice);
      setLoadedCount(endIdx);
      currentIndex = endIdx;

      if (currentIndex >= points.length) {
        setIsLoading(false);
        return;
      }

      // Yield to the main thread for one frame so the UI can paint
      timeoutRef.current = setTimeout(loadNextBatch, BATCH_DELAY_MS);
    };

    // Start after a microtask to avoid blocking initial render
    timeoutRef.current = setTimeout(loadNextBatch, 0);

    return () => {
      cancelledRef.current = true;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [points, enabled]);

  const skipToEnd = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    cancelledRef.current = true;
    setVisiblePoints(points || []);
    setLoadedCount(points?.length || 0);
    setIsLoading(false);
  }, [points]);

  return {
    visiblePoints,
    isLoading,
    progress,
    loadedCount,
    totalPoints,
    skipToEnd,
  };
}