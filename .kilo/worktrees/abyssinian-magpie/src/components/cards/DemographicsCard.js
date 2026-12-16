"use client";

import { useMemo } from "react";
import EmptyState from "./EmptyState";

export default function DemographicsCard({ ageBrackets = [], gender = [] }) {
  const totalAgeUsers = useMemo(
    () => ageBrackets.reduce((sum, a) => sum + a.users, 0),
    [ageBrackets],
  );

  const totalGenderUsers = useMemo(
    () => gender.reduce((sum, g) => sum + g.users, 0),
    [gender],
  );

  // if (ageBrackets.length === 0 && gender.length === 0) return null;
  const isEmpty = ageBrackets.length === 0 && gender.length === 0;

  return (
    <div
      className="neon-accent-card pointer-events-auto w-full h-full p-4 flex flex-col"
      style={{ animationDelay: "0.9s" }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-teal-400/20 blur-md rounded-lg" />
            <div className="relative flex items-center justify-center w-7 h-7 rounded-lg border-2 border-teal-400/60 bg-slate-900/50">
              <span className="text-sm">👥</span>
            </div>
          </div>
          <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-teal-300">
            Demographics
          </div>
        </div>
      </div>

      <div className="space-y-4 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
        {isEmpty ? (
          <EmptyState message="No demographics data" icon="👥" />
        ) : (
          <>
            {/* Age Section */}
            {ageBrackets.length > 0 && (
              <div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Age Groups
                </div>
                <div className="space-y-1">
                  {ageBrackets.map((bracket, index) => {
                    const percentage =
                      totalAgeUsers > 0
                        ? ((bracket.users / totalAgeUsers) * 100).toFixed(1)
                        : 0;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2 group"
                      >
                        <span className="text-[9px] w-8 text-slate-300">
                          {bracket.age}
                        </span>
                        <div className="flex-1 h-3 bg-slate-800/50 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-500/80 rounded-full group-hover:bg-teal-400 transition-colors"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-[9px] text-teal-300 w-8 text-right">
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gender Section */}
            {gender.length > 0 && (
              <div className="pt-2 border-t border-slate-700/50">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 mt-2">
                  Gender
                </div>
                <div className="flex gap-2">
                  {gender.map((g, index) => {
                    const percentage =
                      totalGenderUsers > 0
                        ? ((g.users / totalGenderUsers) * 100).toFixed(1)
                        : 0;
                    return (
                      <div key={index} className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-[9px] text-slate-300 capitalize">
                            {g.gender}
                          </span>
                          <span className="text-[9px] text-teal-300">
                            {percentage}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-400 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
