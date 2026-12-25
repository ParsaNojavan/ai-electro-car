"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Clock,
  Cpu,
  GitBranch,
  Map as MapIcon,
  Moon,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";

import BenchmarkView from "@/components/BenchmarkView";
import ControlPanel from "@/components/ControlPanel";
import RouteTimeline from "@/components/RouteTimeline";
import SearchTreeView from "@/components/SearchTreeView";
import { api } from "@/lib/api";
import {
  AlgorithmChoice,
  BenchmarkResponse,
  MapDataResponse,
  PreferenceChoice,
  SolveResponse,
} from "@/types/routing";

const CityMap = dynamic(() => import("@/components/CityMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
      در حال بارگذاری نقشه شهر...
    </div>
  ),
});

export default function HomePage() {
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState<"simulator" | "benchmark">("simulator");
  const [mapData, setMapData] = useState<MapDataResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [startCity, setStartCity] = useState("N1");
  const [goalCity, setGoalCity] = useState("N16");
  const [initialBattery, setInitialBattery] = useState(100);
  const [algorithm, setAlgorithm] = useState<AlgorithmChoice>("auto");
  const [preference, setPreference] = useState<PreferenceChoice>("optimal");
  const [dlsLimit, setDlsLimit] = useState(6);
  const [pickMode, setPickMode] = useState<"none" | "start" | "goal">("none");

  const [solveResult, setSolveResult] = useState<SolveResponse | null>(null);
  const [solving, setSolving] = useState(false);

  const [benchmarkData, setBenchmarkData] = useState<BenchmarkResponse | null>(null);
  const [benchmarking, setBenchmarking] = useState(false);

  // خواندن تم ذخیره‌شده
  useEffect(() => {
    const saved = localStorage.getItem("ev-theme");
    const darkPref = saved ? saved === "dark" : true;
    setIsDark(darkPref);
    document.documentElement.classList.toggle("dark", darkPref);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("ev-theme", next ? "dark" : "light");
      return next;
    });
  };

  useEffect(() => {
    api
      .getMap()
      .then((data) => {
        setMapData(data);
        setStartCity(data.defaults.start_city);
        setInitialBattery(data.defaults.initial_battery);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleSelectCityFromMap = (cityId: string) => {
    if (pickMode === "start") {
      setStartCity(cityId);
      setPickMode("none");
    } else if (pickMode === "goal") {
      setGoalCity(cityId);
      setPickMode("none");
    }
  };

  const handleSolve = async () => {
    setError(null);
    setSolving(true);
    try {
      const res = await api.solve({
        start_city: startCity,
        goal_city: goalCity,
        initial_battery: initialBattery,
        algorithm,
        dls_limit: dlsLimit,
        preference,
      });
      setSolveResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در مسیریابی");
    } finally {
      setSolving(false);
    }
  };

  const handleBenchmark = async () => {
    setError(null);
    setBenchmarking(true);
    try {
      const res = await api.benchmark({
        start_city: startCity,
        initial_battery: initialBattery,
        dls_limit: dlsLimit,
      });
      setBenchmarkData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در اجرای بنچمارک");
    } finally {
      setBenchmarking(false);
    }
  };

  const chargesCount = solveResult
    ? solveResult.path.filter((s) => s.action.startsWith("CHARGE")).length
    : 0;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 sm:text-base">
                مسیریابی هوشمند خودروی برقی (EV Routing AI)
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                مقایسه الگوریتم‌های جستجوی ناآگاهانه و آگاهانه با مدیریت شارژ باتری
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* تب‌های ناوبری */}
            <div className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setActiveTab("simulator")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  activeTab === "simulator"
                    ? "bg-emerald-500 font-bold text-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                شبیه‌ساز نقشه
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("benchmark");
                  if (!benchmarkData && !benchmarking) handleBenchmark();
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  activeTab === "benchmark"
                    ? "bg-emerald-500 font-bold text-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                بنچمارک ۳ هدف
              </button>
            </div>

            {/* دکمه تغییر تم Dark / Light */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تغییر تم"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-amber-300 dark:hover:bg-zinc-800"
              title={isDark ? "حالت روشن" : "حالت تاریک"}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-6">
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        {activeTab === "simulator" ? (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <ControlPanel
                  nodes={mapData?.nodes || []}
                  algorithms={mapData?.algorithms || []}
                  benchmarkGoals={mapData?.benchmark_goals || []}
                  startCity={startCity}
                  goalCity={goalCity}
                  initialBattery={initialBattery}
                  algorithm={algorithm}
                  preference={preference}
                  dlsLimit={dlsLimit}
                  pickMode={pickMode}
                  loading={solving}
                  onStartChange={setStartCity}
                  onGoalChange={setGoalCity}
                  onBatteryChange={setInitialBattery}
                  onAlgorithmChange={setAlgorithm}
                  onPreferenceChange={setPreference}
                  onDlsLimitChange={setDlsLimit}
                  onPickModeChange={setPickMode}
                  onSolve={handleSolve}
                />
              </div>

              <div className="lg:col-span-8">
                <CityMap
                  nodes={mapData?.nodes || []}
                  edges={mapData?.edges || []}
                  startCity={startCity}
                  goalCity={goalCity}
                  path={solveResult?.found ? solveResult.path : []}
                  pickMode={pickMode}
                  onSelectCity={handleSelectCityFromMap}
                />
              </div>
            </div>

            {solveResult?.selection_reason && (
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-200">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <span className="font-bold">
                    انتخاب هوشمند ({solveResult.algorithm.toUpperCase()}):{" "}
                  </span>
                  {solveResult.selection_reason}
                </div>
              </div>
            )}

            {solveResult && (
              <>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Clock className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                      هزینه کل مسیر
                    </div>
                    <div className="mt-2 font-mono text-xl font-bold text-amber-600 dark:text-amber-300">
                      {solveResult.found
                        ? `${solveResult.total_cost} دقیقه`
                        : solveResult.cutoff
                        ? "CUTOFF"
                        : "مسیر یافت نشد"}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <GitBranch className="h-4 w-4 text-sky-500 dark:text-sky-400" />
                      گره‌های گسترش‌یافته
                    </div>
                    <div className="mt-2 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">
                      {solveResult.expanded_nodes}
                      <span className="mr-1.5 text-xs font-normal text-zinc-400 dark:text-zinc-500">
                        / {solveResult.generated_nodes} تولیدی
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Activity className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                      زمان اجرای الگوریتم
                    </div>
                    <div className="mt-2 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      {solveResult.execution_time_ms} ms
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Cpu className="h-4 w-4 text-sky-500 dark:text-sky-400" />
                      الگوریتم / توقف شارژ
                    </div>
                    <div className="mt-2 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">
                      {solveResult.algorithm.toUpperCase()}
                      <span className="mr-2 text-xs font-normal text-sky-600 dark:text-sky-300">
                        ({chargesCount} بار شارژ)
                      </span>
                    </div>
                  </div>
                </div>

                {solveResult.found && <RouteTimeline path={solveResult.path} />}
                <SearchTreeView nodes={solveResult.search_tree} />
              </>
            )}
          </>
        ) : (
          <BenchmarkView
            data={benchmarkData}
            loading={benchmarking}
            isDark={isDark}
            onRunBenchmark={handleBenchmark}
          />
        )}
      </main>
    </div>
  );
}