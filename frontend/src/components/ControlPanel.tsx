"use client";

import { useMemo } from "react";
import {
  Battery,
  Cpu,
  Crosshair,
  Navigation,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import {
  AlgorithmChoice,
  CityNode,
  PreferenceChoice,
} from "@/types/routing";
import CustomSelect, { SelectOption } from "./CustomSelect";

interface ControlPanelProps {
  nodes: CityNode[];
  algorithms: { id: string; label: string }[];
  benchmarkGoals: { id: string; label: string }[];
  startCity: string;
  goalCity: string;
  initialBattery: number;
  algorithm: AlgorithmChoice;
  preference: PreferenceChoice;
  dlsLimit: number;
  pickMode: "none" | "start" | "goal";
  loading: boolean;
  onStartChange: (id: string) => void;
  onGoalChange: (id: string) => void;
  onBatteryChange: (val: number) => void;
  onAlgorithmChange: (algo: AlgorithmChoice) => void;
  onPreferenceChange: (pref: PreferenceChoice) => void;
  onDlsLimitChange: (limit: number) => void;
  onPickModeChange: (mode: "none" | "start" | "goal") => void;
  onSolve: () => void;
}

export default function ControlPanel(props: ControlPanelProps) {
  const {
    nodes,
    algorithms,
    benchmarkGoals,
    startCity,
    goalCity,
    initialBattery,
    algorithm,
    preference,
    dlsLimit,
    pickMode,
    loading,
  } = props;

  const cityOptions: SelectOption[] = useMemo(
    () =>
      nodes.map((n) => ({
        value: n.id,
        label: `${n.id} — ${n.name}`,
        badge: n.has_charger ? "⚡ شارژ" : undefined,
        badgeColor: "sky",
      })),
    [nodes]
  );

  const algorithmOptions: SelectOption[] = useMemo(() => {
    const informedIds = new Set(["greedy", "a_star"]);
    return [
      {
        value: "auto",
        label: "انتخاب هوشمند (Auto)",
        sublabel: "انتخاب خودکار بهترین الگوریتم بر اساس اولویت شما",
        badge: "هوشمند",
        badgeColor: "emerald",
      },
      ...algorithms.map((a) => ({
        value: a.id,
        label: a.label,
        badge: informedIds.has(a.id) ? "آگاهانه" : "ناآگاهانه",
        badgeColor: (informedIds.has(a.id) ? "amber" : "zinc") as
          | "amber"
          | "zinc",
      })),
    ];
  }, [algorithms]);

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none backdrop-blur">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
          <SlidersHorizontal className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          تنظیمات مسیریابی
        </h2>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          ۱۶ گره شهری
        </span>
      </div>

      {/* انتخاب مبدأ و مقصد */}
      <div className="space-y-3.5">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              شهر مبدأ
            </label>
            <button
              type="button"
              onClick={() =>
                props.onPickModeChange(pickMode === "start" ? "none" : "start")
              }
              className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition ${
                pickMode === "start"
                  ? "bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/50 dark:text-emerald-300"
                  : "bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Crosshair className="h-3 w-3" />
              انتخاب روی نقشه
            </button>
          </div>
          <CustomSelect
            value={startCity}
            options={cityOptions}
            onChange={props.onStartChange}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              شهر مقصد (حالت هدف)
            </label>
            <button
              type="button"
              onClick={() =>
                props.onPickModeChange(pickMode === "goal" ? "none" : "goal")
              }
              className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition ${
                pickMode === "goal"
                  ? "bg-rose-500/20 text-rose-700 ring-1 ring-rose-500/50 dark:text-rose-300"
                  : "bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Crosshair className="h-3 w-3" />
              انتخاب روی نقشه
            </button>
          </div>
          <CustomSelect
            value={goalCity}
            options={cityOptions}
            onChange={props.onGoalChange}
          />

          <div className="mt-2 flex flex-wrap gap-1.5">
            {benchmarkGoals.map((g, idx) => (
              <button
                key={g.id}
                type="button"
                onClick={() => props.onGoalChange(g.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  goalCity === g.id
                    ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                هدف {idx + 1} ({g.id})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* شارژ اولیه باتری */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
            <Battery className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            شارژ اولیه باتری
          </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {initialBattery}%
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={100}
          step={5}
          value={initialBattery}
          onChange={(e) => props.onBatteryChange(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
      </div>

      {/* انتخاب الگوریتم */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <Cpu className="h-4 w-4 text-sky-500 dark:text-sky-400" />
            الگوریتم جستجو
          </label>
          <button
            type="button"
            onClick={() => props.onAlgorithmChange("auto")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              algorithm === "auto"
                ? "bg-emerald-500 text-white dark:text-zinc-950"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            انتخاب هوشمند
          </button>
        </div>

        <CustomSelect
          value={algorithm}
          options={algorithmOptions}
          onChange={(val) => props.onAlgorithmChange(val as AlgorithmChoice)}
        />

        {algorithm === "auto" && (
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-1.5 dark:border-zinc-800 dark:bg-zinc-950">
            {(
              [
                { id: "optimal", label: "بهینه‌ترین" },
                { id: "fast", label: "سریع‌ترین" },
                { id: "low_memory", label: "کم‌حافظه" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => props.onPreferenceChange(item.id)}
                className={`rounded-lg py-1.5 text-[11px] font-medium transition ${
                  preference === item.id
                    ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {algorithm === "dls" && (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">
                محدودیت عمق (DLS Limit)
              </span>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {dlsLimit}
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={15}
              value={dlsLimit}
              onChange={(e) => props.onDlsLimitChange(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        )}
      </div>

      {/* دکمه اجرا */}
      <button
        type="button"
        disabled={loading}
        onClick={props.onSolve}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 dark:text-zinc-950 dark:hover:bg-emerald-400 disabled:opacity-50"
      >
        <Navigation className="h-4 w-4" />
        {loading ? "در حال مسیریابی..." : "شروع مسیریابی و شبیه‌سازی"}
      </button>
    </div>
  );
}