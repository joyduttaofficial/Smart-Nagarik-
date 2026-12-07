import React, { useMemo, useRef, useState } from "react";
import mapGeoData from "../data/bangladeshMapGeo.json";
import {
  DeshDistrict,
  DIVISIONS_BD,
  DISTRICTS_BD
} from "../data/bangladeshDistrictsData";
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  Layers,
  X
} from "lucide-react";

interface GeoDistrictFeature {
  id: string;
  bn: string;
  en: string;
  divisionId: string;
  d: string;
  labelX: number;
  labelY: number;
  area: number;
}

interface DistrictSummaryCounts {
  health: number;
  govt: number;
  emergency: number;
}

interface BangladeshInteractiveMapProps {
  lang: "bn" | "en";
  selectedDistrictId: string;
  onSelectDistrict: (districtId: string) => void;
  districtCounts?: Record<string, DistrictSummaryCounts>;
  districtsMeta?: DeshDistrict[];
}

const BASE_W = 800;
const BASE_H = 1113;

// Harmonious, legible map fills per division (kept crisp for dark Bengali labels with white halo)
const DIVISION_FILLS: Record<string, { base: string; hover: string; stroke: string }> = {
  dhaka: { base: "#D1FAE5", hover: "#A7F3D0", stroke: "#065F46" },
  chattogram: { base: "#E0F2FE", hover: "#BAE6FD", stroke: "#0369A1" },
  rajshahi: { base: "#FEF3C7", hover: "#FDE68A", stroke: "#B45309" },
  khulna: { base: "#EDE9FE", hover: "#DDD6FE", stroke: "#6D28D9" },
  barishal: { base: "#CCFBF1", hover: "#99F6E4", stroke: "#0F766E" },
  sylhet: { base: "#DCFCE7", hover: "#BBF7D0", stroke: "#15803D" },
  rangpur: { base: "#FFEDD5", hover: "#FED7AA", stroke: "#C2410C" },
  mymensingh: { base: "#FCE7F3", hover: "#FBCFE8", stroke: "#BE185D" }
};

