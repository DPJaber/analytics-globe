// src/components/cards/DeviceStatsCard.js

"use client";

import { useMemo, useState } from "react";
import EmptyState from "./EmptyState";

export default function DeviceStatsCard({ devices = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const totalDevices = useMemo(
    () => devices.reduce((sum, d) => sum + d.value, 0),
    [devices],
  );

  const getDeviceIcon = (deviceName) => {
    const name = deviceName.toLowerCase();
    if (name.includes("mobile")) return "📱";
    if (name.includes("desktop")) return "💻";
    if (name.includes("tablet")) return "🔲";
    if (name.includes("other")) return "📟";
    return "📟";
  };

  const formatDeviceDetail = (deviceName) => {
    const name = deviceName.toLowerCase();

    let category = "Unknown";
    let details = "";

    if (name.includes("mobile")) {
      category = "Mobile";
      if (name.includes("android")) details = "Android Device";
      else if (
        name.includes("ios") ||
        name.includes("iphone") ||
        name.includes("ipad")
      )
        details = "iOS Device";
      else details = "Mobile Device";
    } else if (name.includes("desktop")) {
      category = "Desktop";
      if (name.includes("windows")) details = "Windows PC";
      else if (name.includes("mac")) details = "macOS";
      else if (name.includes("linux")) details = "Linux";
      else details = "Desktop Computer";
    } else if (name.includes("tablet")) {
      category = "Tablet";
      if (name.includes("ipad")) details = "iPad";
      else if (name.includes("android")) details = "Android Tablet";
      else details = "Tablet Device";
    } else {
      category = deviceName;
      details = "Other Device Type";
    }

    return {
      display: category,
      full: deviceName,
      details: details,
    };
  };

  // if (devices.length === 0) {
  //   return null;
  // }

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.3s" }}
    >
      {/* Neon header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-cyan-400/60 bg-slate-900/50">
              <span className="text-sm">🖥️</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
            Device Types
          </div>
        </div>
        <div className="px-2 py-0.5 rounded border border-cyan-400/50 bg-cyan-500/10 neon-glow">
          <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
            {totalDevices.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Device list with neon accents */}
      <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {devices.length === 0 ? (
          <EmptyState message="No device type data" icon="🖥️" />
        ) : (
          devices.map((device, index) => {
            const percentage =
              totalDevices > 0
                ? ((device.value / totalDevices) * 100).toFixed(1)
                : 0;
            const details = formatDeviceDetail(device.name);
            const isExpanded = expandedIndex === index;

            return (
              <div
                key={index}
                className="group cursor-pointer"
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
              >
                <div className="relative p-2 rounded-lg border border-slate-700/50 hover:border-cyan-400/60 transition-all duration-300 bg-slate-900/30 hover:bg-slate-800/40 group-hover:neon-glow-subtle">
                  {/* Corner accents */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-lg group-hover:border-cyan-400/80 transition-colors" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400/40 rounded-br-lg group-hover:border-cyan-400/80 transition-colors" />

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-base flex-shrink-0 filter drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]">
                        {getDeviceIcon(device.name)}
                      </span>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[10px] sm:text-xs text-slate-100 font-semibold truncate">
                          {details.display}
                        </span>
                        {details.details && (
                          <span className="text-[8px] sm:text-[9px] text-cyan-400/80 font-medium">
                            {details.details}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] sm:text-xs font-bold text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]">
                        {device.value.toLocaleString()}
                      </span>
                      <div className="px-1.5 py-0.5 rounded border border-cyan-400/40 bg-cyan-500/10">
                        <span className="text-[9px] sm:text-[10px] font-bold text-cyan-300">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expanded: Show full device info */}
                  {isExpanded && details.full !== details.display && (
                    <div className="mt-2 pt-2 border-t border-cyan-400/20">
                      <div className="text-[9px] sm:text-[10px] text-slate-300 break-all">
                        <span className="font-bold text-cyan-400">→ </span>
                        {details.full}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
