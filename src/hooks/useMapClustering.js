"use client";

import { useMemo, useCallback } from "react";
import Supercluster from "supercluster";

export function useMapClustering(points, bounds, zoom) {
  // Build once per fetched point array; viewport movement only queries this index.
  const index = useMemo(() => {
    if (!points?.length) return null;
    const result = new Supercluster({ radius: 80, maxZoom: 16, minZoom: 0, minPoints: 2 });
    result.load(points.map((point) => ({
      type: "Feature", properties: point,
      geometry: { type: "Point", coordinates: [point.lng, point.lat] },
    })));
    return result;
  }, [points]);

  const clusters = useMemo(() => {
    if (!index || !bounds) return [];
    return index.getClusters([bounds.west, bounds.south, bounds.east, bounds.north], Math.floor(zoom));
  }, [index, bounds, zoom]);

  const expandCluster = useCallback((clusterId) => {
    if (!index) return null;
    return index.getClusterExpansionZoom(clusterId);
  }, [index]);
  return { clusters, expandCluster };
}
