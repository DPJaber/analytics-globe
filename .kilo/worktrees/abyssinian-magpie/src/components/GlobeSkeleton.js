// src/components/GlobeSkeleton.js
export default function GlobeSkeleton({
  stage = "data",
  progress = 0,
  loadedCount = 0,
  totalPoints = 0,
}) {
  // Determine message and progress based on stage
  const getStageInfo = () => {
    // Format numbers with locale for better readability
    const formattedLoaded = loadedCount.toLocaleString();
    const formattedTotal = totalPoints.toLocaleString();

    switch (stage) {
      case "switching":
        return { message: "Switching site...", percent: progress || 30 };
      case "data":
        return { message: "Loading visitor data...", percent: progress || 25 };
      case "map":
        return {
          message: "Initializing Globe Engine",
          percent: progress || 50,
        };
      case "avatars":
        return {
          message: `Loading avatars (${formattedLoaded}/${formattedTotal})`,
          percent: progress,
        };
      default:
        return { message: "Initializing Globe Engine", percent: progress };
    }
  };

  const { message, percent } = getStageInfo();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 z-40 overflow-hidden">
      {/* Multiple layered ambient glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-cyan-500/15 rounded-full blur-[120px] animate-pulse" />
      <div
        className="absolute top-1/3 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] animate-pulse"
        style={{ animationDelay: "0.5s" }}
      />
      <div
        className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-[100px] animate-pulse"
        style={{ animationDelay: "1s" }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/40 rounded-full shadow-[0_0_6px_rgba(34,211,238,0.6)] animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="relative w-full max-w-2xl">
          {/* Dynamic main container */}
          <div className="relative bg-gradient-to-br from-slate-900/85 via-slate-900/65 to-slate-800/85 backdrop-blur-2xl rounded-[2.5rem] border-2 border-cyan-400/35 shadow-[0_0_80px_rgba(34,211,238,0.3),inset_0_0_80px_rgba(34,211,238,0.05)] p-10 sm:p-14">
            {/* Animated corner accents with pulse */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-cyan-400/70 rounded-tl-[2.5rem] animate-pulse" />
            <div
              className="absolute top-0 right-0 w-20 h-20 border-t-2 border-r-2 border-cyan-400/70 rounded-tr-[2.5rem] animate-pulse"
              style={{ animationDelay: "0.2s" }}
            />
            <div
              className="absolute bottom-0 left-0 w-20 h-20 border-b-2 border-l-2 border-cyan-400/70 rounded-bl-[2.5rem] animate-pulse"
              style={{ animationDelay: "0.4s" }}
            />
            <div
              className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-cyan-400/70 rounded-br-[2.5rem] animate-pulse"
              style={{ animationDelay: "0.6s" }}
            />

            {/* Corner energy nodes */}
            <div className="absolute top-4 left-4">
              <div className="relative w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse">
                <div className="absolute inset-0 bg-cyan-400 rounded-full animate-ping" />
              </div>
            </div>
            <div className="absolute top-4 right-4">
              <div
                className="relative w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse"
                style={{ animationDelay: "0.2s" }}
              >
                <div
                  className="absolute inset-0 bg-cyan-400 rounded-full animate-ping"
                  style={{ animationDelay: "0.2s" }}
                />
              </div>
            </div>
            <div className="absolute bottom-4 left-4">
              <div
                className="relative w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse"
                style={{ animationDelay: "0.4s" }}
              >
                <div
                  className="absolute inset-0 bg-cyan-400 rounded-full animate-ping"
                  style={{ animationDelay: "0.4s" }}
                />
              </div>
            </div>
            <div className="absolute bottom-4 right-4">
              <div
                className="relative w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse"
                style={{ animationDelay: "0.6s" }}
              >
                <div
                  className="absolute inset-0 bg-cyan-400 rounded-full animate-ping"
                  style={{ animationDelay: "0.6s" }}
                />
              </div>
            </div>

            {/* Inner radial glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.15)_0%,_transparent_70%)] rounded-[2.5rem] pointer-events-none" />

            {/* Dynamic globe with energy */}
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 lg:w-[28rem] lg:h-[28rem] mx-auto">
              {/* Pulsing energy rings - multiple layers */}
              <div className="absolute inset-0 rounded-full border-2 border-cyan-500/40 shadow-[0_0_40px_rgba(34,211,238,0.4)]" />
              <div
                className="absolute inset-2 rounded-full border-2 border-cyan-400/50 shadow-[0_0_45px_rgba(34,211,238,0.5)] animate-pulse"
                style={{ animationDelay: "0.3s" }}
              />
              <div
                className="absolute inset-4 rounded-full border-2 border-cyan-400/60 shadow-[0_0_50px_rgba(34,211,238,0.6)]"
                style={{ animationDelay: "0.6s" }}
              />
              <div
                className="absolute inset-8 rounded-full border-2 border-cyan-500/70 shadow-[0_0_55px_rgba(34,211,238,0.7)] animate-pulse"
                style={{ animationDelay: "0.9s" }}
              />

              {/* Rotating orbital rings */}
              <div className="absolute inset-0 animate-[spin_25s_linear_infinite]">
                <div className="absolute inset-0 border-2 border-transparent border-t-cyan-400/60 border-b-cyan-400/30 rounded-full shadow-[0_0_30px_rgba(34,211,238,0.4)]" />
              </div>
              <div className="absolute inset-6 animate-[spin_20s_linear_infinite_reverse]">
                <div className="absolute inset-0 border-2 border-transparent border-r-cyan-400/50 border-l-cyan-400/25 rounded-full shadow-[0_0_25px_rgba(34,211,238,0.3)]" />
              </div>

              {/* Energy particles orbiting */}
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute inset-0 animate-[spin_8s_linear_infinite]"
                  style={{ animationDelay: `${i * 0.5}s` }}
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse" />
                  </div>
                </div>
              ))}

              {/* Grid connections */}
              <div className="absolute inset-0">
                {[0, 45, 90, 135].map((angle) => (
                  <div
                    key={angle}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
                  </div>
                ))}
              </div>

              {/* Center icon with intense energy */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Multiple glow layers */}
                  <div className="absolute inset-0 bg-cyan-400/50 blur-3xl rounded-full scale-[2] animate-pulse" />
                  <div
                    className="absolute inset-0 bg-cyan-500/40 blur-2xl rounded-full scale-150 animate-pulse"
                    style={{ animationDelay: "0.5s" }}
                  />
                  <div
                    className="absolute inset-0 bg-blue-400/30 blur-xl rounded-full scale-125 animate-pulse"
                    style={{ animationDelay: "1s" }}
                  />

                  {/* Icon container with energy frame */}
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-2 border-cyan-400/80 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center shadow-[0_0_60px_rgba(34,211,238,0.6),inset_0_0_30px_rgba(34,211,238,0.2)]">
                    {/* Energy corner accents */}
                    <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-cyan-400/90 rounded-tl-2xl animate-pulse" />
                    <div
                      className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-cyan-400/90 rounded-tr-2xl animate-pulse"
                      style={{ animationDelay: "0.2s" }}
                    />
                    <div
                      className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-cyan-400/90 rounded-bl-2xl animate-pulse"
                      style={{ animationDelay: "0.4s" }}
                    />
                    <div
                      className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-cyan-400/90 rounded-br-2xl animate-pulse"
                      style={{ animationDelay: "0.6s" }}
                    />

                    {/* Energy corner nodes */}
                    <div className="absolute top-1 left-1 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)] animate-pulse" />
                    <div
                      className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)] animate-pulse"
                      style={{ animationDelay: "0.2s" }}
                    />
                    <div
                      className="absolute bottom-1 left-1 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)] animate-pulse"
                      style={{ animationDelay: "0.4s" }}
                    />
                    <div
                      className="absolute bottom-1 right-1 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)] animate-pulse"
                      style={{ animationDelay: "0.6s" }}
                    />

                    <span className="text-7xl sm:text-8xl animate-pulse drop-shadow-[0_0_30px_rgba(34,211,238,1)] relative z-10">
                      🌐
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic status display */}
          <div className="relative mt-6">
            <div className="relative bg-slate-900/70 backdrop-blur-xl rounded-2xl border-2 border-cyan-400/35 shadow-[0_0_40px_rgba(34,211,238,0.25)] px-8 py-5">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-cyan-400/70 rounded-tl-2xl animate-pulse" />
              <div
                className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-cyan-400/70 rounded-tr-2xl animate-pulse"
                style={{ animationDelay: "0.2s" }}
              />
              <div
                className="absolute bottom-0 left-0 w-10 h-10 border-b-2 border-l-2 border-cyan-400/70 rounded-bl-2xl animate-pulse"
                style={{ animationDelay: "0.4s" }}
              />
              <div
                className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-cyan-400/70 rounded-br-2xl animate-pulse"
                style={{ animationDelay: "0.6s" }}
              />

              {/* Inner energy glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/15 to-cyan-500/10 rounded-2xl pointer-events-none" />

              <div className="flex items-center justify-between relative z-10">
                {/* Left side with animated dots */}
                <div className="flex items-center gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="relative">
                      <div
                        className="absolute inset-0 bg-cyan-400/60 blur-md rounded-full animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                      <div
                        className="relative w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.9)] animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    </div>
                  ))}

                  <span className="text-sm sm:text-base font-semibold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]">
                    {message}
                  </span>
                </div>

                {/* Animated percentage */}
                <div className="relative bg-slate-950/60 rounded-lg border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.3)] px-4 py-1.5">
                  <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-cyan-400/70 rounded-tl-lg" />
                  <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-cyan-400/70 rounded-br-lg" />

                  <span className="text-sm font-mono font-bold text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse">
                    {Math.round(percent)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Energy progress bar */}
          <div className="relative mt-4 h-2 bg-slate-950/60 rounded-full border border-cyan-400/25 overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-blue-500/30 to-cyan-500/20 animate-pulse" />
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-600 rounded-full shadow-[0_0_25px_rgba(34,211,238,0.8)] transition-all duration-300 ease-out"
              style={{ width: `${percent}%` }}
            >
              {/* Intense shimmer */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-[shimmer_1.5s_ease-in-out_infinite]" />

              {/* Leading edge glow */}
              <div className="absolute right-0 inset-y-0 w-3 bg-white/60 blur-sm" />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-100px) translateX(50px);
            opacity: 0.7;
          }
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-float {
          animation: float linear infinite;
        }
      `}</style>
    </div>
  );
}
