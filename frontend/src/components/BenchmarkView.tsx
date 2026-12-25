"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Play } from "lucide-react";
import { BenchmarkResponse } from "@/types/routing";

interface BenchmarkViewProps {
  data: BenchmarkResponse | null;
  loading: boolean;
  isDark: boolean;
  onRunBenchmark: () => void;
}

export default function BenchmarkView({
  data,
  loading,
  isDark,
  onRunBenchmark,
}: BenchmarkViewProps) {
  const { timeData, nodesData, goalKeys } = useMemo(() => {
    if (!data || data.scenarios.length === 0) {
      return { timeData: [], nodesData: [], goalKeys: [] as string[] };
    }

    const keys = data.scenarios.map((s, i) => `هدف ${i + 1} (${s.goal_id})`);
    const algos = data.scenarios[0].results.map((r) => r.algorithm);

    const tData = algos.map((algo) => {
      const row: Record<string, string | number> = {
        algorithm: algo.toUpperCase(),
      };
      data.scenarios.forEach((sc, idx) => {
        const found = sc.results.find((r) => r.algorithm === algo);
        row[keys[idx]] = found ? found.execution_time_ms : 0;
      });
      return row;
    });

    const nData = algos.map((algo) => {
      const row: Record<string, string | number> = {
        algorithm: algo.toUpperCase(),
      };
      data.scenarios.forEach((sc, idx) => {
        const found = sc.results.find((r) => r.algorithm === algo);
        row[keys[idx]] = found ? found.expanded_nodes : 0;
      });
      return row;
    });

    return { timeData: tData, nodesData: nData, goalKeys: keys };
  }, [data]);

  const colors = ["#0ea5e9", "#10b981", "#f59e0b"];
  const gridStroke = isDark ? "#27272a" : "#e4e4e7";
  const axisStroke = isDark ? "#a1a1aa" : "#52525b";
  const tooltipStyle = {
    backgroundColor: isDark ? "#18181b" : "#ffffff",
    borderColor: isDark ? "#27272a" : "#e4e4e7",
    color: isDark ? "#f4f4f5" : "#18181b",
    borderRadius: "10px",
    fontSize: "12px",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
            <BarChart3 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
            بنچمارک و تحلیل ۲۱ اجرا (۷ الگوریتم × ۳ حالت هدف)
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            مقایسه منصفانه با حالت شروع و شارژ اولیه یکسان برای ارزیابی زمان اجرا، تعداد گره‌های گسترش‌یافته و هزینه مسیر
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRunBenchmark}
          className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 dark:text-zinc-950 dark:hover:bg-emerald-400 disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          {loading ? "در حال اجرا..." : "اجرای بنچمارک کامل"}
        </button>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
              <h3 className="mb-4 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                مقایسه تعداد گره‌های گسترش‌یافته در ۳ حالت هدف
              </h3>
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={nodesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="algorithm" stroke={axisStroke} fontSize={11} />
                    <YAxis stroke={axisStroke} fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    {goalKeys.map((k, idx) => (
                      <Bar
                        key={k}
                        dataKey={k}
                        fill={colors[idx % 3]}
                        radius={[4, 4, 0, 0]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
              <h3 className="mb-4 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                مقایسه زمان اجرا (میلی‌ثانیه) در ۳ حالت هدف
              </h3>
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="algorithm" stroke={axisStroke} fontSize={11} />
                    <YAxis stroke={axisStroke} fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    {goalKeys.map((k, idx) => (
                      <Bar
                        key={k}
                        dataKey={k}
                        fill={colors[idx % 3]}
                        radius={[4, 4, 0, 0]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {data.scenarios.map((sc) => (
              <div
                key={sc.goal_id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {sc.goal_label}
                  </h3>
                  <span className="rounded-lg bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-700 dark:bg-zinc-800 dark:text-sky-300">
                    هیوریستیک از مبدأ: h = {sc.heuristic_from_start} دقیقه
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950/70 dark:text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">الگوریتم</th>
                        <th className="px-4 py-3">وضعیت</th>
                        <th className="px-4 py-3">هزینه مسیر (دقیقه)</th>
                        <th className="px-4 py-3">گره گسترش‌یافته</th>
                        <th className="px-4 py-3">زمان اجرا (ms)</th>
                        <th className="px-4 py-3">تعداد شارژ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/70">
                      {sc.results.map((r) => (
                        <tr
                          key={r.algorithm}
                          className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/40 ${
                            r.algorithm === "a_star" ? "bg-emerald-500/5" : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                            {r.label}
                          </td>
                          <td className="px-4 py-3">
                            {r.found ? (
                              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                                یافت شد
                              </span>
                            ) : (
                              <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[11px] text-rose-700 dark:text-rose-300">
                                {r.cutoff ? "CUTOFF" : "ناموفق"}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-amber-600 dark:text-amber-300">
                            {r.total_cost !== null ? r.total_cost : "—"}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-800 dark:text-zinc-200">
                            {r.expanded_nodes}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-600 dark:text-zinc-300">
                            {r.execution_time_ms}
                          </td>
                          <td className="px-4 py-3 font-mono text-sky-600 dark:text-sky-300">
                            {r.charges_count}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}