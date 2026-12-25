<div align="center">

<!-- Animated Typing Subtitle -->
<a href="https://github.com/ParsaNojavan/electro-car">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=18&duration=3200&pause=900&color=10B981&center=true&vCenter=true&width=760&lines=7+Search+Algorithms+Built+From+Scratch+(Zero+AI+Libraries);Real-Time+EV+Animation+on+Interactive+City+Map;Admissible+%26+Consistent+Haversine+Relaxation+Heuristic;21-Run+Benchmark+Suite+%2B+Interactive+Search+Tree+Explorer" alt="Typing SVG" />
</a>

<br/>

<!-- Tech Stack Badges (Proxied via GitHub Camo) -->
<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Pydantic-E92063?style=for-the-badge&logo=pydantic&logoColor=white" alt="Pydantic" />
  <img src="https://img.shields.io/badge/Next.js-09090B?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white" alt="OpenStreetMap" />
  <img src="https://img.shields.io/badge/Matplotlib-11557C?style=for-the-badge&logo=plotly&logoColor=white" alt="Matplotlib" />
  <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
</p>

<!-- Quick Navigation -->
<p align="center">
  <a href="#-key-features"><b>Features</b></a> •
  <a href="#-problem-formulation"><b>AI Formulation</b></a> •
  <a href="#-implemented-algorithms"><b>Algorithms</b></a> •
  <a href="#-benchmark-results"><b>Benchmarks</b></a> •
  <a href="#-architecture--api"><b>Architecture</b></a> •
  <a href="#-quick-start"><b>Quick Start</b></a>
</p>

</div>

---

## ⚡ Overview

**EV Routing AI** is a full-stack Artificial Intelligence simulation and benchmarking platform for **Electric Vehicle (EV) routing under battery constraints**. Every search algorithm is implemented **from scratch in pure Python** (using only `collections.deque` and `heapq`), served via a **FastAPI** backend, and visualized on a real-world **OpenStreetMap + Leaflet** city network in **Next.js**.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🗺️ Live City Map & EV Animation</h3>
      <ul>
        <li><b>16 Real-World Urban Nodes</b> & <b>28 Bidirectional Roads</b> (Expressway, Avenue, Traffic).</li>
        <li><b>5 Fast-Charging Stations</b> with live charge-pulse visual feedback.</li>
        <li>Smooth animated EV icon with dynamic bearing rotation, live battery drain HUD, and playback speed controls (<code>0.5x</code> / <code>1x</code> / <code>2x</code>).</li>
        <li>Interactive <b>click-on-map</b> origin & destination picking.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🧠 AI Engine & Analytics</h3>
      <ul>
        <li><b>7 Core Algorithms:</b> 5 Uninformed (<code>BFS</code>, <code>DFS</code>, <code>UCS</code>, <code>DLS</code>, <code>IDS</code>) + 2 Informed (<code>Greedy</code>, <code>A*</code>).</li>
        <li><b>Smart Auto Selector:</b> Picks the ideal algorithm based on user priority (<code>Optimal</code>, <code>Fast</code>, <code>Low Memory</code>) with scientific justification.</li>
        <li><b>Interactive Search Tree:</b> Full hierarchy showing <code>g(n)</code>, <code>h(n)</code>, <code>f(n)</code>, battery state, and solution-path filtering.</li>
        <li><b>Dark / Light Studio UI:</b> Synchronized theme across components, charts, and map tiles.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📐 Problem Formulation

| Component | Formal Definition |
| :--- | :--- |
| **State Space** | $S = (\text{city\_id},\ \text{battery\_level})$ where $\text{battery\_level} \in [0, 100]$ |
| **Initial State** | $(\text{start\_city},\ \text{initial\_battery})$ — dynamically selectable by user |
| **Goal Test** | $\text{city\_id} == \text{goal\_city} \ \land \ \text{battery\_level} \ge 0$ |
| **Actions** | `DRIVE(u -> v)` if $\text{battery} \ge \text{cost}_{\text{bat}}(u,v)$ &nbsp;\|&nbsp; `CHARGE(u)` if `has_charger(u)` and $\text{battery} < 100$ |
| **Step Cost** | Travel time in minutes (weighted by road type & speed) or `8.0 min` for fast charging |

<details>
<summary><b>🔬 Heuristic Function & Admissibility / Consistency Proof (Click to expand)</b></summary>
<br/>

Using the **Relaxation Method** (removing battery constraints, traffic delays, and road curvature), the general goal-independent heuristic is defined as:

