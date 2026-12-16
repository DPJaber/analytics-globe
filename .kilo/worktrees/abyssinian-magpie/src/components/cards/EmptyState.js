"use client";

import React from "react";

export default function EmptyState({
  message = "No Data Available",
  icon = "📊",
}) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[100px] text-center p-4">
      <div className="w-10 h-10 mb-2 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center justify-center">
        <span className="text-xl opacity-50 grayscale">{icon}</span>
      </div>
      <p className="text-xs text-slate-500 font-medium">{message}</p>
    </div>
  );
}
