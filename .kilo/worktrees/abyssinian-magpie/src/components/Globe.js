// src/components/Globe.js

"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
  useRef,
} from "react";
import Map from "react-map-gl";
import useSWR from "swr";

import DateRangeDialog from "./dialogs/DateRangeDialog";
import PropertySelectorDialog from "./dialogs/PropertySelectorDialog";
import GlobeThemeDialog from "./dialogs/GlobeThemeDialog";
import AvatarCustomizationDialog from "./dialogs/AvatarCustomizationDialog";
import GlobeSkeleton from "./GlobeSkeleton";
import AvatarMarker from "./map/AvatarMarker";
import ClusterMarker from "./map/ClusterMarker";

import { MAP_STYLES } from "./map/themes";
import { fetcher } from "./map/utils";
import { useAvatarPreferences } from "@/hooks/useAvatarPreferences";
import { useMapClustering } from "@/hooks/useMapClustering";
import { useProgressiveAvatarLoad } from "@/hooks/useProgressiveAvatarLoad";
import { useVisibleMarkers } from "@/hooks/useVisibleMarkers";

const LanguagesCard = lazy(() => import("./cards/LanguagesCard"));

const DeviceBrandsCard = lazy(() => import("./cards/DeviceBrandsCard"));
const PeakHoursCard = lazy(() => import("./cards/PeakHoursCard"));
const BusiestDaysCard = lazy(() => import("./cards/BusiestDaysCard"));

const TopPagesCard = lazy(() => import("./cards/TopPagesCard"));
const ScreenResolutionsCard = lazy(
  () => import("./cards/ScreenResolutionsCard"),
);
const EngagementCard = lazy(() => import("./cards/EngagementCard"));
const ContinentsCard = lazy(() => import("./cards/ContinentsCard"));

// --- ADVANCED CARDS ---
const TopEventsCard = lazy(() => import("./cards/TopEventsCard"));
const LandingPagesCard = lazy(() => import("./cards/LandingPagesCard"));
const ExitPagesCard = lazy(() => import("./cards/ExitPagesCard"));
const SiteSearchCard = lazy(() => import("./cards/SiteSearchCard"));
const SessionQualityCard = lazy(() => import("./cards/SessionQualityCard"));
const ScrollDepthCard = lazy(() => import("./cards/ScrollDepthCard"));
const CampaignPerformanceCard = lazy(
  () => import("./cards/CampaignPerformanceCard"),
);
const SocialMediaCard = lazy(() => import("./cards/SocialMediaCard"));
const ReferralPathsCard = lazy(() => import("./cards/ReferralPathsCard"));
const UserLoyaltyCard = lazy(() => import("./cards/UserLoyaltyCard"));
const InterestCategoriesCard = lazy(
  () => import("./cards/InterestCategoriesCard"),
);
const DemographicsCard = lazy(() => import("./cards/DemographicsCard"));
const ErrorLogCard = lazy(() => import("./cards/ErrorLogCard"));
const DeviceModelsCard = lazy(() => import("./cards/DeviceModelsCard"));
const OSVersionsCard = lazy(() => import("./cards/OSVersionsCard"));
const ConversionsCard = lazy(() => import("./cards/ConversionsCard"));
const TopProductsCard = lazy(() => import("./cards/TopProductsCard"));

// Original cards (lazy loaded)
const DeviceStatsCard = lazy(() => import("./cards/DeviceStatsCard"));
const BrowserStatsCard = lazy(() => import("./cards/BrowserStatsCard"));
const OSStatsCard = lazy(() => import("./cards/OSStatsCard"));
const ReferrersStatsCard = lazy(() => import("./cards/ReferrersStatsCard"));
const TopLocationsCard = lazy(() => import("./cards/TopLocationsCard"));

const UnifiedControlCard = lazy(() => import("./cards/UnifiedControlCard"));

