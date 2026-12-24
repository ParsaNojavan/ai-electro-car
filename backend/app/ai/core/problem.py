from typing import List, Tuple
from ..data.map_graph import (
    ADJACENCY_LIST,
    CHARGE_TIME_COST,
    CITIES,
    MAX_BATTERY,
    MAX_SPEED_KM_PER_MIN,
    haversine_km,
)
from .node import State


class EVRoutingProblem:

    def __init__(
        self,
        start_city: str,
        goal_city: str,
        initial_battery: int = MAX_BATTERY,
    ) -> None:
        if start_city not in CITIES:
            raise ValueError(f"شهر مبدأ نامعتبر است: {start_city}")
        if goal_city not in CITIES:
            raise ValueError(f"شهر مقصد نامعتبر است: {goal_city}")
        if not (0 <= initial_battery <= MAX_BATTERY):
            raise ValueError("شارژ اولیه باید بین 0 تا 100 باشد.")

        self.start_city = start_city
        self.goal_city = goal_city
        self.initial_state: State = (start_city, initial_battery)

    def is_goal(self, state: State) -> bool:
        city_id, battery = state
        return city_id == self.goal_city and battery >= 0

    def get_successors(self, state: State) -> List[Tuple[str, State, float]]:
        city_id, battery = state
        successors: List[Tuple[str, State, float]] = []

        for edge in ADJACENCY_LIST[city_id]:
            if battery >= edge.battery_cost:
                next_state: State = (edge.target, battery - edge.battery_cost)
                action = f"DRIVE({city_id}->{edge.target})"
                successors.append((action, next_state, edge.time_cost))

        if CITIES[city_id].has_charger and battery < MAX_BATTERY:
            next_state = (city_id, MAX_BATTERY)
            action = f"CHARGE({city_id})"
            successors.append((action, next_state, CHARGE_TIME_COST))

        return successors

    def heuristic(self, state: State) -> float:

        city_id, _ = state
        current = CITIES[city_id]
        goal = CITIES[self.goal_city]
        direct_km = haversine_km(current.lat, current.lng, goal.lat, goal.lng)
        return round(direct_km / MAX_SPEED_KM_PER_MIN, 2)