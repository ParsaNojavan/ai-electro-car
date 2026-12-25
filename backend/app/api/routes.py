from typing import Dict, List
from fastapi import APIRouter, HTTPException

from ..ai.algorithms.selector import (
    ALGORITHM_LABELS,
    ALL_ALGORITHMS,
    run_algorithm,
)
from ..ai.core.problem import EVRoutingProblem
from ..ai.data.map_graph import (
    ADJACENCY_LIST,
    BENCHMARK_GOALS,
    CHARGE_TIME_COST,
    CITIES,
    DEFAULT_INITIAL_BATTERY,
    DEFAULT_START_CITY,
    MAX_BATTERY,
    MAX_SPEED_KMH,
)
from .schemas import BenchmarkRequest, SolveRequest, SolveResponse


router = APIRouter(prefix="/api", tags=["EV Routing AI"])


@router.get("/map")
def get_map_data() -> Dict:
    """ارسال اطلاعات کامل گراف نقشه، مختصات شهرها، جاده‌ها و اهداف پیش‌فرض به فرانت‌اند."""
    nodes = [
        {
            "id": city.id,
            "name": city.name,
            "lat": city.lat,
            "lng": city.lng,
            "has_charger": city.has_charger,
        }
        for city in CITIES.values()
    ]

    # جلوگیری از تکرار یال‌های دوطرفه در ارسال به نقشه
    seen_pairs = set()
    edges: List[Dict] = []
    for u_id, road_list in ADJACENCY_LIST.items():
        for edge in road_list:
            pair = tuple(sorted((u_id, edge.target)))
            if pair in seen_pairs:
                continue
            seen_pairs.add(pair)
            edges.append({
                "source": u_id,
                "target": edge.target,
                "distance_km": edge.distance_km,
                "time_cost": edge.time_cost,
                "battery_cost": edge.battery_cost,
                "road_type": edge.road_type,
            })

    return {
        "nodes": nodes,
        "edges": edges,
        "defaults": {
            "start_city": DEFAULT_START_CITY,
            "initial_battery": DEFAULT_INITIAL_BATTERY,
            "max_battery": MAX_BATTERY,
            "charge_time_cost": CHARGE_TIME_COST,
            "max_speed_kmh": MAX_SPEED_KMH,
        },
        "benchmark_goals": BENCHMARK_GOALS,
        "algorithms": [
            {"id": algo, "label": ALGORITHM_LABELS[algo]} for algo in ALL_ALGORITHMS
        ],
    }


@router.post("/solve", response_model=SolveResponse)
def solve_route(payload: SolveRequest) -> Dict:
    """اجرای یک الگوریتم (یا حالت انتخاب هوشمند auto) بین مبدأ و مقصد انتخابی."""
    try:
        problem = EVRoutingProblem(
            start_city=payload.start_city,
            goal_city=payload.goal_city,
            initial_battery=payload.initial_battery,
        )
        result = run_algorithm(
            problem=problem,
            algorithm=payload.algorithm,
            dls_limit=payload.dls_limit,
            preference=payload.preference,
        )
        return result.to_dict()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/benchmark")
def run_benchmark(payload: BenchmarkRequest) -> Dict:
    """اجرای هم‌زمان هر ۷ الگوریتم روی ۳ حالت هدف متفاوت برای مقایسه و رسم نمودار."""
    if payload.goals:
        goal_list = [
            {"id": gid, "label": f"هدف: {CITIES[gid].name}"}
            for gid in payload.goals
            if gid in CITIES
        ]
        if len(goal_list) != len(payload.goals):
            raise HTTPException(status_code=400, detail="یکی از شناسه‌های هدف نامعتبر است.")
    else:
        goal_list = BENCHMARK_GOALS

    scenarios = []
    for goal in goal_list:
        try:
            problem = EVRoutingProblem(
                start_city=payload.start_city,
                goal_city=goal["id"],
                initial_battery=payload.initial_battery,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        results = []
        for algo in ALL_ALGORITHMS:
            res = run_algorithm(problem, algo, dls_limit=payload.dls_limit)
            charges = sum(1 for s in res.path if s["action"].startswith("CHARGE"))
            results.append({
                "algorithm": res.algorithm,
                "label": ALGORITHM_LABELS[res.algorithm],
                "found": res.found,
                "cutoff": res.cutoff,
                "total_cost": res.total_cost,
                "expanded_nodes": res.expanded_nodes,
                "generated_nodes": res.generated_nodes,
                "execution_time_ms": res.execution_time_ms,
                "charges_count": charges,
                "steps_count": max(0, len(res.path) - 1),
            })

        scenarios.append({
            "goal_id": goal["id"],
            "goal_label": goal["label"],
            "heuristic_from_start": problem.heuristic(problem.initial_state),
            "results": results,
        })

    return {
        "start_city": payload.start_city,
        "initial_battery": payload.initial_battery,
        "dls_limit": payload.dls_limit,
        "scenarios": scenarios,
    }