import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { CampaignMap, ContinentId, CountryInfo, UiTheme } from '../types/game';
import { formatArea, formatPopulation, resolveCountryInfo } from '../data/countries';
import {
  CountryFlagBadge,
  getFlagSpec,
  renderFlagPrimitives,
} from '../data/countryFlags';

interface WorldRiskMapProps {
  campaign: CampaignMap;
  selectedCountryId: string | null;
  uiTheme: UiTheme;
  onSelectCountry: (countryId: string) => void;
}

interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties: { name?: string };
  geometry: GeoPermissibleObjects;
}

type MapFillMode = 'flags_soft' | 'flags_vivid' | 'neutral';

const CONTINENT_VIEWS: Record<
  'Monde' | Exclude<ContinentId, 'Antarctique'>,
  { scale: number; tx: number; ty: number }
> = {
  Monde: { scale: 1, tx: 0, ty: 0 },
  Europe: { scale: 3.8, tx: -1330, ty: -320 },
  Amériques: { scale: 1.8, tx: -130, ty: -130 },
  Afrique: { scale: 2.5, tx: -760, ty: -410 },
  Asie: { scale: 2.2, tx: -840, ty: -230 },
  Océanie: { scale: 2.8, tx: -1420, ty: -630 },
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 20;

const LABEL_ANCHOR_COORDS: Record<string, [number, number]> = {
  '250': [2.35, 46.65], // France métropolitaine
  '840': [-98.5, 39.8], // États-Unis continentaux
  '643': [96.0, 62.5], // Russie
  '124': [-106.0, 56.5], // Canada
  '578': [9.5, 61.5], // Norvège
  '208': [9.5, 56.0], // Danemark
  '826': [-2.3, 54.0], // Royaume-Uni
  '724': [-3.7, 40.4], // Espagne
  '620': [-8.0, 39.6], // Portugal
  '380': [12.5, 42.8], // Italie
  '300': [22.2, 39.1], // Grèce
  '152': [-71.2, -35.5], // Chili
  '392': [138.2, 36.4], // Japon
  '360': [113.8, -1.5], // Indonésie
  '458': [102.2, 4.0], // Malaisie
  '608': [122.0, 12.6], // Philippines
  '554': [172.5, -41.5], // Nouvelle-Zélande
  '242': [178.0, -17.8], // Fidji
};

interface RawPolygonGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: unknown;
}

