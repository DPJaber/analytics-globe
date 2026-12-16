"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

// Portalled help never participates in a card's height or gets clipped by its list.
export default function InfoTooltip({ children, label = "About this report", text, className = "" }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {children || <button type="button" aria-label={label} className={`inline-flex h-5 w-5 items-center justify-center rounded-full border border-cyan-400/25 bg-slate-950/90 text-[11px] text-cyan-300/70 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-400 ${className}`}>i</button>}
      </TooltipTrigger>
      <TooltipContent collisionPadding={12} sideOffset={8} className="analytics-tooltip border-cyan-500/30 bg-slate-950 text-xs leading-relaxed text-slate-200">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
