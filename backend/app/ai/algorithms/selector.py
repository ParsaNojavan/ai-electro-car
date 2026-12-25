from typing import Dict, List, Tuple

from ..core.problem import EVRoutingProblem
from ..core.result import SearchResult
from .informed import a_star, greedy_best_first
from .uninformed import bfs, dfs, dls, ids, ucs


ALL_ALGORITHMS: List[str] = [
    "bfs",
    "dfs",
    "ucs",
    "dls",
    "ids",
    "greedy",
    "a_star",
]

ALGORITHM_LABELS: Dict[str, str] = {
    "bfs": "BFS (جستجوی سطحی)",
    "dfs": "DFS (جستجوی عمقی)",
    "ucs": "UCS (هزینه یکنواخت)",
    "dls": "DLS (عمقی محدود)",
    "ids": "IDS (عمیق‌کننده تکراری)",
    "greedy": "Greedy Best-First (حریصانه)",
    "a_star": "A* (جستجوی آگاهانه بهینه)",
}


def select_best_algorithm(
    problem: EVRoutingProblem,
    preference: str = "optimal",
) -> Tuple[str, str]:
    """
    انتخاب هوشمند بهترین الگوریتم بر اساس شرایط مسئله و اولویت کاربر:
      - optimal    : بهینه‌ترین مسیر از نظر زمان و شارژ (A*)
      - fast       : سریع‌ترین پاسخ با کمترین گره (Greedy)
      - low_memory : کمترین مصرف حافظه خطی O(bd) (IDS)
    """
    if preference == "fast":
        return (
            "greedy",
            "با اولویت سرعت پردازش، الگوریتم حریصانه (Greedy) انتخاب شد تا با تکیه بر هیوریستیک مستقیم‌ترین گره‌ها را به سمت مقصد گسترش دهد.",
        )

    if preference == "low_memory":
        return (
            "ids",
            "با اولویت مصرف حافظه خطی O(bd)، الگوریتم عمیق‌کننده تکراری (IDS) انتخاب شد که کامل بودن BFS را با حافظه کم DFS ترکیب می‌کند.",
        )

    h_start = problem.heuristic(problem.initial_state)
    return (
        "a_star",
        f"با توجه به هزینه‌های غیریکنواخت مسیرها، محدودیت باتری و سازگاری هیوریستیک (h={h_start} دقیقه)، الگوریتم A* برای تضمین مسیر بهینه با کمترین گسترش گره انتخاب شد.",
    )


def run_algorithm(
    problem: EVRoutingProblem,
    algorithm: str,
    dls_limit: int = 8,
    preference: str = "optimal",
) -> SearchResult:
    """نقطه ورود یکپارچه برای اجرای یکی از ۷ الگوریتم یا حالت هوشمند (auto)."""
    selection_reason = None
    chosen = algorithm.lower()

    if chosen == "auto":
        chosen, selection_reason = select_best_algorithm(problem, preference)

    runners = {
        "bfs": bfs,
        "dfs": dfs,
        "ucs": ucs,
        "dls": lambda p: dls(p, limit=dls_limit),
        "ids": ids,
        "greedy": greedy_best_first,
        "a_star": a_star,
    }

    if chosen not in runners:
        raise ValueError(f"الگوریتم نامعتبر است: {algorithm}")

    result = runners[chosen](problem)
    result.selection_reason = selection_reason
    return result