$$h(u, b) = \frac{d_{\text{Haversine}}(u, g)}{V_{\max}}$$

where $V_{\max} = 80\text{ km/h}$ ($1.333\text{ km/min}$).

- **Admissible:** For every road edge $(u, v)$, $\text{distance}(u, v) \ge d_{\text{Haversine}}(u, v)$ and $v_{\text{road}} \le V_{\max}$, therefore $h(n) \le h^*(n)$.
- **Consistent (Monotonic):** By the triangle inequality on great-circle distances, $h(u) \le c(u, v) + h(v)$ holds for every edge, guaranteeing **optimality of Graph-Search $A^*$**.

</details>

---

## 🧩 Implemented Algorithms

| Algorithm | Category | Data Structure | Evaluation $f(n)$ | Complete | Optimal |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **BFS** | Uninformed | FIFO Queue (`deque`) | Depth | ✅ | ❌ *(non-unit cost)* |
| **DFS** | Uninformed | LIFO Stack (`list`) | Depth | ✅ *(graph)* | ❌ |
| **UCS** | Uninformed | Priority Queue (`heapq`) | $g(n)$ | ✅ | ✅ |
| **DLS** | Uninformed | Recursive + Path Check | Limit $l$ | ❌ *(cutoff)* | ❌ |
| **IDS** | Uninformed | Iterative DLS | Depth $0 \to d$ | ✅ | ❌ *(non-unit cost)* |
| **Greedy** | Informed | Priority Queue (`heapq`) | $h(n)$ | ✅ *(graph)* | ❌ |
| **A\*** | Informed | Priority Queue (`heapq`) | $g(n) + h(n)$ | ✅ | ✅ |

> **Zero Code Duplication:** `UCS`, `Greedy`, and `A*` share a unified `_best_first_graph_search` engine; `DLS` and `IDS` share `_recursive_dls_core`; and all 7 algorithms log search trees through a single `TreeTracker` service.

---

## 📊 Benchmark Results

The benchmark evaluates all **7 algorithms across 3 progressive goal states** (`21 total runs`) from `N1` with `100%` initial battery (`DLS limit = 6`):

- **Goal 1 (`N5`):** Short distance — **0 charges required**
- **Goal 2 (`N11`):** Medium distance — **1 charge required**
- **Goal 3 (`N16`):** Long distance — **2 charges required**

<div align="center">

| Metric | Key Insight from Experiments |
| :--- | :--- |
| **Optimality** | Both **A\*** and **UCS** consistently find the exact minimum-time path across all 3 goals, while **BFS** gets trapped by fewer-hop congested roads. |
| **Efficiency** | **A\*** expands significantly fewer nodes than **UCS** (`~25%–45%` reduction) thanks to the consistent Haversine heuristic. |
| **Speed vs Quality** | **Greedy** expands the fewest nodes overall but yields suboptimal routes (`+35%` to `+50%` higher travel time). |
| **Completeness** | **DLS** hits `CUTOFF` on the distant goal (`N16`), whereas **IDS** recovers completeness at the cost of higher node re-expansion. |

</div>

Running `python3 benchmark.py` automatically exports `backend/outputs/benchmark_results.csv` and generates publication-ready comparison charts:

- `backend/outputs/expanded_nodes_comparison.png`
- `backend/outputs/execution_time_comparison.png`

---

## 🏗️ Architecture & API

<details>
<summary><b>📂 Project Structure (Click to expand)</b></summary>

```text
electro-car/
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI entry point & CORS config
│   │   ├── api/
│   │   │   ├── schemas.py              # Pydantic request/response contracts
│   │   │   └── routes.py               # /api/map, /api/solve, /api/benchmark
│   │   └── ai/
│   │       ├── data/map_graph.py       # 16 city nodes, 28 roads, Haversine math
│   │       ├── core/                   # Node, EVRoutingProblem, TreeTracker, SearchResult
│   │       └── algorithms/             # uninformed.py, informed.py, selector.py (Auto)
│   ├── benchmark.py                    # 21-run CLI benchmark & Matplotlib charts
│   ├── outputs/                        # Generated CSV & PNG benchmark reports
│   └── requirements.txt
└── frontend/
    └── src/
        ├── app/                        # Next.js App Router (layout, globals, dashboard)
        ├── lib/api.ts                  # Typed FastAPI client
        ├── types/routing.ts            # Shared TypeScript interfaces
        └── components/                 # CityMap, ControlPanel, CustomSelect,
                                        # RouteTimeline, SearchTreeView, BenchmarkView
