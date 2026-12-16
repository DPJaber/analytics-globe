export default function GlobeSkeleton({ stage = "data" }) {
  return (
    <div className="flex h-full min-h-[12rem] items-center justify-center bg-slate-950 text-cyan-200" role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
        <span>{stage === "map" ? "Loading globe…" : "Loading dashboard…"}</span>
      </div>
    </div>
  );
}
