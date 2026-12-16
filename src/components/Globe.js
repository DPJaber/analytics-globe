// src/components/Globe.js

"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import Map from "react-map-gl";

import GlobeSkeleton from "./GlobeSkeleton";
import AvatarMarker from "./map/AvatarMarker";
import ClusterMarker from "./map/ClusterMarker";

import { MAP_STYLES } from "./map/themes";
import { useAnalyticsQuery, useRefreshAnalytics } from "@/hooks/useAnalyticsQuery";
import AnalyticsCardColumns from "./cards/AnalyticsCardColumns";
import { useAvatarPreferences } from "@/hooks/useAvatarPreferences";
import { useMapClustering } from "@/hooks/useMapClustering";
import { useVisibleMarkers } from "@/hooks/useVisibleMarkers";

const DateRangeDialog = lazy(() => import("./dialogs/DateRangeDialog"));
const PropertySelectorDialog = lazy(() => import("./dialogs/PropertySelectorDialog"));
const GlobeThemeDialog = lazy(() => import("./dialogs/GlobeThemeDialog"));
const AvatarCustomizationDialog = lazy(() => import("./dialogs/AvatarCustomizationDialog"));
const AddCardDialog = lazy(() => import("./dialogs/AddCardDialog"));

import { useCardLayout } from "@/hooks/useCardLayout";

const BOUNDS_UPDATE_DELAY = 300;

const FOG_SETTINGS = {
  color: "rgb(25, 25, 35)",
  "high-color": "rgb(30, 30, 50)",
  "horizon-blend": 0.05,
  "space-color": "rgba(0, 0, 0, 0)",
  "star-intensity": 0,
};

const MarkerLayer = memo(
  ({ clusters, avatarPreferences, onClusterClick }) => {
    return clusters?.map((cluster) => {
      const [longitude, latitude] = cluster.geometry.coordinates;
      const { cluster: isCluster, point_count } = cluster.properties;

      const key = isCluster
        ? `cluster-${cluster.properties.cluster_id}`
        : `marker-${cluster.properties.id}`;

      if (isCluster) {
        return (
          <ClusterMarker
            key={key}
            cluster={{
              coordinates: [longitude, latitude],
              point_count,
              cluster_id: cluster.properties.cluster_id,
              geometry: cluster.geometry,
              properties: cluster.properties,
            }}
            onClick={onClusterClick}
          />
        );
      }

      return (
        <AvatarMarker
          key={key}
          point={cluster.properties}
          preferences={avatarPreferences}
        />
      );
    });
  },
);

MarkerLayer.displayName = "MarkerLayer";

