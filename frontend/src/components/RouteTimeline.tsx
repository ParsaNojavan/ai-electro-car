"use client";

import { BatteryCharging, Flag, MapPin, Zap } from "lucide-react";
import { PathStep } from "@/types/routing";

export default function RouteTimeline({ path }: { path: PathStep[] }) {
  if (path.length === 0) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
      <h3 className="mb-4 text-sm font-bold text-zinc-900 dark:text-zinc-100">
        مسیر یافت‌شده و وضعیت باتری در هر گام
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        {path.map((step, idx) => {
          const isCharge = step.action.startsWith("CHARGE");
          const isStart = idx === 0;
          const isGoal = idx === path.length - 1;

          return (
            <div key={`${step.city_id}-${idx}`} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                  isCharge
                    ? "border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-200"
                    : isGoal
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                    : isStart
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                    : "border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                }`}
              >
                {isCharge ? (
                  <Zap className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
                ) : isGoal ? (
                  <Flag className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                )}
                <div>
                  <div className="font-bold">
                    {isCharge
                      ? `شارژ در ${step.city_id}`
                      : `${step.city_id} (${step.city_name.split(" ")[0]})`}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-0.5">
                      <BatteryCharging className="h-3 w-3 text-emerald-500 dark:text-emerald-400" />
                      {step.battery}%
                    </span>
                    <span>g={step.g}m</span>
                  </div>
                </div>
              </div>
              {idx < path.length - 1 && (
                <span className="text-xs text-zinc-400 dark:text-zinc-600">←</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}