export const WorldRiskMap: React.FC<WorldRiskMapProps> = ({
  campaign,
  selectedCountryId,
  uiTheme,
  onSelectCountry,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [hovered, setHovered] = useState<{
    info: CountryInfo;
    x: number;
    y: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [activeContinent, setActiveContinent] = useState<string>('Monde');
  const [fillMode, setFillMode] = useState<MapFillMode>('flags_soft');
  const [isInteracting, setIsInteracting] = useState(false);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    startPanX: number;
    startPanY: number;
    startMidSvgX: number;
    startMidSvgY: number;
    cooldownUntil: number;
  }>({
    active: false,
    startDist: 0,
    startZoom: 1,
    startPanX: 0,
    startPanY: 0,
    startMidSvgX: 480,
    startMidSvgY: 250,
    cooldownUntil: 0,
  });

  const { paths } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name?: string }>;
    }>;
    const fc = feature(topo, topo.objects.countries) as unknown as {
      type: 'FeatureCollection';
      features: GeoFeature[];
    };

    const projection = geoNaturalEarth1().fitSize(
      [960, 500],
      fc as unknown as GeoPermissibleObjects
    );
    const pathGenerator = geoPath(projection);

    const rendered = fc.features.map((f) => {
      const info = resolveCountryInfo(f.id, f.properties?.name);
      const geom = f as unknown as GeoPermissibleObjects;
      const d = pathGenerator(geom) || '';

      // Pick the largest polygon for MultiPolygon countries (fixes France/Guyane, Norway/Svalbard, etc.)
      let mainGeom: GeoPermissibleObjects = geom;
      const rawGeom = f.geometry as unknown as RawPolygonGeometry;
      if (rawGeom?.type === 'MultiPolygon' && Array.isArray(rawGeom.coordinates)) {
        let maxArea = -1;
        for (const polyCoords of rawGeom.coordinates) {
          const candidate = {
            type: 'Feature',
            properties: {},
            geometry: { type: 'Polygon', coordinates: polyCoords },
          } as unknown as GeoPermissibleObjects;
          const area = pathGenerator.area(candidate);
          if (area > maxArea) {
            maxArea = area;
            mainGeom = candidate;
          }
        }
      }

      const anchor = LABEL_ANCHOR_COORDS[info.id]
        ? projection(LABEL_ANCHOR_COORDS[info.id])
        : null;
      const centroid = anchor ?? pathGenerator.centroid(mainGeom);
      const bounds = pathGenerator.bounds(mainGeom);
      const boxWidth = Math.max(0, bounds[1][0] - bounds[0][0]);
      const boxHeight = Math.max(0, bounds[1][1] - bounds[0][1]);
      return { info, d, centroid, boxWidth, boxHeight };
    });

    return { paths: rendered };
  }, []);

  const clampPan = (nx: number, ny: number, targetZoom: number) => {
    const maxPanX = 960 * (targetZoom - 1) + 180;
    const maxPanY = 500 * (targetZoom - 1) + 120;
    return {
      x: Math.min(180, Math.max(-maxPanX, nx)),
      y: Math.min(120, Math.max(-maxPanY, ny)),
    };
  };

  const zoomAtPoint = (nextZoomRaw: number, svgX = 480, svgY = 250) => {
    const curZoom = zoomRef.current;
    const curPan = panRef.current;
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +nextZoomRaw.toFixed(3)));
    if (nextZoom <= 1.001) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setActiveContinent('Monde');
      return;
    }
    const worldX = (svgX - curPan.x) / curZoom;
    const worldY = (svgY - curPan.y) / curZoom;
    const nextPanX = svgX - worldX * nextZoom;
    const nextPanY = svgY - worldY * nextZoom;
    setZoom(nextZoom);
    setPan(clampPan(nextPanX, nextPanY, nextZoom));
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const toSvgCoords = (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return { x: 480, y: 250 };
      const rect = svg.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * 960,
        y: ((clientY - rect.top) / rect.height) * 500,
      };
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { x, y } = toSvgCoords(e.clientX, e.clientY);
      const sensitivity = e.ctrlKey ? 0.011 : 0.0028;
      const clampedDelta = Math.max(-180, Math.min(180, e.deltaY));
      const factor = Math.exp(-clampedDelta * sensitivity);
      zoomAtPoint(zoomRef.current * factor, x, y);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        dragRef.current.active = false;
        setHovered(null);
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const midClientX = (t1.clientX + t2.clientX) / 2;
        const midClientY = (t1.clientY + t2.clientY) / 2;
        const midSvg = toSvgCoords(midClientX, midClientY);

        pinchRef.current = {
          active: true,
          startDist: Math.max(10, dist),
          startZoom: zoomRef.current,
          startPanX: panRef.current.x,
          startPanY: panRef.current.y,
          startMidSvgX: midSvg.x,
          startMidSvgY: midSvg.y,
          cooldownUntil: Date.now() + 400,
        };
        setIsInteracting(true);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current.active) {
        e.preventDefault();
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const midClientX = (t1.clientX + t2.clientX) / 2;
        const midClientY = (t1.clientY + t2.clientY) / 2;
        const midSvg = toSvgCoords(midClientX, midClientY);

        const p = pinchRef.current;
        const scaleChange = dist / p.startDist;
        const nextZoom = Math.min(
          MAX_ZOOM,
          Math.max(MIN_ZOOM, +(p.startZoom * scaleChange).toFixed(3))
        );

        if (nextZoom <= 1.001) {
          setZoom(1);
          setPan({ x: 0, y: 0 });
          setActiveContinent('Monde');
          return;
        }

        const worldX = (p.startMidSvgX - p.startPanX) / p.startZoom;
        const worldY = (p.startMidSvgY - p.startPanY) / p.startZoom;
        const nextPanX = midSvg.x - worldX * nextZoom;
        const nextPanY = midSvg.y - worldY * nextZoom;

        setZoom(nextZoom);
        setPan(clampPan(nextPanX, nextPanY, nextZoom));
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (pinchRef.current.active && e.touches.length < 2) {
        pinchRef.current.active = false;
        pinchRef.current.cooldownUntil = Date.now() + 250;
        dragRef.current.active = false;
        setIsInteracting(false);
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd);
    el.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyView = (label: string, view: { scale: number; tx: number; ty: number }) => {
    setActiveContinent(label);
    setZoom(view.scale);
    setPan({ x: view.tx, y: view.ty });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pinchRef.current.active || Date.now() < pinchRef.current.cooldownUntil) return;
    if (!e.isPrimary) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: panRef.current.x,
      origY: panRef.current.y,
      moved: false,
    };
    setIsInteracting(true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pinchRef.current.active || !dragRef.current.active || !e.isPrimary) return;
    const svg = svgRef.current;
    const rect = svg?.getBoundingClientRect();
    const scaleRatioX = rect ? 960 / rect.width : 1;
    const scaleRatioY = rect ? 500 / rect.height : 1;

    const dxRaw = e.clientX - dragRef.current.startX;
    const dyRaw = e.clientY - dragRef.current.startY;
    const moved = dragRef.current.moved || Math.hypot(dxRaw, dyRaw) > 5;

    if (moved) {
      dragRef.current.moved = true;
      const next = clampPan(
        dragRef.current.origX + dxRaw * scaleRatioX,
        dragRef.current.origY + dyRaw * scaleRatioY,
        zoomRef.current
      );
      setPan(next);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsInteracting(false);
  };

  const isLightUi = uiTheme === 'light';
  const oceanColor = isLightUi ? '#DCE7F3' : '#0B1628';
  const neutralLandColor = isLightUi ? '#CBD5E1' : '#334155';
  const baseBorderColor = isLightUi ? '#64748B' : '#0F172A';

  const getCountryFill = (countryId: string): string => {
    const st = campaign.countries[countryId];
    if (st?.occupant === 'teamA') return campaign.teamA.colorHex;
    if (st?.occupant === 'teamB') return campaign.teamB.colorHex;
    if (fillMode !== 'neutral') {
      return `url(#flag-pat-${countryId.replace(/[^a-zA-Z0-9_-]/g, '_')})`;
    }
    if (st && st.teamAWins > st.teamBWins) return `${campaign.teamA.colorHex}55`;
    if (st && st.teamBWins > st.teamAWins) return `${campaign.teamB.colorHex}55`;
    return neutralLandColor;
  };

  const getCountryOpacity = (countryId: string, isHovered: boolean): number => {
    const st = campaign.countries[countryId];
    if (st?.occupant) return isHovered ? 0.96 : 0.9;
    if (fillMode === 'flags_soft') return isHovered ? 0.85 : 0.62;
    if (fillMode === 'flags_vivid') return isHovered ? 0.96 : 0.86;
    return isHovered ? 0.94 : 0.85;
  };

  const hoveredState = hovered ? campaign.countries[hovered.info.id] : undefined;

  return (
    <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] overflow-hidden shadow-xs">
      {/* Map Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/60">
        <div className="flex items-center gap-1 overflow-x-auto">
          {(Object.keys(CONTINENT_VIEWS) as Array<keyof typeof CONTINENT_VIEWS>).map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => applyView(label, CONTINENT_VIEWS[label])}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeContinent === label
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Flag Mode Switch */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-[11px]">
            {(
              [
                { id: 'flags_soft', label: 'Drapeaux doux' },
                { id: 'flags_vivid', label: 'Drapeaux vifs' },
                { id: 'neutral', label: 'Neutre' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFillMode(m.id)}
                className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                  fillMode === m.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pl-1">
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            onClick={() => zoomAtPoint(zoom * 1.45)}
            aria-label="Zoom avant"
            className="p-1.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomAtPoint(zoom / 1.45)}
            aria-label="Zoom arrière"
            className="p-1.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyView('Monde', CONTINENT_VIEWS.Monde)}
            aria-label="Réinitialiser la vue"
            className="p-1.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive SVG World Map */}
      <div
        ref={containerRef}
        className="relative w-full aspect-[960/500] overflow-hidden"
        style={{ backgroundColor: oceanColor }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 960 500"
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
            setIsInteracting(false);
            setHovered(null);
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
            setIsInteracting(false);
          }}
        >
          {/* Inline SVG Flag Patterns for all 177 countries */}
          <defs>
            {paths.map(({ info }) => {
              const safeId = info.id.replace(/[^a-zA-Z0-9_-]/g, '_');
              const spec = getFlagSpec(info.id);
              return (
                <pattern
                  key={`pat-${safeId}`}
                  id={`flag-pat-${safeId}`}
                  patternContentUnits="objectBoundingBox"
                  width="1"
                  height="1"
                >
                  {renderFlagPrimitives(spec)}
                </pattern>
              );
            })}
          </defs>

          <rect x="0" y="0" width="960" height="500" fill={oceanColor} />

          <g
            transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
            style={{
              transition: isInteracting ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {paths.map(({ info, d }) => {
              if (!d) return null;
              const isSelected = selectedCountryId === info.id;
              const isHovered = hovered?.info.id === info.id;
              const st = campaign.countries[info.id];
              const isContested = Boolean(st?.contested);

              return (
                <path
                  key={info.id}
                  data-country-path="true"
                  d={d}
                  fill={getCountryFill(info.id)}
                  fillOpacity={getCountryOpacity(info.id, isHovered)}
                  stroke={
                    isSelected
                      ? '#F59E0B'
                      : isContested
                      ? '#D97706'
                      : isHovered
                      ? isLightUi
                        ? '#0F172A'
                        : '#FFFFFF'
                      : baseBorderColor
                  }
                  strokeWidth={
                    isSelected
                      ? Math.max(0.18, 1.9 / zoom)
                      : isHovered
                      ? Math.max(0.14, 1.2 / zoom)
                      : Math.max(0.08, 0.55 / zoom)
                  }
                  className="cursor-pointer transition-opacity duration-100"
                  onClick={(e) => {
                    if (
                      dragRef.current.moved ||
                      pinchRef.current.active ||
                      Date.now() < pinchRef.current.cooldownUntil
                    ) {
                      return;
                    }
                    e.stopPropagation();
                    onSelectCountry(info.id);
                  }}
                  onMouseMove={(e) => {
                    if (isInteracting) return;
                    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    if (!rect) return;
                    setHovered({
                      info,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}

            {/* Dynamic Country Name Labels */}
            <g className="pointer-events-none select-none">
              {paths.map(({ info, centroid, boxWidth, boxHeight }) => {
                if (!centroid || Number.isNaN(centroid[0]) || Number.isNaN(centroid[1])) {
                  return null;
                }
                const screenWidth = boxWidth * zoom;
                const screenHeight = boxHeight * zoom;
                const neededWidth = Math.max(36, info.nameFr.length * 4.4);
                const isSelected = selectedCountryId === info.id;
                const fitsNaturally =
                  screenWidth >= neededWidth && screenHeight >= 14;
                const showSelectedAtZoom = isSelected && zoom >= 1.3;

                if (!fitsNaturally && !showSelectedAtZoom) return null;

                const fontSize =
                  Math.min(11.5, Math.max(7.5, screenWidth / (info.nameFr.length * 0.85))) /
                  zoom;

                return (
                  <text
                    key={`lbl-${info.id}`}
                    x={centroid[0]}
                    y={centroid[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fontWeight={isSelected ? 700 : 600}
                    fill={isSelected ? '#FEF08A' : '#FFFFFF'}
                    stroke="#0F172A"
                    strokeWidth={3.2 / zoom}
                    paintOrder="stroke"
                    style={{ letterSpacing: '0.01em' }}
                  >
                    {info.nameFr}
                  </text>
                );
              })}
            </g>
          </g>
        </svg>

        {/* Hover Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute z-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-950/95 px-3 py-2.5 text-xs shadow-xl backdrop-blur-xs max-w-[265px]"
            style={{
              left: Math.min(
                hovered.x + 14,
                Math.max(12, (containerRef.current?.clientWidth ?? 640) - 275)
              ),
              top: Math.max(hovered.y - 12, 10),
            }}
          >
            <div className="flex items-center gap-2">
              <CountryFlagBadge countryId={hovered.info.id} className="w-5 h-3.5" />
              <span className="font-semibold text-slate-900 dark:text-white">
                {hovered.info.nameFr}
              </span>
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {hovered.info.continent} · {hovered.info.requiredWins}{' '}
              {hovered.info.requiredWins > 1 ? 'victoires requises' : 'victoire requise'}
            </div>
            <div className="text-[11px] text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
              Pop. : {formatPopulation(hovered.info.population)} · Sup. :{' '}
              {formatArea(hovered.info.areaKm2)}
            </div>
            <div className="mt-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 tabular-nums">
              {hoveredState?.occupant ? (
                <span
                  className="font-medium"
                  style={{
                    color:
                      hoveredState.occupant === 'teamA'
                        ? campaign.teamA.colorHex
                        : campaign.teamB.colorHex,
                  }}
                >
                  Occupé :{' '}
                  {hoveredState.occupant === 'teamA'
                    ? campaign.teamA.name
                    : campaign.teamB.name}
                </span>
              ) : (
                <span className="text-slate-700 dark:text-slate-300">
                  Score : {hoveredState?.teamAWins ?? 0} – {hoveredState?.teamBWins ?? 0}
                  {hoveredState?.draws ? ` (${hoveredState.draws} pat)` : ''}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/40 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-xs shrink-0"
              style={{ backgroundColor: campaign.teamA.colorHex }}
            />
            <span>{campaign.teamA.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-xs shrink-0"
              style={{ backgroundColor: campaign.teamB.colorHex }}
            />
            <span>{campaign.teamB.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs border-2 border-amber-500 shrink-0" />
            <span>Remis en jeu</span>
          </div>
        </div>
        <div className="text-slate-500 dark:text-slate-400">
          Pincez avec deux doigts ou utilisez la molette pour zoomer (×20) · Glisser pour déplacer
        </div>
      </div>
    </div>
  );
};
