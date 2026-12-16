// src/hooks/useVisibleMarkers.js
"use client";

import { useMemo } from "react";

// Cap the number of rendered markers to prevent DOM thrashing
const MAX_MARKERS_LOW_ZOOM = 200; // zoom < 5
const MAX_MARKERS_HIGH_ZOOM = 500; // zoom >= 5

export function useVisibleMarkers(clusters, bounds, zoom) {
  return useMemo(() => {
    if (!clusters || !bounds) return [];

    // Filter to only visible markers within bounds
    const buffer = 0.1;
    const visible = clusters.filter((cluster) => {
      const [lng, lat] = cluster.geometry.coordinates;
      return (
        lng >= bounds.west - buffer &&
        lng <= bounds.east + buffer &&
        lat >= bounds.south - buffer &&
        lat <= bounds.north + buffer
      );
    });

    // Cap the number of markers for performance
    const maxMarkers =
      zoom < 5 ? MAX_MARKERS_LOW_ZOOM : MAX_MARKERS_HIGH_ZOOM;

    if (visible.length <= maxMarkers) return visible;

    // Prioritize: clusters first (they represent more data), then by value
    const sorted = visible.sort((a, b) => {
      const aIsCluster = a.properties.cluster ? 1 : 0;
      const bIsCluster = b.properties.cluster ? 1 : 0;
      if (aIsCluster !== bIsCluster) return bIsCluster - aIsCluster;

      // Among non-clusters, prioritize by user count
      const aValue = a.properties.value || a.properties.point_count || 0;
      const bValue = b.properties.value || b.properties.point_count || 0;
      return bValue - aValue;
    });

    return sorted.slice(0, maxMarkers);
  }, [clusters, bounds, zoom]);
}
