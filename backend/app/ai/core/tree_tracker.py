from typing import Dict, List, Optional
from .node import Node, State


class TreeTracker:

    def __init__(self) -> None:
        self._counter: int = 0
        self.nodes: List[Dict] = []

    def create_node(
        self,
        state: State,
        parent: Optional[Node] = None,
        action: Optional[str] = None,
        path_cost: float = 0.0,
        depth: int = 0,
        h_value: Optional[float] = None,
    ) -> Node:
        self._counter += 1
        node = Node(
            state=state,
            parent=parent,
            action=action,
            path_cost=path_cost,
            depth=depth,
            node_id=self._counter,
        )
        f_value = round(path_cost + h_value, 2) if h_value is not None else None
        self.nodes.append({
            "id": node.node_id,
            "parent_id": parent.node_id if parent else None,
            "city": state[0],
            "battery": state[1],
            "action": action or "START",
            "g": round(path_cost, 2),
            "h": round(h_value, 2) if h_value is not None else None,
            "f": f_value,
            "depth": depth,
            "expanded": False,
            "on_solution_path": False,
        })
        return node

    def mark_expanded(self, node: Node) -> None:
        self.nodes[node.node_id - 1]["expanded"] = True

    def mark_solution_path(self, goal_node: Optional[Node]) -> None:
        current = goal_node
        while current is not None:
            self.nodes[current.node_id - 1]["on_solution_path"] = True
            current = current.parent