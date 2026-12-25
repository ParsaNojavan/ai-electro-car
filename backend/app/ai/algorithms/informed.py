from ..core.problem import EVRoutingProblem
from ..core.result import SearchResult
from .uninformed import _best_first_graph_search


def greedy_best_first(problem: EVRoutingProblem) -> SearchResult:
    """جستجوی حریصانه (Greedy Best-First Search) با تابع ارزیابی f(n) = h(n)."""
    return _best_first_graph_search(
        problem=problem,
        algorithm="greedy",
        eval_fn=lambda _g, h: h,
        use_heuristic=True,
        allow_frontier_update=False,
    )


def a_star(problem: EVRoutingProblem) -> SearchResult:
    """جستجوی A* با تابع ارزیابی f(n) = g(n) + h(n)."""
    return _best_first_graph_search(
        problem=problem,
        algorithm="a_star",
        eval_fn=lambda g, h: g + h,
        use_heuristic=True,
        allow_frontier_update=True,
    )