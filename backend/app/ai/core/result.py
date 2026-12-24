from dataclasses import dataclass, asdict
from typing import Dict, List, Optional


@dataclass
class SearchResult:
    algorithm: str
    start_city: str
    goal_city: str
    found: bool
    path: List[Dict]
    total_cost: Optional[float]
    expanded_nodes: int
    generated_nodes: int
    execution_time_ms: float
    search_tree: List[Dict]
    cutoff: bool = False
    selection_reason: Optional[str] = None

    def to_dict(self) -> Dict:
        return asdict(self)