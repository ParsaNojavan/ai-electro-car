from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple
from ..data.map_graph import CITIES

State = Tuple[str, int]


@dataclass
class Node:
    state: State
    parent: Optional[Node] = None
    action: Optional[str] = None
    path_cost: float = 0.0
    depth: int = 0
    node_id: int = 0

    def get_path(self) -> List[Dict]:

        steps: List[Dict] = []
        current: Optional[Node] = self
        while current is not None:
            city = CITIES[current.state[0]]
            steps.append({
                "city_id": city.id,
                "city_name": city.name,
                "lat": city.lat,
                "lng": city.lng,
                "battery": current.state[1],
                "action": current.action or "START",
                "g": round(current.path_cost, 2),
                "depth": current.depth,
            })
            current = current.parent
        steps.reverse()
        return steps

    def __lt__(self, other: Node) -> bool:
        return self.node_id < other.node_id