import CardSlot from "./cards/CardSlot";
import AddCardDialog from "./dialogs/AddCardDialog";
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
        : `marker-${cluster.properties.lat}-${cluster.properties.lng}`;

      if (isCluster) {
        return (
          <ClusterMarker
            key={key}
            cluster={{
              coordinates: [longitude, latitude],
              point_count,
              cluster_id: cluster.properties.cluster_id,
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
  (prevProps, nextProps) => {
    // Quick length check
    if (prevProps.clusters?.length !== nextProps.clusters?.length) {
      return false;
    }

    // Check avatar preferences
    if (
      prevProps.avatarPreferences.avatarStyle !==
        nextProps.avatarPreferences.avatarStyle ||
      prevProps.avatarPreferences.avatarSize !==
        nextProps.avatarPreferences.avatarSize ||
      prevProps.avatarPreferences.colorPalette !==
        nextProps.avatarPreferences.colorPalette ||
      prevProps.avatarPreferences.showGlow !==
        nextProps.avatarPreferences.showGlow ||
      prevProps.avatarPreferences.showParticles !==
        nextProps.avatarPreferences.showParticles ||
      prevProps.avatarPreferences.animationSpeed !==
        nextProps.avatarPreferences.animationSpeed
    ) {
      return false;
    }

    // Lightweight identity check: compare first & last cluster IDs
    // instead of joining ALL IDs into a string (which is O(n))
    if (prevProps.clusters && nextProps.clusters && prevProps.clusters.length > 0) {
      const getId = (c) => c.properties.cluster_id || `${c.properties.lat}-${c.properties.lng}`;
      const prevFirst = getId(prevProps.clusters[0]);
      const nextFirst = getId(nextProps.clusters[0]);
      const prevLast = getId(prevProps.clusters[prevProps.clusters.length - 1]);
      const nextLast = getId(nextProps.clusters[nextProps.clusters.length - 1]);
      return prevFirst === nextFirst && prevLast === nextLast;
    }

    return true;
  },
);

MarkerLayer.displayName = "MarkerLayer";

function GlobeComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mapRef = useRef();
  const boundsUpdateTimeoutRef = useRef();
  const [isPending, startTransition] = useTransition();

  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 20,
    zoom: 2.0,
    pitch: 0,
    bearing: 0,
  });

  const [mapLoadedAndFogApplied, setMapLoadedAndFogApplied] = useState(false);
  const [bounds, setBounds] = useState(null);
  const [progressiveLoadEnabled, setProgressiveLoadEnabled] = useState(true);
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

  const [selectedDateRange, setSelectedDateRange] = useState(
    () => searchParams.get("range") || "7d",
  );
  // ... existing state initialization ...
  const [selectedPropertyId, setSelectedPropertyId] = useState(() => {
    const param = searchParams.get("property");
    return param ? parseInt(param, 10) : 1;
  });
  const [loadingPropertyId, setLoadingPropertyId] = useState(null);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [selectedThemeId, setSelectedThemeId] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("mapStyleId") || "streets-v12";
    }
    return "streets-v12";
  });

  const { preferences: avatarPreferences, updatePreferences } =
    useAvatarPreferences();

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    `/api/visitors?mode=historical&propertyId=${selectedPropertyId}&dateRange=${selectedDateRange}`,
    fetcher,
    {
      revalidateOnFocus: true,
      keepPreviousData: true,
      dedupingInterval: 5000,
      focusThrottleInterval: 30000,
      refreshInterval:
        selectedDateRange === "today" || selectedDateRange === "realtime"
          ? 60000
          : 0,
    },
  );

  const points = useMemo(() => data?.points || [], [data?.points]);

  const {
    visiblePoints,
    isLoading: isLoadingAvatars,
    progress: avatarProgress,
    loadedCount,
    totalPoints,
    skipToEnd,
  } = useProgressiveAvatarLoad(points, progressiveLoadEnabled);

  const { clusters, expandCluster } = useMapClustering(
    visiblePoints,
    bounds,
    viewState.zoom,
  );

  const visibleClusters = useVisibleMarkers(clusters, bounds, viewState.zoom);

  const selectedTheme = useMemo(
    () => MAP_STYLES.find((t) => t.id === selectedThemeId) || MAP_STYLES[0],
    [selectedThemeId],
  );

  // Card renderer helper
  const renderCard = (cardType) => {
    if (!cardType || !data) return null;

    switch (cardType) {
      case "unifiedControl":
        return (
          <UnifiedControlCard
            availableProperties={availableProperties}
            selectedPropertyId={selectedPropertyId}
            onOpenPropertyDialog={() => setIsPropertyDialogOpen(true)}
            totalVisitors={data?.totalVisitors || 0}
            searchAppearances={data?.searchAppearances || 0}
            selectedDateRange={selectedDateRange}
            onOpenDateDialog={() => setIsDateDialogOpen(true)}
            onOpenAvatarDialog={() => setIsAvatarDialogOpen(true)}
            onOpenThemeDialog={() => setIsThemeDialogOpen(true)}
            avatarPreferences={avatarPreferences}
            selectedTheme={selectedTheme}
            isAutoRotating={isAutoRotating}
            onToggleRotation={handleToggleRotation}
            onRefreshData={handleRefreshData}
            isRefreshing={isValidating}
          />
        );
      case "topLocations":
        return <TopLocationsCard points={points} />;
      case "devices":
        return <DeviceStatsCard devices={data.devices || []} />;
      case "browsers":
        return <BrowserStatsCard browsers={data.browsers || []} />;
      case "operatingSystems":
        return <OSStatsCard operatingSystems={data.operatingSystems || []} />;
      case "referrers":
        return <ReferrersStatsCard referrers={data.referrers || []} />;
      case "languages":
        return <LanguagesCard languages={data.languages || []} />;
      case "newVsReturning":
        return <UserLoyaltyCard newVsReturning={data.newVsReturning} />;
      case "deviceBrands":
        return <DeviceBrandsCard brands={data.deviceBrands || []} />;
      case "peakHours":
        return <PeakHoursCard hours={data.peakHours || []} />;
      case "busiestDays":
        return <BusiestDaysCard days={data.busiestDays || []} />;

      case "topPages":
        return <TopPagesCard pages={data.topPages || []} />;
      case "screenResolutions":
        return (
          <ScreenResolutionsCard resolutions={data.screenResolutions || []} />
        );
      case "engagement":
        return <EngagementCard metrics={data.engagementMetrics} />;
      case "continents":
        return <ContinentsCard continents={data.continents || []} />;
      // --- ADVANCED CARDS RENDERERS ---
      case "topEvents":
        return <TopEventsCard topEvents={data.topEvents || []} />;
      case "landingPages":
        return <LandingPagesCard landingPages={data.landingPages || []} />;
      case "exitPages":
        return <ExitPagesCard exitPages={data.exitPages || []} />;
      case "siteSearch":
        return <SiteSearchCard searchTerms={data.searchTerms || []} />;
      case "sessionQuality":
        return <SessionQualityCard metrics={data.engagementMetrics || {}} />;
      case "scrollDepth":
        return <ScrollDepthCard topEvents={data.topEvents || []} />;
      case "campaigns":
        return <CampaignPerformanceCard campaigns={data.campaigns || []} />;
      case "socialMedia":
        return <SocialMediaCard referrers={data.referrers || []} />;
      case "referralPaths":
        return <ReferralPathsCard referralPaths={data.referralPaths || []} />;
      case "userLoyalty":
        return <UserLoyaltyCard newVsReturning={data.newVsReturning || {}} />;
      case "interests":
        return <InterestCategoriesCard interests={data.interests || []} />;
      case "demographics":
        return (
          <DemographicsCard
            ageBrackets={data.userAgeBrackets || []}
            gender={data.userGender || []}
          />
        );
      case "errorLogs":
        return <ErrorLogCard errorLogs={data.errorLogs || []} />;
      case "deviceModels":
        return <DeviceModelsCard deviceModels={data.deviceModels || []} />;
      case "osVersions":
        return <OSVersionsCard osVersions={data.osVersions || []} />;
      case "conversions":
        return <ConversionsCard conversions={data.conversions || []} />;
      case "topProducts":
        return <TopProductsCard topProducts={data.topProducts || []} />;
      default:
        return null;
    }
  };

  const handleAddCard = (cardId) => {
    if (addCardState.position && addCardState.index !== null) {
      addCard(addCardState.position, addCardState.index, cardId);
      setAddCardState({ isOpen: false, position: null, index: null });
    }
  };

  const openAddCardDialog = (position, index) => {
    setAddCardState({ isOpen: true, position, index });
  };

  // ... existing functions (getLoadingStage, etc.) ...

  const getLoadingStage = useCallback(() => {
    // Show loading when switching sites - show immediately when loadingPropertyId is set
    if (loadingPropertyId) {
      return {
        stage: "switching",
        show: true,
        progress: isValidating ? 60 : 30,
      };
    }
    if ((isLoading || isValidating) && !data) {
      return {
        stage: "data",
        show: true,
        progress: 25,
      };
    }
    if (data && !mapLoadedAndFogApplied) {
      return {
        stage: "map",
        show: true,
        progress: 50,
      };
    }
    // Don't block the globe for avatar loading — they stream in visibly
    return { show: false };
  }, [
    loadingPropertyId,
    isLoading,
    isValidating,
    data,
    mapLoadedAndFogApplied,
  ]);

  // ... rest of existing callbacks (updateBounds, onMove, etc.) ...

  const loadingState = getLoadingStage();

  const updateBounds = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      const mapBounds = map.getBounds();
      setBounds({
        west: mapBounds.getWest(),
        south: mapBounds.getSouth(),
        east: mapBounds.getEast(),
        north: mapBounds.getNorth(),
      });
    }
  }, []);

  const onMove = useCallback(
    (evt) => {
      setViewState(evt.viewState);

      if (boundsUpdateTimeoutRef.current) {
        clearTimeout(boundsUpdateTimeoutRef.current);
      }
      boundsUpdateTimeoutRef.current = setTimeout(() => {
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
      startTransition(() => {
        setSelectedDateRange(newRange);
        const url = new URL(window.location.href);
        url.searchParams.set("property", selectedPropertyId.toString());
        url.searchParams.set("range", newRange);
        window.history.pushState({}, "", url);
        setProgressiveLoadEnabled(true);
        mutate();
      });
    },
    [mutate, selectedPropertyId],
  );

  const handlePropertyChange = useCallback(
    (newPropertyId) => {
      setLoadingPropertyId(newPropertyId);
      startTransition(() => {
        setSelectedPropertyId(newPropertyId);
        router.push(`/?property=${newPropertyId}`, { scroll: false });
        setProgressiveLoadEnabled(true);
      });
    },
    [router],
  );

  // Effect to clear loading state when data finishes loading
  useEffect(() => {
    if (!loadingPropertyId) return;

    // Clear loading state when data is loaded for the new property
    if (selectedPropertyId === loadingPropertyId && !isValidating && data) {
      setLoadingPropertyId(null);
    }
  }, [loadingPropertyId, selectedPropertyId, isValidating, data]);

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

  const mapInitialViewState = useMemo(
    () => ({
      ...viewState,
    }),
    [viewState],
  );

  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.setFog(FOG_SETTINGS);
      map.triggerRepaint();
      updateBounds();
      setMapLoadedAndFogApplied(true);
    }
  }, [updateBounds]);

  useEffect(() => {
    let isMounted = true;

    fetch("/api/visitors", { method: "OPTIONS" })
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.properties) {
          setAvailableProperties(data.properties);
        }
      })
      .catch(console.error);

    return () => {
      isMounted = false;
    };
  }, []);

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
        isInteractingRef.current ||
        currentTime - lastInteractionTimeRef.current < 1000
      ) {
        lastTime = currentTime;
        autoRotateRef.current = requestAnimationFrame(rotateGlobe);
        return;
      }

      const deltaTime = (currentTime - lastTime) / 1000;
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
    mutate();
  }, [mutate]);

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

  if (error)
    return (
      <div className="flex h-full w-full items-center justify-center text-red-400">
        Failed to load data.
      </div>
    );

  // We only render card columns when layout is loaded
  if (!isLayoutLoaded) return null;

  return (
    <div className="relative h-full w-full">
      {loadingState.show && <GlobeSkeleton {...loadingState} />}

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

      <div className="px-2 py-2 sm:px-4 sm:py-4 md:px-6 md:py-6 lg:px-6 lg:py-6 xl:px-6 pointer-events-none absolute top-2 left-2 sm:top-3 sm:left-3 md:top-4 md:left-4 lg:top-6 lg:left-6 flex flex-col gap-1.5 sm:gap-2 md:gap-3 z-10 w-[calc(100vw-2rem)] sm:w-[calc(100vw-1.5rem)] md:w-70 lg:w-86 h-[calc(100vh-2rem)] overflow-y-auto custom-scrollbar pr-1 pb-4">
        {/* Dynamic Left Column Cards */}
        {layout.left.map((cardType, index) => (
          <CardSlot
            key={cardType || `left-empty-${index}`}
            isEmpty={!cardType}
            onRemove={() => removeCard("left", index)}
            onAdd={() => openAddCardDialog("left", index)}
          >
            <Suspense
              fallback={
                <div className="h-full w-full rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
              }
            >
              {renderCard(cardType)}
            </Suspense>
          </CardSlot>
        ))}

        {/* Always one empty slot at the end to add more, if limit not reached */}
        {layout.left.length < 3 && (
          <CardSlot
            isEmpty={true}
            onAdd={() => openAddCardDialog("left", layout.left.length)}
          />
        )}
      </div>

      <div className="px-2 py-2 sm:px-4 sm:py-4 md:px-6 md:py-6 lg:px-6 lg:py-6 xl:px-6 pointer-events-none absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 lg:top-6 lg:right-6 flex flex-col gap-1.5 sm:gap-2 md:gap-3 z-10 w-[calc(100vw-2rem)] sm:w-[calc(100vw-1.5rem)] md:w-70 lg:w-86 h-[calc(100vh-2rem)] overflow-y-auto custom-scrollbar pl-1 pb-4 items-end">
        {/* Dynamic Right Column Cards */}
        {layout.right.map((cardType, index) => (
          <CardSlot
            key={cardType || `right-empty-${index}`}
            isEmpty={!cardType}
            onRemove={() => removeCard("right", index)}
            onAdd={() => openAddCardDialog("right", index)}
          >
            <Suspense
              fallback={
                <div className="h-full w-full rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
              }
            >
              {renderCard(cardType)}
            </Suspense>
          </CardSlot>
        ))}

        {/* Always one empty slot at the end to add more, if limit not reached */}
        {layout.right.length < 3 && (
          <CardSlot
            isEmpty={true}
            onAdd={() => openAddCardDialog("right", layout.right.length)}
          />
        )}
      </div>

      <DateRangeDialog
        isOpen={isDateDialogOpen}
        onClose={() => setIsDateDialogOpen(false)}
        selectedRange={selectedDateRange}
        onSelectRange={handleDateRangeChange}
      />
      <PropertySelectorDialog
        isOpen={isPropertyDialogOpen}
        onClose={() => setIsPropertyDialogOpen(false)}
        properties={availableProperties}
        selectedId={selectedPropertyId}
        onSelect={handlePropertyChange}
      />
      <GlobeThemeDialog
        isOpen={isThemeDialogOpen}
        onClose={() => setIsThemeDialogOpen(false)}
        themes={MAP_STYLES}
        selectedThemeId={selectedThemeId}
        onSelectTheme={handleThemeChange}
      />
      <AvatarCustomizationDialog
        isOpen={isAvatarDialogOpen}
        onClose={() => setIsAvatarDialogOpen(false)}
        preferences={avatarPreferences}
        onApply={handleAvatarApply}
      />

      <AddCardDialog
        isOpen={addCardState.isOpen}
        onClose={() => setAddCardState({ ...addCardState, isOpen: false })}
        onSelectCard={handleAddCard}
        usedCardTypes={[...layout.left, ...layout.right].filter(Boolean)}
      />
    </div>
  );
}

const MemoizedGlobeComponent = memo(GlobeComponent);

function GlobeWithSuspense() {
  return (
    <Suspense fallback={<GlobeSkeleton stage="data" progress={10} />}>
      <MemoizedGlobeComponent />
    </Suspense>
  );
}

export default GlobeWithSuspense;
