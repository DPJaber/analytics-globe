"use client";

import { useMemo } from "react";

// Supercluster handles viewport bounds, including crossing the date line.
export function useVisibleMarkers(clusters, _bounds, zoom) {
  return useMemo(() => {
    const limit = zoom < 5 ? 200 : 500;
    if (!clusters || clusters.length <= limit) return clusters || [];
    return [...clusters].sort((a, b) =>
      (b.properties.point_count || b.properties.value || 0) -
      (a.properties.point_count || a.properties.value || 0)
    ).slice(0, limit);
  }, [clusters, zoom]);
}