export default function BangladeshInteractiveMap({
  lang,
  selectedDistrictId,
  onSelectDistrict,
  districtCounts = {},
  districtsMeta = DISTRICTS_BD
}: BangladeshInteractiveMapProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  const features = mapGeoData.districts as GeoDistrictFeature[];

  const [zoom, setZoom] = useState<number>(1);
  const [center, setCenter] = useState<{ x: number; y: number }>({ x: BASE_W / 2, y: BASE_H / 2 });
  const [activeDivisionFilter, setActiveDivisionFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Keyboard highlight in the search suggestions (-1 = none)
  const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; centerX: number; centerY: number; moved: boolean } | null>(
    null
  );

  const divisionMap = useMemo(() => {
    const map: Record<string, (typeof DIVISIONS_BD)[number]> = {};
    DIVISIONS_BD.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, []);

  const metaMap = useMemo(() => {
    const map: Record<string, DeshDistrict> = {};
    districtsMeta.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [districtsMeta]);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return features.filter(
      (f) =>
        f.bn.toLowerCase().includes(q) ||
        f.en.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        (divisionMap[f.divisionId]?.nameBn.toLowerCase().includes(q) ?? false) ||
        (divisionMap[f.divisionId]?.nameEn.toLowerCase().includes(q) ?? false)
    );
  }, [searchTerm, features, divisionMap]);

  const matchedIds = useMemo(() => {
    if (!searchTerm.trim()) return new Set<string>();
    return new Set(searchResults.map((r) => r.id));
  }, [searchTerm, searchResults]);

  const vbW = BASE_W / zoom;
  const vbH = BASE_H / zoom;
  const vbX = Math.max(-60, Math.min(BASE_W - vbW + 60, center.x - vbW / 2));
  const vbY = Math.max(-60, Math.min(BASE_H - vbH + 60, center.y - vbH / 2));

  const focusFeature = (feat: GeoDistrictFeature, targetZoom?: number) => {
    setCenter({ x: feat.labelX, y: feat.labelY });
    if (targetZoom && targetZoom > zoom) {
      setZoom(targetZoom);
    }
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(4.2, Number((z + 0.5).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next === 1) {
        setCenter({ x: BASE_W / 2, y: BASE_H / 2 });
      }
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setCenter({ x: BASE_W / 2, y: BASE_H / 2 });
    setActiveDivisionFilter("all");
    setSearchTerm("");
  };

  const handleSelectDistrictFromMapOrSearch = (feat: GeoDistrictFeature, autoCenter = false) => {
    onSelectDistrict(feat.id);
    if (autoCenter) {
      focusFeature(feat, 2.2);
      setSearchFocused(false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 && e.button !== 0) return;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      centerX: center.x,
      centerY: center.y,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (svgContainerRef.current) {
      const rect = svgContainerRef.current.getBoundingClientRect();
      setPointerPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });

      if (dragStartRef.current && zoom > 1) {
        const dx = e.clientX - dragStartRef.current.clientX;
        const dy = e.clientY - dragStartRef.current.clientY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          dragStartRef.current.moved = true;
          setIsDragging(true);
        }
        if (dragStartRef.current.moved) {
          const scaleX = vbW / rect.width;
          const scaleY = vbH / rect.height;
          setCenter({
            x: Math.max(60, Math.min(BASE_W - 60, dragStartRef.current.centerX - dx * scaleX)),
            y: Math.max(60, Math.min(BASE_H - 60, dragStartRef.current.centerY - dy * scaleY))
          });
        }
      }
    }
  };

  const handlePointerUp = () => {
    setTimeout(() => setIsDragging(false), 30);
    dragStartRef.current = null;
  };

  const hoveredFeature = hoveredId ? features.find((f) => f.id === hoveredId) || null : null;
  const hoveredDiv = hoveredFeature ? divisionMap[hoveredFeature.divisionId] : null;
  const hoveredCounts = hoveredFeature ? districtCounts[hoveredFeature.id] || { health: 0, govt: 0, emergency: 0 } : null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Top Toolbar: Search + Zoom Controls */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* District Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSearchFocused(true);
              setActiveSuggestion(-1);
            }}
            onKeyDown={(e) => {
              const options = searchResults.slice(0, 12);
              if (e.key === "ArrowDown" && options.length) {
                e.preventDefault();
                setSearchFocused(true);
                setActiveSuggestion((i) => (i + 1) % options.length);
              } else if (e.key === "ArrowUp" && options.length) {
                e.preventDefault();
                setActiveSuggestion((i) => (i <= 0 ? options.length - 1 : i - 1));
              } else if (e.key === "Enter" && options.length) {
                e.preventDefault();
                handleSelectDistrictFromMapOrSearch(options[Math.max(0, activeSuggestion)], true);
                setActiveSuggestion(-1);
              } else if (e.key === "Escape") {
                setSearchFocused(false);
                setActiveSuggestion(-1);
              }
            }}
            role="combobox"
            aria-expanded={searchFocused && !!searchTerm.trim()}
            aria-controls="sn-district-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={activeSuggestion >= 0 ? `sn-district-opt-${activeSuggestion}` : undefined}
            placeholder={t(
              "Search any of 64 districts (e.g. Dhaka, Jashore, Sylhet)...",
              "৬৪ জেলার যেকোনো জেলা খুঁজুন (যেমন: ঢাকা, যশোর, সিলেট, চট্টগ্রাম)..."
            )}
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#006A4E] focus:ring-2 focus:ring-[#006A4E]/15"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear district search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete Dropdown */}
          {searchFocused && searchTerm.trim() && (
            <div
              id="sn-district-suggestions"
              role="listbox"
              className="sn-dropdown absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-64 overflow-y-auto divide-y divide-slate-100"
            >
              {searchResults.length === 0 ? (
                <div className="p-3.5 text-xs text-slate-500 text-center">
                  {t("No matching district found among 64 districts.", "৬৪ জেলার মধ্যে কোনো মিল পাওয়া যায়নি।")}
                </div>
              ) : (
                searchResults.slice(0, 12).map((feat, optIdx) => {
                  const div = divisionMap[feat.divisionId];
                  return (
                    <button
                      key={feat.id}
                      id={`sn-district-opt-${optIdx}`}
                      role="option"
                      aria-selected={optIdx === activeSuggestion}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectDistrictFromMapOrSearch(feat, true);
                      }}
                      className={`w-full px-3.5 py-2.5 text-left hover:bg-emerald-50/70 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        optIdx === activeSuggestion ? "bg-emerald-50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#006A4E] shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {isEn ? `${feat.en} (${feat.bn})` : `${feat.bn} (${feat.en})`}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                        {div ? (isEn ? div.nameEn : div.nameBn) : feat.divisionId}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Zoom & Map Controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <span className="text-xs font-semibold text-slate-500 tabular-nums mr-1">
            {t("Zoom:", "জুম:")} {Math.round(zoom * 100)}%
          </span>
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 4.2}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              title={t("Zoom In", "বড় করুন (Zoom In)")}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+</span>
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              title={t("Zoom Out", "ছোট করুন (Zoom Out)")}
            >
              <ZoomOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">-</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#006A4E] hover:bg-emerald-50 cursor-pointer flex items-center gap-1 whitespace-nowrap"
              title={t("Reset Map", "মানচিত্র রিসেট করুন")}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t("Reset", "রিসেট")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Division Filter Strip (Segmented Filter Bar) */}
      <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 shrink-0 mr-1">
          <Layers className="w-3.5 h-3.5 text-[#006A4E]" />
          {t("Divisions:", "বিভাগ:")}
        </span>
        <button
          type="button"
          onClick={() => setActiveDivisionFilter("all")}
          className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeDivisionFilter === "all"
              ? "bg-[#006A4E] text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          {t("All 8 (64)", "সকল বিভাগ (৬৪)")}
        </button>
        {DIVISIONS_BD.map((div) => {
          const isActive = activeDivisionFilter === div.id;
          return (
            <button
              key={div.id}
              type="button"
              onClick={() => setActiveDivisionFilter(div.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                isActive
                  ? "bg-[#006A4E] text-white border-[#006A4E]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {isEn ? div.nameEn.replace(" Division", "") : div.nameBn.replace(" বিভাগ", "")}
            </button>
          );
        })}
      </div>

      {/* Interactive 2D GeoJSON Vector Map Canvas */}
      <div
        ref={svgContainerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setHoveredId(null);
          handlePointerUp();
        }}
        className={`relative w-full bg-[#F1F5F9] select-none overflow-hidden ${
          zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
        }`}
        style={{ minHeight: "460px" }}
      >
        <svg
          viewBox={`${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`}
          className="w-full h-[500px] sm:h-[600px] lg:h-[680px] block"
          role="img"
          aria-label={t(
            "Interactive 64-district vector map of Bangladesh",
            "বাংলাদেশের ৬৪ জেলার ইন্টারঅ্যাক্টিভ ২ডি মানচিত্র"
          )}
        >
          {/* Subtle coordinate grid backdrop */}
          <rect x={-100} y={-100} width={BASE_W + 200} height={BASE_H + 200} fill="#F8FAFC" />

          {/* Render 64 District Boundary Polygons */}
          {features.map((feat) => {
            const isSelected = feat.id === selectedDistrictId;
            const isHovered = feat.id === hoveredId;
            const isSearchMatch = matchedIds.has(feat.id);
            const inDivision = activeDivisionFilter === "all" || feat.divisionId === activeDivisionFilter;
            const palette = DIVISION_FILLS[feat.divisionId] || DIVISION_FILLS.dhaka;

            let fill = palette.base;
            let stroke = palette.stroke;
            let strokeWidth = 0.85 / Math.sqrt(zoom);
            let fillOpacity = inDivision ? 0.92 : 0.24;

            if (isSearchMatch) {
              fill = "#FDE047";
              stroke = "#B45309";
              strokeWidth = 1.8 / Math.sqrt(zoom);
              fillOpacity = 1;
            }
            if (isHovered && !isSelected) {
              fill = palette.hover;
              stroke = "#0F172A";
              strokeWidth = 1.6 / Math.sqrt(zoom);
              fillOpacity = 1;
            }
            if (isSelected) {
              fill = "#006A4E";
              stroke = "#F42A41";
              strokeWidth = 2.4 / Math.sqrt(zoom);
              fillOpacity = 1;
            }

            return (
              <path
                key={feat.id}
                d={feat.d}
                fill={fill}
                fillOpacity={fillOpacity}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
                onMouseEnter={() => setHoveredId(feat.id)}
                onClick={() => {
                  if (isDragging) return;
                  handleSelectDistrictFromMapOrSearch(feat, false);
                }}
                className="sn-map-path cursor-pointer"
              />
            );
          })}

          {/* Render Selected Pin Marker & Bengali District Labels */}
          {features.map((feat) => {
            const isSelected = feat.id === selectedDistrictId;
            const isHovered = feat.id === hoveredId;
            const isSearchMatch = matchedIds.has(feat.id);
            const inDivision = activeDivisionFilter === "all" || feat.divisionId === activeDivisionFilter;
            const fontSize = Math.max(5.5, Math.min(11.5, (feat.area < 2800 ? 7.4 : 9.4) / Math.pow(zoom, 0.48)));

            return (
              <g
                key={`label_${feat.id}`}
                pointerEvents="none"
                opacity={inDivision || isSelected || isSearchMatch ? 1 : 0.25}
              >
                {isSelected && (
                  <circle
                    cx={feat.labelX}
                    cy={feat.labelY - fontSize * 0.95}
                    r={Math.max(2.5, 4.2 / Math.sqrt(zoom))}
                    fill="#F42A41"
                    stroke="#FFFFFF"
                    strokeWidth={Math.max(0.8, 1.4 / Math.sqrt(zoom))}
                  />
                )}
                <text
                  x={feat.labelX}
                  y={feat.labelY + (isSelected ? 3 : 2)}
                  textAnchor="middle"
                  fontSize={isSelected || isHovered ? fontSize * 1.12 : fontSize}
                  fontWeight={isSelected || isSearchMatch ? 800 : 700}
                  fill={isSelected ? "#FFFFFF" : "#0F172A"}
                  stroke={isSelected ? "#004431" : "#FFFFFF"}
                  strokeWidth={Math.max(1.1, 2.5 / Math.sqrt(zoom))}
                  paintOrder="stroke"
                  style={{ fontFamily: "'ShamimChironton', 'Hind Siliguri', sans-serif" }}
                >
                  {feat.bn}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Hover Tooltip */}
        {hoveredFeature && (
          <div
            className="pointer-events-none absolute z-20 bg-slate-900 text-white rounded-xl px-3.5 py-2.5 shadow-lg border border-slate-700/80 max-w-[240px]"
            style={{
              left: Math.min((svgContainerRef.current?.clientWidth || 600) - 235, Math.max(12, pointerPos.x + 14)),
              top: Math.max(12, pointerPos.y - 78)
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">
                {hoveredFeature.bn} ({hoveredFeature.en})
              </span>
            </div>
            <p className="text-[11px] text-emerald-300 font-semibold mt-0.5">
              {hoveredDiv ? (isEn ? hoveredDiv.nameEn : hoveredDiv.nameBn) : ""}
            </p>
            {hoveredCounts && (
              <p className="text-[10px] text-slate-300 mt-1 tabular-nums">
                {t("Health:", "স্বাস্থ্য:")} {hoveredCounts.health} · {t("Govt:", "সরকারি:")} {hoveredCounts.govt} ·{" "}
                {t("Emergency:", "জরুরি:")} {hoveredCounts.emergency}
              </p>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              {t("Click to view district details", "বিস্তারিত দেখতে ক্লিক করুন")}
            </p>
          </div>
        )}

        {/* Map Helper Legend Badge */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl px-3 py-2 text-[11px] text-slate-600 flex flex-wrap items-center gap-3 shadow-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <span className="w-3 h-3 rounded-xs bg-[#006A4E] border border-[#F42A41] inline-block" />
            {t("Selected District", "নির্বাচিত জেলা")}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-3 h-3 rounded-xs bg-[#FDE047] border border-amber-700 inline-block" />
            {t("Search Match", "সার্চকৃত জেলা")}
          </span>
          <span className="hidden sm:inline text-slate-400">
            {zoom > 1
              ? t("Drag map to pan", "ম্যাপ সরাতে ড্র্যাগ করুন")
              : t("Click any district on the map", "যেকোনো জেলায় ক্লিক করুন")}
          </span>
        </div>
      </div>

      {/* Compact Quick-Pick District Grid for Mobile/Keyboard Accessibility */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
        <div className="text-slate-600 font-medium">
          {metaMap[selectedDistrictId] ? (
            <span>
              {t("Selected:", "নির্বাচিত জেলা:")}{" "}
              <strong className="text-[#006A4E]">
                {metaMap[selectedDistrictId].nameBn} ({metaMap[selectedDistrictId].nameEn})
              </strong>{" "}
              <span className="text-slate-400">·</span>{" "}
              {divisionMap[metaMap[selectedDistrictId].divisionId]
                ? isEn
                  ? divisionMap[metaMap[selectedDistrictId].divisionId].nameEn
                  : divisionMap[metaMap[selectedDistrictId].divisionId].nameBn
                : ""}
            </span>
          ) : (
            <span>{t("64 Districts · 8 Divisions Interactive GeoJSON Map", "৬৪ জেলা · ৮ বিভাগ ইন্টারেক্টিভ মানচিত্র")}</span>
          )}
        </div>
        <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
          {t("64 Districts", "৬৪টি জেলা")}
        </span>
      </div>
    </div>
  );
}
