from collections import deque
import heapq
import time
from typing import Callable, Dict, List, Optional, Set, Tuple

from ..core.node import Node, State
from ..core.problem import EVRoutingProblem
from ..core.result import SearchResult
from ..core.tree_tracker import TreeTracker


def _build_result(
    algorithm: str,
    problem: EVRoutingProblem,
    goal_node: Optional[Node],
    expanded_nodes: int,
    tracker: TreeTracker,
    start_time: float,
    cutoff: bool = False,
    total_generated: Optional[int] = None,
) -> SearchResult:
    """ساخت خروجی استاندارد و یکسان برای همه ۷ الگوریتم."""
    elapsed_ms = round((time.perf_counter() - start_time) * 1000.0, 4)
    if goal_node is not None:
        tracker.mark_solution_path(goal_node)

    return SearchResult(
        algorithm=algorithm,
        start_city=problem.start_city,
        goal_city=problem.goal_city,
        found=goal_node is not None,
        path=goal_node.get_path() if goal_node else [],
        total_cost=round(goal_node.path_cost, 2) if goal_node else None,
        expanded_nodes=expanded_nodes,
        generated_nodes=(
            total_generated if total_generated is not None else len(tracker.nodes)
        ),
        execution_time_ms=elapsed_ms,
        search_tree=tracker.nodes,
        cutoff=cutoff,
    )


def _best_first_graph_search(
    problem: EVRoutingProblem,
    algorithm: str,
    eval_fn: Callable[[float, float], float],
    use_heuristic: bool,
    allow_frontier_update: bool,
) -> SearchResult:
    """
    موتور مشترک جستجوی گرافی اول-بهترین (Best-First Graph Search) با صف اولویت.
    - UCS    : f(n) = g(n)
    - Greedy : f(n) = h(n)
    - A*     : f(n) = g(n) + h(n)
    """
    start_time = time.perf_counter()
    tracker = TreeTracker()

    root_h = problem.heuristic(problem.initial_state) if use_heuristic else 0.0
    root = tracker.create_node(
        state=problem.initial_state,
        h_value=root_h if use_heuristic else None,
    )

    frontier: List[Tuple[float, Node]] = [(eval_fn(0.0, root_h), root)]
    best_g: Dict[State, float] = {root.state: 0.0}
    explored: Set[State] = set()
    expanded_nodes = 0

    while frontier:
        _, node = heapq.heappop(frontier)

        # جلوگیری از گسترش مجدد حالت‌های گسترش‌یافته یا ورودی‌های منسوخ در صف اولویت
        if node.state in explored:
            continue
        if allow_frontier_update and node.path_cost > best_g.get(node.state, float("inf")):
            continue

        # آزمایش هدف در لحظه انتخاب و خروج از صف اولویت (مطابق UCS و A*)
        if problem.is_goal(node.state):
            tracker.mark_expanded(node)
            expanded_nodes += 1
            return _build_result(algorithm, problem, node, expanded_nodes, tracker, start_time)

        explored.add(node.state)
        tracker.mark_expanded(node)
        expanded_nodes += 1

        for action, next_state, step_cost in problem.get_successors(node.state):
            if next_state in explored:
                continue

            new_g = node.path_cost + step_cost
            in_frontier = next_state in best_g

            # درج حالت جدید، یا جایگزینی در صف اولویت اگر مسیر ارزان‌تری یافت شد
            if (not in_frontier) or (allow_frontier_update and new_g < best_g[next_state]):
                best_g[next_state] = new_g
                h_val = problem.heuristic(next_state) if use_heuristic else 0.0
                child = tracker.create_node(
                    state=next_state,
                    parent=node,
                    action=action,
                    path_cost=new_g,
                    depth=node.depth + 1,
                    h_value=h_val if use_heuristic else None,
                )
                heapq.heappush(frontier, (eval_fn(new_g, h_val), child))

    return _build_result(algorithm, problem, None, expanded_nodes, tracker, start_time)


def bfs(problem: EVRoutingProblem) -> SearchResult:
    """جستجوی سطحی (Breadth-First Search) - صف FIFO و آزمایش هدف در لحظه تولید."""
    start_time = time.perf_counter()
    tracker = TreeTracker()
    root = tracker.create_node(problem.initial_state)

    if problem.is_goal(root.state):
        return _build_result("bfs", problem, root, 0, tracker, start_time)

    frontier: deque[Node] = deque([root])
    frontier_states: Set[State] = {root.state}
    explored: Set[State] = set()
    expanded_nodes = 0

    while frontier:
        node = frontier.popleft()
        frontier_states.discard(node.state)
        explored.add(node.state)
        tracker.mark_expanded(node)
        expanded_nodes += 1

        for action, next_state, step_cost in problem.get_successors(node.state):
            if next_state not in explored and next_state not in frontier_states:
                child = tracker.create_node(
                    state=next_state,
                    parent=node,
                    action=action,
                    path_cost=node.path_cost + step_cost,
                    depth=node.depth + 1,
                )
                if problem.is_goal(child.state):
                    return _build_result("bfs", problem, child, expanded_nodes, tracker, start_time)
                frontier.append(child)
                frontier_states.add(child.state)

    return _build_result("bfs", problem, None, expanded_nodes, tracker, start_time)


