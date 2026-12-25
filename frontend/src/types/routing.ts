export type AlgorithmChoice =
  | "bfs"
  | "dfs"
  | "ucs"
  | "dls"
  | "ids"
  | "greedy"
  | "a_star"
  | "auto";

export type PreferenceChoice = "optimal" | "fast" | "low_memory";

export interface CityNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  has_charger: boolean;
}

export interface RoadEdge {
  source: string;
  target: string;
  distance_km: number;
  time_cost: number;
  battery_cost: number;
  road_type: "expressway" | "avenue" | "traffic";
}

export interface MapDataResponse {
  nodes: CityNode[];
  edges: RoadEdge[];
  defaults: {
    start_city: string;
    initial_battery: number;
    max_battery: number;
    charge_time_cost: number;
    max_speed_kmh: number;
  };
  benchmark_goals: { id: string; label: string }[];
  algorithms: { id: string; label: string }[];
}

export interface PathStep {
  city_id: string;
  city_name: string;
  lat: number;
  lng: number;
  battery: number;
  action: string;
  g: number;
  depth: number;
}

export interface SearchTreeNode {
  id: number;
  parent_id: number | null;
  city: string;
  battery: number;
  action: string;
  g: number;
  h: number | null;
  f: number | null;
  depth: number;
  expanded: boolean;
  on_solution_path: boolean;
}

export interface SolveRequest {
  start_city: string;
  goal_city: string;
  initial_battery: number;
  algorithm: AlgorithmChoice;
  dls_limit: number;
  preference: PreferenceChoice;
}

export interface SolveResponse {
  algorithm: string;
  start_city: string;
  goal_city: string;
  found: boolean;
  path: PathStep[];
  total_cost: number | null;
  expanded_nodes: number;
  generated_nodes: number;
  execution_time_ms: number;
  search_tree: SearchTreeNode[];
  cutoff: boolean;
  selection_reason: string | null;
}

export interface BenchmarkAlgoResult {
  algorithm: string;
  label: string;
  found: boolean;
  cutoff: boolean;
  total_cost: number | null;
  expanded_nodes: number;
  generated_nodes: number;
  execution_time_ms: number;
  charges_count: number;
  steps_count: number;
}

export interface BenchmarkScenario {
  goal_id: string;
  goal_label: string;
  heuristic_from_start: number;
  results: BenchmarkAlgoResult[];
}

export interface BenchmarkResponse {
  start_city: string;
  initial_battery: number;
  dls_limit: number;
  scenarios: BenchmarkScenario[];
}