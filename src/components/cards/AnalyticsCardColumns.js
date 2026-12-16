"use client";

import { lazy, memo, Suspense } from "react";
import CardSlot from "./CardSlot";
import AnalyticsReportCard from "./AnalyticsReportCard";
import InfoTooltip from "../ui/info-tooltip";
import { TooltipProvider } from "../ui/tooltip";

const LanguagesCard = lazy(() => import("./LanguagesCard"));
const TrafficChannelsCard = lazy(() => import("./TrafficChannelsCard"));

const DeviceBrandsCard = lazy(() => import("./DeviceBrandsCard"));
const PeakHoursCard = lazy(() => import("./PeakHoursCard"));
const BusiestDaysCard = lazy(() => import("./BusiestDaysCard"));

const TopPagesCard = lazy(() => import("./TopPagesCard"));
const ScreenResolutionsCard = lazy(
  () => import("./ScreenResolutionsCard"),
);
const EngagementCard = lazy(() => import("./EngagementCard"));
const ContinentsCard = lazy(() => import("./ContinentsCard"));

// --- ADVANCED CARDS ---
const TopEventsCard = lazy(() => import("./TopEventsCard"));
const LandingPagesCard = lazy(() => import("./LandingPagesCard"));
const ExitPagesCard = lazy(() => import("./ExitPagesCard"));
const SiteSearchCard = lazy(() => import("./SiteSearchCard"));
const SessionQualityCard = lazy(() => import("./SessionQualityCard"));
const ScrollDepthCard = lazy(() => import("./ScrollDepthCard"));
const CampaignPerformanceCard = lazy(
  () => import("./CampaignPerformanceCard"),
);
const SocialMediaCard = lazy(() => import("./SocialMediaCard"));
const ReferralPathsCard = lazy(() => import("./ReferralPathsCard"));
const UserLoyaltyCard = lazy(() => import("./UserLoyaltyCard"));
const InterestCategoriesCard = lazy(
  () => import("./InterestCategoriesCard"),
);
const DemographicsCard = lazy(() => import("./DemographicsCard"));
const ErrorLogCard = lazy(() => import("./ErrorLogCard"));
const DeviceModelsCard = lazy(() => import("./DeviceModelsCard"));
const OSVersionsCard = lazy(() => import("./OSVersionsCard"));
const ConversionsCard = lazy(() => import("./ConversionsCard"));
const TopProductsCard = lazy(() => import("./TopProductsCard"));

// Original cards (lazy loaded)
const DeviceStatsCard = lazy(() => import("./DeviceStatsCard"));
const BrowserStatsCard = lazy(() => import("./BrowserStatsCard"));
const OSStatsCard = lazy(() => import("./OSStatsCard"));
const ReferrersStatsCard = lazy(() => import("./ReferrersStatsCard"));
const TopLocationsCard = lazy(() => import("./TopLocationsCard"));

const UnifiedControlCard = lazy(() => import("./UnifiedControlCard"));


function renderCardContent(cardType, data) {
  switch (cardType) {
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
    case "trafficChannels":
      return <TrafficChannelsCard channels={data.trafficChannels || []} />;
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
}


const EMPTY_POINTS = [];

function AnalyticsCardColumns({ layout, removeCard, onAdd, data, error, availableProperties, controlProps, propertyId, dateRange }) {
  const renderCard = (cardType) => {
    if (cardType === "unifiedControl") return <UnifiedControlCard {...controlProps} />;
    if (cardType === "topLocations") {
      return <div className="relative h-full min-h-0">
        {data ? <>
          <TopLocationsCard points={data.points || EMPTY_POINTS} totalVisitors={data.totalVisitors} />
          <InfoTooltip label="About country locations" className="absolute bottom-3 right-3 z-10" text={[
            "Country-level active users, positioned at country centroids. Percentages use the global active-user total; country categories can overlap.",
            ...(data.warnings || []),
            data.unmappedLocations ? `${data.unmappedLocations} location categories cannot be placed on the map but remain included in the data.` : null,
            error ? "Refresh failed. Showing the last successful result for this site and period." : null,
          ].filter(Boolean).join(" ")} />
        </> : <div className="neon-accent-card h-full min-h-0 overflow-y-auto text-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-cyan-200">Top Countries</h2>
          <p role={error ? "alert" : "status"} className={error ? "text-amber-200" : "text-cyan-200"}>
            {error ? "Location data could not load. Retry analytics or select another site." : !availableProperties.length ? "Configure an analytics site to view locations." : "Loading locations…"}
          </p>
        </div>}
      </div>;
    }
    return <AnalyticsReportCard cardType={cardType} propertyId={propertyId} dateRange={dateRange} render={(report) => renderCardContent(cardType, report)} />;
  };

  return <TooltipProvider delayDuration={300}>
    {["left", "right"].map((position) => <div key={position} data-card-column={position} aria-label={`${position === "left" ? "Primary" : "Additional"} analytics cards`} className={`analytics-card-column analytics-card-column-${position} custom-scrollbar`}>
      {Array.from({ length: 3 }, (_, index) => {
        const cardType = layout[position][index];
        return <CardSlot key={cardType || `${position}-empty-${index}`} cardType={cardType} isControl={cardType === "unifiedControl"} isEmpty={!cardType}
          onRemove={() => removeCard(position, index)} onAdd={() => onAdd(position, index)}>
          <Suspense fallback={<div className="neon-accent-card h-full min-h-0 animate-pulse" />}>{cardType ? renderCard(cardType) : null}</Suspense>
        </CardSlot>;
      })}
    </div>)}
  </TooltipProvider>;
}

// Map viewport changes must not rerender the report columns.
export default memo(AnalyticsCardColumns);
