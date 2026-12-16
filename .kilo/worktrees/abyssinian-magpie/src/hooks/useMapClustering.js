// src/hooks/useMapClustering.js - Optimized for large datasets
"use client";

import { useMemo, useRef, useCallback } from "react";
import Supercluster from "supercluster";

export function useMapClustering(points, bounds, zoom) {
  const indexRef = useRef(null);
  const pointsRef = useRef(null);
  const clustersCache = useRef(new Map());

  // Use a stable identity based on the actual point set reference
  // This avoids rebuilding on every progressive batch since we now
  // set the full array via slice in useProgressiveAvatarLoad
  const index = useMemo(() => {
    if (!points || points.length === 0) {
      indexRef.current = null;
      pointsRef.current = null;
      return null;
    }

    // Skip rebuild if the exact same array reference
    if (pointsRef.current === points && indexRef.current) {
      return indexRef.current;
    }

    const supercluster = new Supercluster({
      radius: 80, // Larger radius to cluster more aggressively at low zoom
      maxZoom: 16,
      minZoom: 0,
      minPoints: 2,
    });

    const features = points.map((point) => ({
      type: "Feature",
      properties: { ...point },
      geometry: {
        type: "Point",
        coordinates: [point.lng, point.lat],
      },
    }));

    supercluster.load(features);
    indexRef.current = supercluster;
    pointsRef.current = points;
    clustersCache.current.clear();

    return supercluster;
  }, [points]);

  const clusters = useMemo(() => {
    if (!index || !bounds) return [];

    const roundedZoom = Math.floor(zoom);
    const cacheKey = `${bounds.west.toFixed(1)}-${bounds.south.toFixed(
      1
    )}-${bounds.east.toFixed(1)}-${bounds.north.toFixed(1)}-${roundedZoom}`;

    if (clustersCache.current.has(cacheKey)) {
      return clustersCache.current.get(cacheKey);
    }

    try {
      const result = index.getClusters(
        [bounds.west, bounds.south, bounds.east, bounds.north],
        roundedZoom
      );

      // LRU cache management — keep only last 30 entries
      if (clustersCache.current.size > 30) {
        const firstKey = clustersCache.current.keys().next().value;
        clustersCache.current.delete(firstKey);
      }

      clustersCache.current.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Clustering error:", error);
      return [];
    }
  }, [index, bounds, zoom]);

  const expandCluster = useCallback(
    (clusterId) => {
      if (!index) return null;
      try {
        return index.getClusterExpansionZoom(clusterId);
      } catch (error) {
        console.error("Expand cluster error:", error);
        return null;
      }
    },
    [index]
  );

  return { clusters, expandCluster };
}
