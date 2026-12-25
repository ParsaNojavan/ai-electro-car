import csv
from pathlib import Path
from typing import Dict, List

import matplotlib.pyplot as plt

from app.ai.algorithms.selector import ALL_ALGORITHMS, run_algorithm
from app.ai.core.problem import EVRoutingProblem
from app.ai.data.map_graph import (
    BENCHMARK_GOALS,
    DEFAULT_INITIAL_BATTERY,
    DEFAULT_START_CITY,
)

OUTPUT_DIR = Path(__file__).parent / "outputs"
DLS_LIMIT = 6


def run_all_experiments() -> List[Dict]:
    rows: List[Dict] = []
    for idx, goal in enumerate(BENCHMARK_GOALS, start=1):
        problem = EVRoutingProblem(
            start_city=DEFAULT_START_CITY,
            goal_city=goal["id"],
            initial_battery=DEFAULT_INITIAL_BATTERY,
        )
        for algo in ALL_ALGORITHMS:
            res = run_algorithm(problem, algo, dls_limit=DLS_LIMIT)
            charges = sum(1 for step in res.path if step["action"].startswith("CHARGE"))
            rows.append({
                "goal_index": f"Goal {idx} ({goal['id']})",
                "goal_id": goal["id"],
                "algorithm": algo.upper(),
                "found": res.found,
                "cutoff": res.cutoff,
                "total_cost_min": res.total_cost if res.total_cost is not None else "",
                "expanded_nodes": res.expanded_nodes,
                "generated_nodes": res.generated_nodes,
                "execution_time_ms": res.execution_time_ms,
                "charges": charges,
            })
    return rows


def save_csv(rows: List[Dict]) -> Path:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    csv_path = OUTPUT_DIR / "benchmark_results.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    return csv_path


def plot_grouped_metric(
    rows: List[Dict],
    metric_key: str,
    ylabel: str,
    title: str,
    filename: str,
) -> Path:
    goals = [f"Goal {i} ({g['id']})" for i, g in enumerate(BENCHMARK_GOALS, start=1)]
    algos = [a.upper() for a in ALL_ALGORITHMS]

    x_positions = list(range(len(algos)))
    bar_width = 0.25
    colors = ["#2563EB", "#10B981", "#F59E0B"]

    fig, ax = plt.subplots(figsize=(11, 5.5), dpi=150)

    for g_idx, goal_name in enumerate(goals):
        values = [
            next(
                r[metric_key]
                for r in rows
                if r["goal_index"] == goal_name and r["algorithm"] == algo
            )
            for algo in algos
        ]
        offsets = [x + (g_idx - 1) * bar_width for x in x_positions]
        bars = ax.bar(offsets, values, width=bar_width, label=goal_name, color=colors[g_idx])
        ax.bar_label(bars, fmt="%.2f" if "time" in metric_key else "%d", padding=3, fontsize=7.5)

    ax.set_xticks(x_positions)
    ax.set_xticklabels(algos, fontsize=10, fontweight="bold")
    ax.set_ylabel(ylabel, fontsize=11)
    ax.set_title(title, fontsize=13, fontweight="bold", pad=12)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    ax.legend()

    plt.tight_layout()
    out_path = OUTPUT_DIR / filename
    plt.savefig(out_path)
    plt.close(fig)
    return out_path


def main() -> None:
    rows = run_all_experiments()
    csv_path = save_csv(rows)
    time_chart = plot_grouped_metric(
        rows=rows,
        metric_key="execution_time_ms",
        ylabel="Execution Time (ms)",
        title="Execution Time Comparison Across 3 Goal States",
        filename="execution_time_comparison.png",
    )
    nodes_chart = plot_grouped_metric(
        rows=rows,
        metric_key="expanded_nodes",
        ylabel="Expanded Nodes",
        title="Expanded Nodes Comparison Across 3 Goal States",
        filename="expanded_nodes_comparison.png",
    )

    print(f"✓ CSV saved:        {csv_path}")
    print(f"✓ Time chart saved: {time_chart}")
    print(f"✓ Node chart saved: {nodes_chart}")


if __name__ == "__main__":
    main()