function GlobeComponent({ availableProperties = [] }) {
  const searchParams = useSearchParams();
  const mapRef = useRef();
  const boundsUpdateTimeoutRef = useRef();

  const [mapZoom, setMapZoom] = useState(2);

  const [mapLoadedAndFogApplied, setMapLoadedAndFogApplied] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [bounds, setBounds] = useState(null);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const autoRotateRef = useRef(null);
  const isInteractingRef = useRef(false);
  const lastInteractionTimeRef = useRef(0);

  const [isDateDialogOpen, setIsDateDialogOpen] = useState(false);
  const [isPropertyDialogOpen, setIsPropertyDialogOpen] = useState(false);
  const [isThemeDialogOpen, setIsThemeDialogOpen] = useState(false);
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);

  // Card management state
  const [addCardState, setAddCardState] = useState({
    isOpen: false,
    position: null,
    index: null,
  });
  const {
    layout,
    addCard,
    removeCard,
    isLoaded: isLayoutLoaded,
  } = useCardLayout();

  // URL is the single source of truth, including Back/Forward navigation.
  const selectedDateRange = searchParams.get("range") || "7d";
  const propertyParam = searchParams.get("property");
  const selectedPropertyId = propertyParam ? Number(propertyParam) : availableProperties[0]?.id;
  const [selectedThemeId, setSelectedThemeId] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("mapStyleId") || "streets-v12";
    }
    return "streets-v12";
  });

  const { preferences: avatarPreferences, updatePreferences } =
    useAvatarPreferences();

  const { data, error, isLoading, isValidating, retry } = useAnalyticsQuery(selectedPropertyId, selectedDateRange);
  const activeCardTypes = useMemo(() => [...layout.left, ...layout.right].filter(Boolean), [layout]);
  const { refresh, isRefreshing } = useRefreshAnalytics(selectedPropertyId, selectedDateRange, activeCardTypes);
  const { data: organicData, error: organicError } = useAnalyticsQuery(selectedPropertyId, selectedDateRange, "organicSearch");

  const points = useMemo(() => data?.points || [], [data?.points]);

  const mapPoints = useMemo(() => points.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng)), [points]);

  const { clusters, expandCluster } = useMapClustering(
    mapPoints,
    bounds,
    mapZoom,
  );

  const visibleClusters = useVisibleMarkers(clusters, bounds, mapZoom);

  const selectedTheme = useMemo(
    () => MAP_STYLES.find((t) => t.id === selectedThemeId) || MAP_STYLES[0],
    [selectedThemeId],
  );

  const handleAddCard = (cardId) => {
    if (addCardState.position && addCardState.index !== null) {
      addCard(addCardState.position, addCardState.index, cardId);
      setAddCardState({ isOpen: false, position: null, index: null });
    }
  };

  const openAddCardDialog = useCallback((position, index) => {
    setAddCardState({ isOpen: true, position, index });
  }, []);

  // ... existing functions (getLoadingStage, etc.) ...

  const getLoadingStage = useCallback(() => {
    if (!error && selectedPropertyId && (isLoading || isValidating) && !data) {
      return {
        stage: "data",
        show: true,
        progress: 25,
      };
    }
    if (data && !mapLoadedAndFogApplied && !mapError) {
      return {
        stage: "map",
        show: true,
        progress: 50,
      };
    }
    // Don't block the globe for avatar loading — they stream in visibly
    return { show: false };
  }, [
    error,
    selectedPropertyId,
    isLoading,
    isValidating,
    data,
    mapLoadedAndFogApplied,
    mapError,
  ]);

  // ... rest of existing callbacks (updateBounds, onMove, etc.) ...

  const loadingState = getLoadingStage();

  const updateBounds = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      const mapBounds = map.getBounds();
      setMapZoom(map.getZoom());
      setBounds({
        west: mapBounds.getWest(),
        south: mapBounds.getSouth(),
        east: mapBounds.getEast(),
        north: mapBounds.getNorth(),
      });
    }
  }, []);

  const onMove = useCallback(
    () => {
      if (boundsUpdateTimeoutRef.current) return;
      boundsUpdateTimeoutRef.current = setTimeout(() => {
        boundsUpdateTimeoutRef.current = null;
        updateBounds();
      }, BOUNDS_UPDATE_DELAY);
    },
    [updateBounds],
  );

  const handleClusterClick = useCallback(
    (cluster) => {
      const expansionZoom = expandCluster(cluster.properties.cluster_id);
      if (expansionZoom) {
        mapRef.current?.easeTo({
          center: cluster.geometry.coordinates,
          zoom: expansionZoom,
          duration: 500,
        });
      }
    },
    [expandCluster],
  );

  const handleDateRangeChange = useCallback(
    (newRange) => {
      const url = new URL(window.location.href);
      if (selectedPropertyId) url.searchParams.set("property", String(selectedPropertyId));
      url.searchParams.set("range", newRange);
      window.history.pushState({}, "", url);
    },
    [selectedPropertyId],
  );

  const handlePropertyChange = useCallback(
    (newPropertyId) => {
      const url = new URL(window.location.href);
      url.searchParams.set("property", String(newPropertyId));
      window.history.pushState({}, "", url);
    },
    [],
  );


  const handleThemeChange = useCallback((themeId) => {
    setSelectedThemeId(themeId);
    localStorage.setItem("mapStyleId", themeId);
    setIsThemeDialogOpen(false);
  }, []);

  const handleAvatarApply = useCallback(
    (newPreferences) => {
      updatePreferences(newPreferences);
    },
    [updatePreferences],
  );

  const mapInitialViewState = useMemo(() => ({ longitude: 0, latitude: 20, zoom: 2, pitch: 0, bearing: 0 }), []);

  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.setFog(FOG_SETTINGS);
      map.triggerRepaint();
      updateBounds();
      setMapLoadedAndFogApplied(true);
      setMapError(false);
    }
  }, [updateBounds]);


  useEffect(() => {
    return () => {
      if (boundsUpdateTimeoutRef.current) {
        clearTimeout(boundsUpdateTimeoutRef.current);
      }
      if (autoRotateRef.current) {
        cancelAnimationFrame(autoRotateRef.current);
      }
    };
  }, []);

  // Auto-rotation effect
  useEffect(() => {
    if (!isAutoRotating || !mapLoadedAndFogApplied) {
      if (autoRotateRef.current) {
        cancelAnimationFrame(autoRotateRef.current);
        autoRotateRef.current = null;
      }
      return;
    }

    const map = mapRef.current?.getMap();
    if (!map) return;

    let lastTime = performance.now();
    const rotationSpeed = 3; // degrees per second

    const rotateGlobe = (currentTime) => {
      // Pause rotation if user is interacting or has recently interacted (e.g. wheel scroll)
      if (
        document.hidden || isInteractingRef.current ||
        currentTime - lastInteractionTimeRef.current < 1000
      ) {
        lastTime = currentTime;
        autoRotateRef.current = requestAnimationFrame(rotateGlobe);
        return;
      }

      if (currentTime - lastTime < 32) {
        autoRotateRef.current = requestAnimationFrame(rotateGlobe);
        return;
      }
      const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      const currentCenter = map.getCenter();
      map.setCenter({
        lng: currentCenter.lng + rotationSpeed * deltaTime,
        lat: currentCenter.lat,
      });

      autoRotateRef.current = requestAnimationFrame(rotateGlobe);
    };

    autoRotateRef.current = requestAnimationFrame(rotateGlobe);

    return () => {
      if (autoRotateRef.current) {
        cancelAnimationFrame(autoRotateRef.current);
      }
    };
  }, [isAutoRotating, mapLoadedAndFogApplied]);

  const handleToggleRotation = useCallback(() => {
    setIsAutoRotating((prev) => !prev);
  }, []);

  const handleRefreshData = useCallback(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    const applyFog = () => {
      map.setFog(FOG_SETTINGS);
      setMapLoadedAndFogApplied(true);
    };
    if (map.isStyleLoaded()) {
      applyFog();
    }

    map.on("styledata", applyFog);

    return () => {
      map.off("styledata", applyFog);
    };
  }, [selectedTheme]);

  const controlProps = useMemo(() => ({
    availableProperties, selectedPropertyId,
    onOpenPropertyDialog: () => setIsPropertyDialogOpen(true),
    totalVisitors: data?.totalVisitors ?? null,
    organicSearchSessions: organicData?.organicSearchSessions ?? null,
    organicSearchError: organicError?.message,
    totalSessions: data?.totalSessions ?? null,
    totalPageViews: data?.totalPageViews ?? null,
    updatedAt: data?.updatedAt, timeZone: data?.timeZone,
    mode: selectedDateRange === "realtime" ? "realtime" : "historical",
    selectedDateRange,
    onOpenDateDialog: () => setIsDateDialogOpen(true),
    onOpenAvatarDialog: () => setIsAvatarDialogOpen(true),
    onOpenThemeDialog: () => setIsThemeDialogOpen(true),
    avatarPreferences, selectedTheme, isAutoRotating,
    onToggleRotation: handleToggleRotation,
    onRefreshData: handleRefreshData,
    isRefreshing: isValidating || isRefreshing,
  }), [availableProperties, selectedPropertyId, data, organicData, organicError,
    selectedDateRange, avatarPreferences, selectedTheme, isAutoRotating,
    handleToggleRotation, handleRefreshData, isValidating, isRefreshing]);

  // We only render card columns when layout is loaded
  if (!isLayoutLoaded) return null;

  return (
    <div className="relative h-full w-full">
      {loadingState.show && <div role="status" className="pointer-events-none absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-cyan-500/30 bg-slate-950/90 px-5 py-3 text-sm text-cyan-200">{loadingState.stage === "map" ? "Loading globe…" : "Loading analytics…"}</div>}
      {(error || availableProperties.length === 0) && <div role="alert" className="absolute bottom-16 left-1/2 z-30 w-[min(90vw,32rem)] -translate-x-1/2 rounded-xl border border-amber-500/40 bg-slate-950/95 p-4 text-sm text-amber-200">
        {error ? error.message : "No analytics sites are configured. Add a property and its service account credentials."}
        {data && <p className="mt-2">Showing the last successful result for this site and range.</p>}
        {selectedPropertyId && <button className="mt-3 rounded border border-cyan-400/50 px-3 py-1 text-cyan-200" onClick={() => retry().catch(() => {})} disabled={isValidating}>Retry analytics</button>}
      </div>}
      {mapError && <p role="alert" className="absolute top-2 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-slate-950/90 p-3 text-xs text-amber-200">The map could not load. Analytics reports remain available.</p>}


      <div
        className="h-full w-full"
        onWheelCapture={() => {
          lastInteractionTimeRef.current = performance.now();
        }}
      >
        <Map
          ref={mapRef}
          initialViewState={mapInitialViewState}
          onMove={onMove}
          onLoad={handleMapLoad}
          onError={() => setMapError(true)}
          mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
          style={{
            width: "100%",
            height: "100%",
            visibility: mapLoadedAndFogApplied ? "visible" : "hidden",
          }}
          mapStyle={selectedTheme.url}
          projection="globe"
          interactiveLayerIds={[]}
          fog={FOG_SETTINGS}
          renderWorldCopies={false}
          optimizeForTerrain={false}
          styleDiffing={false}
          crossSourceCollisions={false}
          fadeDuration={0}
          attributionControl={false}
          onMouseDown={() => {
            isInteractingRef.current = true;
          }}
          onMouseUp={() => {
            isInteractingRef.current = false;
          }}
          onDragStart={() => {
            isInteractingRef.current = true;
          }}
          onDragEnd={() => {
            isInteractingRef.current = false;
          }}
          onTouchStart={() => {
            isInteractingRef.current = true;
          }}
          onTouchEnd={() => {
            isInteractingRef.current = false;
          }}
          onZoomStart={() => {
            isInteractingRef.current = true;
          }}
          onZoomEnd={() => {
            isInteractingRef.current = false;
          }}
          onRotateStart={() => {
            isInteractingRef.current = true;
          }}
          onRotateEnd={() => {
            isInteractingRef.current = false;
          }}
          onPitchStart={() => {
            isInteractingRef.current = true;
          }}
        >
          <MarkerLayer
            clusters={visibleClusters}
            avatarPreferences={avatarPreferences}
            onClusterClick={handleClusterClick}
          />
        </Map>
      </div>

      <AnalyticsCardColumns layout={layout} removeCard={removeCard} onAdd={openAddCardDialog}
        data={data} error={error} availableProperties={availableProperties} controlProps={controlProps}
        propertyId={selectedPropertyId} dateRange={selectedDateRange} />

      <Suspense fallback={<div role="status" className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 text-cyan-200">Loading settings…</div>}>
      {isDateDialogOpen && <DateRangeDialog
        isOpen={isDateDialogOpen}
        onClose={() => setIsDateDialogOpen(false)}
        selectedRange={selectedDateRange}
        onSelectRange={handleDateRangeChange}
      />}
      {isPropertyDialogOpen && <PropertySelectorDialog
        isOpen={isPropertyDialogOpen}
        onClose={() => setIsPropertyDialogOpen(false)}
        properties={availableProperties}
        selectedId={selectedPropertyId}
        onSelect={handlePropertyChange}
      />}
      {isThemeDialogOpen && <GlobeThemeDialog
        isOpen={isThemeDialogOpen}
        onClose={() => setIsThemeDialogOpen(false)}
        themes={MAP_STYLES}
        selectedThemeId={selectedThemeId}
        onSelectTheme={handleThemeChange}
      />}
      {isAvatarDialogOpen && <AvatarCustomizationDialog
        isOpen={isAvatarDialogOpen}
        onClose={() => setIsAvatarDialogOpen(false)}
        preferences={avatarPreferences}
        onApply={handleAvatarApply}
      />}

      {addCardState.isOpen && <AddCardDialog
        isOpen={addCardState.isOpen}
        onClose={() => setAddCardState({ ...addCardState, isOpen: false })}
        onSelectCard={handleAddCard}
        usedCardTypes={[...layout.left, ...layout.right].filter(Boolean)}
      />}
      </Suspense>
    </div>
  );
}

const MemoizedGlobeComponent = memo(GlobeComponent);

function GlobeWithSuspense(props) {
  return (
    <Suspense fallback={<GlobeSkeleton stage="data" />}>
      <MemoizedGlobeComponent {...props} />
    </Suspense>
  );
}

export default GlobeWithSuspense;