def dfs(problem: EVRoutingProblem) -> SearchResult:
    """جستجوی عمقی (Depth-First Search) - پشته LIFO با جلوگیری از حالات تکراری."""
    start_time = time.perf_counter()
    tracker = TreeTracker()
    root = tracker.create_node(problem.initial_state)

    frontier: List[Node] = [root]
    explored: Set[State] = set()
    expanded_nodes = 0

    while frontier:
        node = frontier.pop()
        if node.state in explored:
            continue

        if problem.is_goal(node.state):
            tracker.mark_expanded(node)
            expanded_nodes += 1
            return _build_result("dfs", problem, node, expanded_nodes, tracker, start_time)

        explored.add(node.state)
        tracker.mark_expanded(node)
        expanded_nodes += 1

        # معکوس کردن فرزندان تا هنگام pop از پشته، ترتیب الفبایی حفظ شود
        for action, next_state, step_cost in reversed(problem.get_successors(node.state)):
            if next_state not in explored:
                child = tracker.create_node(
                    state=next_state,
                    parent=node,
                    action=action,
                    path_cost=node.path_cost + step_cost,
                    depth=node.depth + 1,
                )
                frontier.append(child)

    return _build_result("dfs", problem, None, expanded_nodes, tracker, start_time)


def ucs(problem: EVRoutingProblem) -> SearchResult:
    """جستجوی هزینه یکنواخت (Uniform-Cost Search) با تابع ارزیابی f(n) = g(n)."""
    return _best_first_graph_search(
        problem=problem,
        algorithm="ucs",
        eval_fn=lambda g, _h: g,
        use_heuristic=False,
        allow_frontier_update=True,
    )


def _recursive_dls_core(
    problem: EVRoutingProblem,
    limit: int,
) -> Tuple[Optional[Node], bool, int, TreeTracker]:
    """هسته مشترک DLS بازگشتی (مورد استفاده در هر دو الگوریتم DLS و IDS)."""
    tracker = TreeTracker()
    root = tracker.create_node(problem.initial_state)
    expanded_nodes = 0

    def recursive_dls(
        node: Node,
        remaining_limit: int,
        path_states: Set[State],
    ) -> Tuple[Optional[Node], bool]:
        nonlocal expanded_nodes

        if problem.is_goal(node.state):
            return node, False
        if remaining_limit == 0:
            return None, True  # cutoff

        tracker.mark_expanded(node)
        expanded_nodes += 1
        cutoff_occurred = False

        for action, next_state, step_cost in problem.get_successors(node.state):
            # جلوگیری از دور روی مسیر فعلی بدون از دست دادن کامل بودن IDS
            if next_state in path_states:
                continue

            child = tracker.create_node(
                state=next_state,
                parent=node,
                action=action,
                path_cost=node.path_cost + step_cost,
                depth=node.depth + 1,
            )
            path_states.add(next_state)
            result_node, child_cutoff = recursive_dls(child, remaining_limit - 1, path_states)
            path_states.remove(next_state)

            if result_node is not None:
                return result_node, False
            if child_cutoff:
                cutoff_occurred = True

        return None, cutoff_occurred

    goal_node, cutoff = recursive_dls(root, limit, {root.state})
    return goal_node, cutoff, expanded_nodes, tracker


def dls(problem: EVRoutingProblem, limit: int = 8) -> SearchResult:
    """جستجوی عمقی محدود (Depth-Limited Search)."""
    start_time = time.perf_counter()
    goal_node, cutoff, expanded_nodes, tracker = _recursive_dls_core(problem, limit)
    return _build_result(
        algorithm="dls",
        problem=problem,
        goal_node=goal_node,
        expanded_nodes=expanded_nodes,
        tracker=tracker,
        start_time=start_time,
        cutoff=(goal_node is None and cutoff),
    )


def ids(problem: EVRoutingProblem, max_depth: int = 20) -> SearchResult:
    """جستجوی عمیق‌کننده تکراری (Iterative Deepening Search)."""
    start_time = time.perf_counter()
    total_expanded = 0
    total_generated = 0
    last_tracker = TreeTracker()

    for depth_limit in range(max_depth + 1):
        goal_node, cutoff, expanded, tracker = _recursive_dls_core(problem, depth_limit)
        total_expanded += expanded
        total_generated += len(tracker.nodes)
        last_tracker = tracker

        if goal_node is not None:
            return _build_result(
                algorithm="ids",
                problem=problem,
                goal_node=goal_node,
                expanded_nodes=total_expanded,
                tracker=tracker,
                start_time=start_time,
                total_generated=total_generated,
            )
        if not cutoff:
            break

    return _build_result(
        algorithm="ids",
        problem=problem,
        goal_node=None,
        expanded_nodes=total_expanded,
        tracker=last_tracker,
        start_time=start_time,
        total_generated=total_generated,
    )