"use client";

import EmptyState from "./EmptyState";

export default function TrafficChannelsCard({ channels = [] }) {
  const total = channels.reduce((sum, channel) => sum + channel.sessions, 0);
  return <div className="neon-accent-card pointer-events-auto flex h-full w-full flex-col">
    <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-cyan-400/60 bg-slate-900/50 text-sm">🚀</span>
        <h2 className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 sm:text-xs">Traffic Channels</h2>
      </div>
      <span className="rounded border border-cyan-400/50 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300">{total.toLocaleString()}</span>
    </div>
    <div className="custom-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
      {!channels.length ? <EmptyState message="No traffic channel data" icon="🚀" /> : channels.map((channel) => {
        const percentage = total ? (channel.sessions / total) * 100 : 0;
        return <div key={channel.name} className="rounded-lg border border-slate-700/50 bg-slate-900/30 p-2 hover:border-cyan-400/60">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="min-w-0 truncate text-slate-100">{channel.name}</span>
            <span className="shrink-0 font-semibold text-cyan-300">{channel.sessions.toLocaleString()}</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-cyan-400" style={{ width: `${percentage}%` }} /></div>
            <span className="text-[9px] text-cyan-300/70">{percentage.toFixed(1)}%</span>
          </div>
        </div>;
      })}
    </div>
  </div>;
}
