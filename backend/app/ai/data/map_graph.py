from dataclasses import dataclass
import math
from typing import Dict, List


MAX_SPEED_KMH: float = 80.0
MAX_SPEED_KM_PER_MIN: float = MAX_SPEED_KMH / 60.0
MAX_BATTERY: int = 100
CHARGE_TIME_COST: float = 8.0

@dataclass(frozen=True)
class CityNode:
    id: str
    name: str
    lat: float
    lng: float
    has_charger: bool = False


@dataclass(frozen=True)
class RoadEdge:
    target: str
    distance_km: float
    time_cost: float
    battery_cost: int
    road_type: str


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:

    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lam = math.radians(lng2 - lng1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lam / 2) ** 2
    )
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _build_edge(
    u: CityNode,
    v: CityNode,
    road_factor: float,
    speed_kmh: float,
    battery_cost: int,
    road_type: str,
) -> RoadEdge:

    direct_km = haversine_km(u.lat, u.lng, v.lat, v.lng)
    distance_km = round(direct_km * road_factor, 2)
    time_cost = round(distance_km / (speed_kmh / 60.0), 2)
    return RoadEdge(
        target=v.id,
        distance_km=distance_km,
        time_cost=time_cost,
        battery_cost=battery_cost,
        road_type=road_type,
    )


CITIES: Dict[str, CityNode] = {
    "N1":  CityNode("N1",  "راه‌آهن (مبدأ)",         38.0715, 46.2355, has_charger=False),
    "N2":  CityNode("N2",  "میدان آذربایجان",        38.0975, 46.2450, has_charger=False),
    "N3":  CityNode("N3",  "نصف‌راه",                38.0745, 46.2630, has_charger=False),
    "N4":  CityNode("N4",  "لاله (ایستگاه شارژ)",    38.0495, 46.2560, has_charger=True),
    "N5":  CityNode("N5",  "میدان ساعت (هدف ۱)",     38.0738, 46.2965, has_charger=False),
    "N6":  CityNode("N6",  "چایکنار (ایستگاه شارژ)", 38.0940, 46.2910, has_charger=True),
    "N7":  CityNode("N7",  "منظریه",                 38.0535, 46.2920, has_charger=False),
    "N8":  CityNode("N8",  "آبرسان",                 38.0680, 46.3270, has_charger=False),
    "N9":  CityNode("N9",  "فهمیده (ایستگاه شارژ)",  38.0920, 46.3320, has_charger=True),
    "N10": CityNode("N10", "زعفرانیه",               38.0450, 46.3260, has_charger=False),
    "N11": CityNode("N11", "ولیعصر (هدف ۲)",         38.0675, 46.3610, has_charger=False),
    "N12": CityNode("N12", "رشدیه (ایستگاه شارژ)",   38.1010, 46.3670, has_charger=True),
    "N13": CityNode("N13", "باغمیشه",                38.0840, 46.3690, has_charger=False),
    "N14": CityNode("N14", "یاغچیان",                38.0375, 46.3570, has_charger=False),
    "N15": CityNode("N15", "ائل‌گلی (ایستگاه شارژ)", 38.0270, 46.3655, has_charger=True),
    "N16": CityNode("N16", "میدان بسیج (هدف ۳)",     38.0565, 46.3960, has_charger=False),
}



_RAW_ROADS = [

    ("N1",  "N2",  1.10, 75, 35, "expressway"),
    ("N1",  "N3",  1.30, 28, 35, "traffic"),
    ("N1",  "N4",  1.15, 60, 35, "avenue"),
    ("N2",  "N6",  1.08, 78, 35, "expressway"),
    ("N2",  "N3",  1.20, 45, 30, "avenue"),
    ("N3",  "N5",  1.30, 28, 35, "traffic"),
    ("N3",  "N4",  1.15, 50, 30, "avenue"),
    ("N4",  "N7",  1.12, 68, 30, "expressway"),
    ("N6",  "N5",  1.10, 72, 25, "expressway"),

    ("N5",  "N7",  1.20, 45, 25, "avenue"),
    ("N5",  "N8",  1.25, 35, 35, "traffic"),
    ("N6",  "N9",  1.10, 75, 40, "expressway"),
    ("N7",  "N8",  1.18, 55, 30, "avenue"),
    ("N7",  "N10", 1.12, 70, 25, "expressway"),
    ("N8",  "N9",  1.18, 50, 25, "avenue"),
    ("N8",  "N10", 1.15, 55, 25, "avenue"),

    ("N8",  "N11", 1.22, 40, 35, "traffic"),
    ("N9",  "N12", 1.10, 76, 30, "expressway"),
    ("N9",  "N13", 1.15, 60, 35, "avenue"),
    ("N10", "N11", 1.18, 58, 35, "avenue"),
    ("N10", "N14", 1.12, 70, 25, "expressway"),
    ("N11", "N13", 1.15, 55, 25, "avenue"),
    ("N11", "N14", 1.20, 48, 30, "avenue"),
    ("N11", "N16", 1.25, 42, 40, "traffic"),
    ("N12", "N13", 1.12, 65, 20, "avenue"),
    ("N13", "N16", 1.10, 75, 40, "expressway"),
    ("N14", "N15", 1.12, 65, 20, "avenue"),
    ("N15", "N16", 1.10, 78, 40, "expressway"),
]


def build_adjacency_list() -> Dict[str, List[RoadEdge]]:
    adj: Dict[str, List[RoadEdge]] = {cid: [] for cid in CITIES}
    for u_id, v_id, r_factor, speed, bat, r_type in _RAW_ROADS:
        u, v = CITIES[u_id], CITIES[v_id]
        adj[u_id].append(_build_edge(u, v, r_factor, speed, bat, r_type))
        adj[v_id].append(_build_edge(v, u, r_factor, speed, bat, r_type))

    for cid in adj:
        adj[cid].sort(key=lambda e: e.target)
    return adj


ADJACENCY_LIST: Dict[str, List[RoadEdge]] = build_adjacency_list()

DEFAULT_START_CITY: str = "N1"
DEFAULT_INITIAL_BATTERY: int = 100

BENCHMARK_GOALS: List[Dict[str, str]] = [
    {"id": "N5",  "label": "هدف ۱: میدان ساعت (نزدیک - بدون شارژ)"},
    {"id": "N11", "label": "هدف ۲: ولیعصر (متوسط - نیازمند ۱ شارژ)"},
    {"id": "N16", "label": "هدف ۳: میدان بسیج (دور - نیازمند ۲ شارژ)"},
]