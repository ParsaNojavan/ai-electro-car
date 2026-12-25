"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { BatteryCharging, Gauge, Play, RotateCcw, Pause } from "lucide-react";
import { CityNode, PathStep, RoadEdge } from "@/types/routing";

interface CityMapProps {
    nodes: CityNode[];
    edges: RoadEdge[];
    startCity: string;
    goalCity: string;
    path: PathStep[];
    pickMode: "none" | "start" | "goal";
    onSelectCity: (cityId: string) => void;
}

function getBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const y = Math.sin(((lng2 - lng1) * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
    const x =
        Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
        Math.sin((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.cos(((lng2 - lng1) * Math.PI) / 180);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function createCarIcon(angle: number, isCharging: boolean): L.DivIcon {
    return L.divIcon({
        className: "",
        iconSize: [52, 52],
        iconAnchor: [26, 26],
        html: `
      <div style="position:relative;width:52px;height:52px;display:flex;align-items:center;justify-content:center;">
        ${isCharging
                ? `<div class="ev-charge-pulse" style="position:absolute;inset:4px;border-radius:9999px;border:2.5px solid #38bdf8;background:rgba(56,189,248,0.22);"></div>`
                : ""
            }
        <div style="transform:rotate(${angle}deg);transition:transform 0.1s linear;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.45));">
          <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
            <defs>
              <linearGradient id="carBody" x1="24" y1="8" x2="24" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#34d399"/>
                <stop offset="55%" stop-color="#10b981"/>
                <stop offset="100%" stop-color="#047857"/>
              </linearGradient>
              <linearGradient id="headlightBeam" x1="24" y1="0" x2="24" y2="12" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fef08a" stop-opacity="0"/>
                <stop offset="100%" stop-color="#fef08a" stop-opacity="0.55"/>
              </linearGradient>
            </defs>

            <!-- نور چراغ‌های جلو -->
            ${!isCharging
                ? `<path d="M13 11 L9 1 L21 1 L19 11 Z" fill="url(#headlightBeam)"/>
                   <path d="M29 11 L27 1 L39 1 L35 11 Z" fill="url(#headlightBeam)"/>`
                : ""
            }

            <!-- آینه‌های بغل -->
            <rect x="10.5" y="19" width="3.5" height="2.2" rx="1" fill="#065f46"/>
            <rect x="34" y="19" width="3.5" height="2.2" rx="1" fill="#065f46"/>

            <!-- بدنه اصلی آیرودینامیک -->
            <path d="M14.5 14C14.5 10.2 18.2 8.5 24 8.5C29.8 8.5 33.5 10.2 33.5 14V37.5C33.5 41 30.8 43 24 43C17.2 43 14.5 41 14.5 37.5V14Z"
                  fill="url(#carBody)" stroke="#ecfdf5" stroke-width="1.3"/>

            <!-- شیشه جلو و سقف پانوراما -->
            <path d="M17.2 17.8C17.2 15.8 19.8 14.8 24 14.8C28.2 14.8 30.8 15.8 30.8 17.8L29.8 34.5C29.8 36.2 27.6 37 24 37C20.4 37 18.2 36.2 18.2 34.5L17.2 17.8Z"
                  fill="#09090b" fill-opacity="0.82"/>
            <!-- بازتاب نور روی سقف شیشه‌ای -->
            <path d="M19.5 18.5C21 17.2 27 17.2 28.5 18.5" stroke="#a7f3d0" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>

            <!-- چراغ‌های جلو LED -->
            <rect x="16" y="9.8" width="4.5" height="1.8" rx="0.9" fill="#fef08a"/>
            <rect x="27.5" y="9.8" width="4.5" height="1.8" rx="0.9" fill="#fef08a"/>

            <!-- چراغ‌های عقب قرمز -->
            <rect x="16.5" y="40.6" width="5" height="1.6" rx="0.8" fill="#fb7185"/>
            <rect x="26.5" y="40.6" width="5" height="1.6" rx="0.8" fill="#fb7185"/>
          </svg>
        </div>
      </div>
    `,
    });
}
export default function CityMap({
    nodes,
    edges,
    startCity,
    goalCity,
    path,
    pickMode,
    onSelectCity,
}: CityMapProps) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
    const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);
    const carMarkerRef = useRef<L.Marker | null>(null);
    const animFrameRef = useRef<number | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState<number>(1);
    const [liveBattery, setLiveBattery] = useState<number | null>(null);
    const [liveStatus, setLiveStatus] = useState<string>("آماده حرکت");
    const [progressIdx, setProgressIdx] = useState<number>(0);

    // ۱. مقداردهی اولیه نقشه Leaflet
    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) return;

        const map = L.map(mapContainerRef.current, {
            center: [38.068, 46.315],
            zoom: 12,
            zoomControl: false,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19,
        }).addTo(map);

        L.control.zoom({ position: "bottomleft" }).addTo(map);

        baseLayerGroupRef.current = L.layerGroup().addTo(map);
        routeLayerGroupRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;

        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
            map.remove();
            mapRef.current = null;
        };
    }, []);

    // ۲. رسم یال‌ها و گره‌های نقشه
    useEffect(() => {
        const group = baseLayerGroupRef.current;
        if (!group || nodes.length === 0) return;
        group.clearLayers();

        const cityMap = new Map(nodes.map((n) => [n.id, n]));

        // یال‌های خیابان
        edges.forEach((edge) => {
            const u = cityMap.get(edge.source);
            const v = cityMap.get(edge.target);
            if (!u || !v) return;

            const color =
                edge.road_type === "expressway"
                    ? "#38bdf8"
                    : edge.road_type === "traffic"
                        ? "#f59e0b"
                        : "#52525b";

            const line = L.polyline(
                [
                    [u.lat, u.lng],
                    [v.lat, v.lng],
                ],
                {
                    color,
                    weight: edge.road_type === "expressway" ? 3 : 2,
                    opacity: 0.45,
                    dashArray: edge.road_type === "traffic" ? "5 6" : undefined,
                }
            );

            line.bindTooltip(
                `<div dir="rtl" style="font-size:11px;line-height:1.6">
          <b>${edge.source} ↔ ${edge.target}</b><br/>
          زمان: ${edge.time_cost} دقیقه | مصرف: ${edge.battery_cost}%<br/>
          مسافت: ${edge.distance_km} کیلومتر
        </div>`,
                { sticky: true }
            );
            line.addTo(group);
        });

        // مارکر شهرها
        nodes.forEach((node) => {
            const isStart = node.id === startCity;
            const isGoal = node.id === goalCity;

            const bg = isStart
                ? "#10b981"
                : isGoal
                    ? "#f43f5e"
                    : node.has_charger
                        ? "#0ea5e9"
                        : "#27272a";

            const border = isStart
                ? "#a7f3d0"
                : isGoal
                    ? "#fecdd3"
                    : node.has_charger
                        ? "#bae6fd"
                        : "#71717a";

            const icon = L.divIcon({
                className: "",
                iconSize: [30, 30],
                iconAnchor: [15, 15],
                html: `
          <div style="
            width:28px;height:28px;border-radius:9999px;
            background:${bg};border:2px solid ${border};
            display:flex;align-items:center;justify-content:center;
            color:#fff;font-size:10px;font-weight:700;
            box-shadow:0 0 12px ${bg}88;cursor:pointer;
          ">
            ${node.has_charger && !isStart && !isGoal ? "⚡" : node.id}
          </div>
        `,
            });

            const marker = L.marker([node.lat, node.lng], { icon });
            marker.bindTooltip(
                `<div dir="rtl" style="font-size:12px">
          <b>${node.id} — ${node.name}</b>
          ${node.has_charger ? "<br/><span style='color:#38bdf8'>⚡ دارای ایستگاه شارژ سریع</span>" : ""}
        </div>`,
                { direction: "top", offset: [0, -14] }
            );
            marker.on("click", () => onSelectCity(node.id));
            marker.addTo(group);
        });
    }, [nodes, edges, startCity, goalCity, onSelectCity]);

    // ۳. رسم مسیر حل‌شده و شروع خودکار انیمیشن خودرو
    const startAnimation = () => {
        const map = mapRef.current;
        const routeGroup = routeLayerGroupRef.current;
        if (!map || !routeGroup || path.length === 0) return;

        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        routeGroup.clearLayers();

        // رسم خط مسیر اصلی با افکت درخشان
        const latLngs: [number, number][] = path.map((p) => [p.lat, p.lng]);
        L.polyline(latLngs, {
            color: "#10b981",
            weight: 8,
            opacity: 0.25,
        }).addTo(routeGroup);

        L.polyline(latLngs, {
            color: "#34d399",
            weight: 3.5,
            opacity: 0.95,
        }).addTo(routeGroup);

        if (latLngs.length > 1) {
            map.fitBounds(L.latLngBounds(latLngs), { padding: [55, 55] });
        }

        const first = path[0];
        const car = L.marker([first.lat, first.lng], {
            icon: createCarIcon(90, false),
            zIndexOffset: 1000,
        }).addTo(routeGroup);
        carMarkerRef.current = car;

        setLiveBattery(first.battery);
        setLiveStatus(`حرکت از ${first.city_name}`);
        setProgressIdx(0);

        if (path.length === 1) {
            setIsPlaying(false);
            setLiveStatus("در مقصد هستید");
            return;
        }

        setIsPlaying(true);
        let stepIndex = 0;
        let stepStartTime = performance.now();

        const animate = (now: number) => {
            if (stepIndex >= path.length - 1) {
                const last = path[path.length - 1];
                car.setLatLng([last.lat, last.lng]);
                setLiveBattery(last.battery);
                setLiveStatus(`رسید به مقصد: ${last.city_name}`);
                setProgressIdx(path.length - 1);
                setIsPlaying(false);
                return;
            }

            const from = path[stepIndex];
            const to = path[stepIndex + 1];
            const isChargeStep = to.action.startsWith("CHARGE");
            const durationMs = (isChargeStep ? 1300 : 1100) / speed;
            const t = Math.min((now - stepStartTime) / durationMs, 1);

            const curLat = from.lat + (to.lat - from.lat) * t;
            const curLng = from.lng + (to.lng - from.lng) * t;
            const curBattery = Math.round(from.battery + (to.battery - from.battery) * t);

            const angle = isChargeStep
                ? 0
                : getBearing(from.lat, from.lng, to.lat, to.lng);

            car.setLatLng([curLat, curLng]);
            car.setIcon(createCarIcon(angle, isChargeStep));
            setLiveBattery(curBattery);
            setProgressIdx(stepIndex + 1);
            setLiveStatus(
                isChargeStep
                    ? `⚡ در حال شارژ در ${to.city_name}...`
                    : `مسیر: ${from.city_id} ← ${to.city_id}`
            );

            if (t >= 1) {
                stepIndex += 1;
                stepStartTime = now;
            }
            animFrameRef.current = requestAnimationFrame(animate);
        };

        animFrameRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if (path.length > 0) {
            startAnimation();
        } else if (routeLayerGroupRef.current) {
            routeLayerGroupRef.current.clearLayers();
            setIsPlaying(false);
            setLiveBattery(null);
            setLiveStatus("مسیری انتخاب نشده است");
        }
        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path, speed]);

    const stopAnimation = () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        setIsPlaying(false);
    };

    return (
        <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-2xl">
            <div ref={mapContainerRef} className="h-full w-full z-0" />

            {pickMode !== "none" && (
                <div className="pointer-events-none absolute top-4 left-1/2 z-[400] -translate-x-1/2 rounded-full border border-emerald-500/40 bg-white/95 px-4 py-1.5 text-xs font-medium text-emerald-700 shadow-lg backdrop-blur dark:bg-zinc-900/95 dark:text-emerald-300">
                    {pickMode === "start"
                        ? "روی یک نقطه از نقشه کلیک کنید تا به عنوان «مبدأ» انتخاب شود"
                        : "روی یک نقطه از نقشه کلیک کنید تا به عنوان «مقصد» انتخاب شود"}
                </div>
            )}

            {path.length > 0 && (
                <div className="absolute top-4 right-4 z-[400] flex min-w-[235px] flex-col gap-2 rounded-xl border border-zinc-200 bg-white/92 p-3 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            وضعیت خودرو
                        </span>
                        <div className="flex items-center gap-1.5">
                            {isPlaying ? (
                                <button
                                    onClick={stopAnimation}
                                    className="rounded-lg bg-zinc-100 p-1.5 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition"
                                    title="توقف"
                                >
                                    <Pause className="h-3.5 w-3.5" />
                                </button>
                            ) : (
                                <button
                                    onClick={startAnimation}
                                    className="rounded-lg bg-emerald-500 p-1.5 text-white hover:bg-emerald-600 transition"
                                    title="پخش مجدد"
                                >
                                    <Play className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <button
                                onClick={startAnimation}
                                className="rounded-lg bg-zinc-100 p-1.5 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition"
                                title="شروع از ابتدا"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                            <button
                                onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
                                className="flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition"
                            >
                                <Gauge className="h-3 w-3 text-emerald-500 dark:text-emerald-400" />
                                {speed}x
                            </button>
                        </div>
                    </div>

                    <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {liveStatus}
                    </p>

                    {liveBattery !== null && (
                        <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                                    <BatteryCharging className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                                    شارژ باتری
                                </span>
                                <span
                                    className={`font-bold ${liveBattery > 35
                                            ? "text-emerald-600 dark:text-emerald-400"
                                            : liveBattery > 15
                                                ? "text-amber-600 dark:text-amber-400"
                                                : "text-rose-600 dark:text-rose-400"
                                        }`}
                                >
                                    {liveBattery}%
                                </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                                <div
                                    className={`h-full transition-all duration-150 ${liveBattery > 35
                                            ? "bg-emerald-500"
                                            : liveBattery > 15
                                                ? "bg-amber-500"
                                                : "bg-rose-500"
                                        }`}
                                    style={{ width: `${liveBattery}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="text-[11px] text-zinc-500">
                        گام {progressIdx} از {Math.max(0, path.length - 1)}
                    </div>
                </div>
            )}

            <div className="absolute bottom-4 right-4 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white/92 px-3 py-2 text-[11px] text-zinc-700 shadow-md backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> مبدأ
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> مقصد
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> ایستگاه شارژ
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-sky-400" /> بزرگراه
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-amber-500" /> پرترافیک
                </span>
            </div>
        </div>
    );
}