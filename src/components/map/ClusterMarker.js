// src/components/map/ClusterMarker.js

"use client";

import { memo } from "react";
import { Marker } from "react-map-gl";

const ClusterMarker = memo(({ cluster, onClick }) => {
  const { coordinates, point_count } = cluster;
  const size = point_count < 100 ? 40 : point_count < 750 ? 50 : 60;
  const color =
    point_count < 100 ? "#38bdf8" : point_count < 750 ? "#818cf8" : "#c084fc";

  return (
    <Marker
      longitude={coordinates[0]}
      latitude={coordinates[1]}
      anchor="center"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Zoom into ${point_count} country locations`}
        title={`${point_count} country locations`}
        onClick={() => onClick(cluster)}
        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(cluster); } }}
        className="cursor-pointer transition-transform hover:scale-110 flex items-center justify-center rounded-full border-2 border-white shadow-lg"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
        }}
      >
        <span className="text-white font-bold text-sm">
          {point_count >= 1000
            ? `${Math.floor(point_count / 1000)}k`
            : point_count}
        </span>
      </div>
    </Marker>
  );
});

ClusterMarker.displayName = "ClusterMarker";

export default ClusterMarker;
