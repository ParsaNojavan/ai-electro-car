from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field


AlgorithmChoice = Literal[
    "bfs", "dfs", "ucs", "dls", "ids", "greedy", "a_star", "auto"
]
PreferenceChoice = Literal["optimal", "fast", "low_memory"]


class SolveRequest(BaseModel):
    start_city: str = Field(default="N1", description="شناسه شهر مبدأ")
    goal_city: str = Field(default="N16", description="شناسه شهر مقصد")
    initial_battery: int = Field(default=100, ge=0, le=100, description="شارژ اولیه (۰ تا ۱۰۰)")
    algorithm: AlgorithmChoice = Field(default="auto", description="نام الگوریتم یا auto")
    dls_limit: int = Field(default=6, ge=1, le=25, description="محدودیت عمق برای DLS")
    preference: PreferenceChoice = Field(
        default="optimal",
        description="اولویت انتخاب در حالت auto (optimal | fast | low_memory)",
    )


class BenchmarkRequest(BaseModel):
    start_city: str = Field(default="N1")
    initial_battery: int = Field(default=100, ge=0, le=100)
    dls_limit: int = Field(default=6, ge=1, le=25)
    goals: Optional[List[str]] = Field(
        default=None,
        description="لیست ۳ شهر هدف دلخواه (در صورت خالی بودن از ۳ هدف پیش‌فرض استفاده می‌شود)",
    )


class SolveResponse(BaseModel):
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
    cutoff: bool
    selection_reason: Optional[str] = None