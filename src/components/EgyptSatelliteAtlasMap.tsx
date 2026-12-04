"use client";

import { useRef, useState } from "react";
import { Bdi } from "@/components/Bdi";
import {
  EGYPT_HUB_GEO,
  EGYPT_SATELLITE_IMAGE,
  projectEgyptWebMercator,
} from "@/lib/egypt-atlas";

export interface AtlasRegionItem {
  id: string;
  nameAr: string;
  nameEn: string;
  productCount: number;
}

const ZOOM_STEPS = [1, 1.6, 2.3] as const;

export function EgyptSatelliteAtlasMap({
  regions,
  activeRegionId,
  onSelectRegion,
  locale,
}: {
  regions: AtlasRegionItem[];
  activeRegionId: string | null;
  onSelectRegion: (regionId: string | null) => void;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  } | null>(null);

  const [prevRegionId, setPrevRegionId] = useState<string | null>(
    activeRegionId,
  );
  const [aerialFocus, setAerialFocus] = useState<boolean>(
    Boolean(activeRegionId),
  );
  const [zoomIdx, setZoomIdx] = useState<number>(0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  if (prevRegionId !== activeRegionId) {
    setPrevRegionId(activeRegionId);
    setAerialFocus(Boolean(activeRegionId));
    setZoomIdx(0);
    setPan({ x: 0, y: 0 });
  }

  const zoom = ZOOM_STEPS[zoomIdx] ?? 1;
  const activeRegion = regions.find((r) => r.id === activeRegionId) ?? null;
  const activeGeo = activeRegionId
    ? EGYPT_HUB_GEO[activeRegionId] ?? null
    : null;
  const showingAerial = Boolean(activeRegion && activeGeo && aerialFocus);

  const clampPan = (nx: number, ny: number, z: number) => {
    const el = frameRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * el.clientWidth) / 2;
    const maxY = ((z - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const handleZoomIn = () => {
    setZoomIdx((prev) => {
      const next = Math.min(ZOOM_STEPS.length - 1, prev + 1);
      const nextZ = ZOOM_STEPS[next] ?? 1;
      setPan((p) => clampPan(p.x, p.y, nextZ));
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoomIdx((prev) => {
      const next = Math.max(0, prev - 1);
      const nextZ = ZOOM_STEPS[next] ?? 1;
      setPan((p) => clampPan(p.x, p.y, nextZ));
      return next;
    });
  };

  const handleReset = () => {
    setZoomIdx(0);
    setPan({ x: 0, y: 0 });
    if (showingAerial) {
      setAerialFocus(false);
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || showingAerial) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      d.moved = true;
    }
    setPan(clampPan(d.origPanX + dx, d.origPanY + dy, zoom));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d && d.pointerId === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
    }
  };

  return (
    <div
      ref={frameRef}
      dir="ltr"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative aspect-[1165/1095] w-full select-none overflow-hidden rounded-xl border border-[var(--border-stone)] bg-[#0E2433] ${
        zoom > 1 && !showingAerial
          ? dragging
            ? "cursor-grabbing"
            : "cursor-grab"
          : ""
      }`}
    >
      {/* Layer 1: Full Egypt Esri World Imagery Satellite Canvas + GPS Pins */}
      <div
        className={`relative h-full w-full ${
          dragging ? "" : "transition-transform duration-300 ease-out"
        }`}
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        <img
          src={EGYPT_SATELLITE_IMAGE}
          alt={
            isAr
              ? "خريطة مصر عبر الأقمار الصناعية ومراكز الحرف"
              : "Satellite map of Egypt and handmade craft hubs"
          }
          width={1165}
          height={1095}
          draggable={false}
          className="pointer-events-none h-full w-full object-cover"
        />

        {/* Subtle legibility vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E2433]/25 via-transparent to-[#0E2433]/40"
        />

        {regions.map((region) => {
          const geo = EGYPT_HUB_GEO[region.id];
          if (!geo) return null;
          const pos = projectEgyptWebMercator(geo.lat, geo.lon);
          const selected = activeRegionId === region.id;
          const labelClass =
            geo.labelSide === "start"
              ? "end-[calc(100%-10px)] top-1/2 -translate-y-1/2"
              : "start-[calc(100%-10px)] top-1/2 -translate-y-1/2";

          return (
            <button
              key={region.id}
              type="button"
              aria-pressed={selected}
              aria-label={isAr ? region.nameAr : region.nameEn}
              onClick={() =>
                onSelectRegion(selected ? null : region.id)
              }
              className="group absolute inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#FFFFFF]"
              style={{
                insetInlineStart: `${pos.xPct}%`,
                top: `${pos.yPct}%`,
              }}
            >
              <span
                className={`block rounded-full border-2 border-[#FFFFFF] transition-[width,height,background-color,box-shadow] duration-150 ${
                  selected
                    ? "h-4 w-4 bg-[var(--accent-fustat)] shadow-[0_0_0_4px_rgba(194,86,45,0.45)]"
                    : "h-3 w-3 bg-[var(--accent-fustat)] shadow-[0_1px_5px_rgba(0,0,0,0.65)] group-hover:h-3.5 group-hover:w-3.5 group-hover:bg-[#FFFFFF]"
                }`}
              />
              <span
                dir={isAr ? "rtl" : "ltr"}
                className={`pointer-events-none absolute whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#FFFFFF] shadow-sm transition-colors duration-150 ${labelClass} ${
                  selected
                    ? "bg-[var(--accent-fustat)]"
                    : "bg-[#181614]/82 backdrop-blur-xs group-hover:bg-[var(--accent-fustat)]"
                }`}
              >
                {isAr ? geo.shortAr : geo.shortEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 2: Real Zoom-11 Hub Aerial Satellite Close-up */}
      {showingAerial && activeRegion && activeGeo ? (
        <div className="absolute inset-0 z-10 bg-[#0E2433] transition-opacity duration-300">
          <img
            src={activeGeo.hubImage}
            alt={isAr ? activeRegion.nameAr : activeRegion.nameEn}
            width={512}
            height={482}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E2433]/35 via-transparent to-[#0E2433]/65"
          />

          {/* Centered Terracotta Satellite Target Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFFFFF]/80 bg-[var(--accent-fustat)]/15 shadow-[0_0_24px_rgba(194,86,45,0.5)]">
              <span className="h-3 w-3 rounded-full border-2 border-[#FFFFFF] bg-[var(--accent-fustat)]" />
            </div>
          </div>

          {/* Hub Aerial Info Overlay */}
          <div
            dir={isAr ? "rtl" : "ltr"}
            className="absolute inset-x-2.5 bottom-9 flex items-end justify-between gap-2 text-[#FFFFFF]"
          >
            <div className="rounded-lg bg-[#181614]/82 px-2.5 py-1.5 backdrop-blur-xs">
              <p className="text-[11px] font-bold leading-tight">
                {isAr ? activeRegion.nameAr : activeRegion.nameEn}
              </p>
              <p className="price-tabular mt-0.5 text-[10px] text-[#EAD1A4]">
                <Bdi>{activeRegion.productCount}</Bdi>{" "}
                {isAr ? "قطعة موثقة" : "verified crafts"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAerialFocus(false)}
              className="min-h-[34px] shrink-0 rounded-full border border-[#FFFFFF]/35 bg-[#181614]/85 px-3 text-[10px] font-bold text-[#FFFFFF] backdrop-blur-xs transition-colors duration-150 hover:bg-[var(--accent-fustat)]"
            >
              {isAr ? "خريطة مصر" : "Egypt Map"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Top HUD: Mode Status + Zoom Controls */}
      <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex items-center justify-between gap-2">
        <div
          dir={isAr ? "rtl" : "ltr"}
          className="pointer-events-auto flex items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#181614]/80 px-2.5 py-1 text-[10px] font-bold text-[#FFFFFF] backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
            <span>
              {showingAerial
                ? isAr
                  ? "لقطة فضائية للمركز"
                  : "Aerial · Zoom 11"
                : isAr
                  ? "قمر صناعي · مصر"
                  : "Satellite · Egypt"}
            </span>
          </span>

          {activeRegion && !showingAerial ? (
            <button
              type="button"
              onClick={() => setAerialFocus(true)}
              className="min-h-[26px] rounded-full bg-[var(--accent-fustat)] px-2.5 text-[10px] font-bold text-[#FFFFFF] shadow-sm transition-colors duration-150 hover:bg-[var(--accent-fustat-hover)]"
            >
              {isAr ? "تقريب فضائي" : "Hub Aerial"}
            </button>
          ) : null}
        </div>

        <div className="pointer-events-auto flex items-center overflow-hidden rounded-full border border-[#FFFFFF]/25 bg-[#181614]/82 text-[#FFFFFF] backdrop-blur-xs">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={showingAerial || zoomIdx >= ZOOM_STEPS.length - 1}
            aria-label={isAr ? "تكبير الخريطة" : "Zoom in"}
            className="flex h-7 w-7 items-center justify-center text-xs font-bold transition-colors hover:bg-[#FFFFFF]/15 disabled:opacity-40"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={showingAerial || zoomIdx <= 0}
            aria-label={isAr ? "تصغير الخريطة" : "Zoom out"}
            className="flex h-7 w-7 items-center justify-center border-s border-[#FFFFFF]/15 text-xs font-bold transition-colors hover:bg-[#FFFFFF]/15 disabled:opacity-40"
          >
            -
          </button>
          {(zoomIdx > 0 || showingAerial) && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={isAr ? "إعادة ضبط الخريطة" : "Reset view"}
              className="border-s border-[#FFFFFF]/15 px-2 text-[10px] font-bold transition-colors hover:bg-[#FFFFFF]/15"
            >
              {isAr ? "الكل" : "1x"}
            </button>
          )}
        </div>
      </div>

      {/* Bottom HUD: GPS Telemetry + Attribution */}
      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 flex items-center justify-between gap-2 text-[9px] font-medium text-[#FFFFFF]">
        <span className="price-tabular rounded-full bg-[#181614]/78 px-2 py-0.5 backdrop-blur-xs">
          <Bdi>
            {activeGeo
              ? `${activeGeo.lat.toFixed(2)}°N · ${activeGeo.lon.toFixed(2)}°E`
              : "26.82°N · 30.80°E"}
          </Bdi>
        </span>
        <span className="rounded-full bg-[#181614]/78 px-2 py-0.5 text-[#FFFFFF]/85 backdrop-blur-xs">
          Esri World Imagery
        </span>
      </div>
    </div>
  );
}
