import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Navigation,
  Crosshair,
  ExternalLink,
  Plus,
  Minus,
  Loader2,
} from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

type MapStyleMode = 'street' | 'satellite' | 'dark';

const MAP_LOGO_IMAGE = '/assets/media/dar-diaf-map-logo.png';
const HOTEL_LAT = HOTEL_INFO.coordinates.lat;
const HOTEL_LNG = HOTEL_INFO.coordinates.lng;
const DEFAULT_ZOOM = 16;

const OSM_STREET_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ESRI_SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ESRI_LABELS_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function HotelLocationMap() {
  const { t, language } = useLanguage();
  const lx = LUXURY_COPY[language].map;

  const mapMountRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const userDraggedRef = useRef(false);

  // Default to clear daylight Street Map so roads, street names, and Bouchaoui 3 landmarks are immediately legible
  const [mapStyle, setMapStyle] = useState<MapStyleMode>('street');
  const [tilesLoading, setTilesLoading] = useState(true);
  const [tileErrorCount, setTileErrorCount] = useState(0);

  const buildPopupHtml = useCallback(() => {
    const isRtl = language === 'ar';
    return `
      <div dir="${isRtl ? 'rtl' : 'ltr'}" style="padding:15px 16px;font-family:var(--font-sans);">
        <div style="display:flex;align-items:center;gap:10px;padding-bottom:10px;padding-inline-end:20px;border-bottom:1px solid rgba(255,255,255,0.09);">
          <img src="${MAP_LOGO_IMAGE}" alt="Hotel Dar Diaf" style="height:36px;width:36px;border-radius:9999px;object-fit:cover;border:1px solid rgba(210,180,132,0.45);flex-shrink:0;" />
          <div style="min-width:0;">
            <div style="font-family:var(--font-serif);font-size:15px;color:#F7F3E9;line-height:1.25;">${escapeHtml(t.brand.fullName)}</div>
            <div style="font-size:9.5px;letter-spacing:0.14em;text-transform:uppercase;color:#D2B484;margin-top:2px;">${escapeHtml(lx.verifiedPin)}</div>
          </div>
        </div>
        <p style="margin:9px 0 0;font-size:12px;color:#E6E3DC;line-height:1.5;">${escapeHtml(t.brand.address)}</p>
        <p style="margin:6px 0 0;font-size:11px;color:#A1A1AA;">
          ${escapeHtml(t.map.receptionPrefix)}:
          <a href="${HOTEL_INFO.receptionPhoneHref}" dir="ltr" style="color:#D2B484;text-decoration:none;font-weight:600;display:inline-block;margin-inline-start:4px;">${escapeHtml(HOTEL_INFO.receptionPhone)}</a>
        </p>
        <div style="margin-top:12px;display:flex;gap:8px;">
          <a href="${HOTEL_INFO.googleMapsDirectionsUrl}" target="_blank" rel="noopener noreferrer"
             style="flex:1;display:inline-flex;align-items:center;justify-content:center;padding:8px 12px;background:#D2B484;color:#0F1B1B;font-size:11px;font-weight:700;letter-spacing:0.06em;border-radius:9999px;text-decoration:none;">
            ${escapeHtml(t.map.getDirections)}
          </a>
        </div>
      </div>
    `;
  }, [
    language,
    lx.verifiedPin,
    t.brand.address,
    t.brand.fullName,
    t.map.getDirections,
    t.map.receptionPrefix,
  ]);

  // Initialize Leaflet Map once on a dedicated static-class mount element
  // IMPORTANT: Never attach dynamic React className props to mapMountRef,
  // otherwise React overwrites Leaflet's runtime `leaflet-container` classes.
  useEffect(() => {
    const el = mapMountRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [HOTEL_LAT, HOTEL_LNG],
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: false,
      fadeAnimation: false,
      attributionControl: true,
      dragging: true,
      touchZoom: true,
      doubleClickZoom: true,
    });

    const layerGroup = L.layerGroup().addTo(map);

    const customIcon = L.divIcon({
      className: 'kl-map-pin-icon',
      html: `
        <div class="kl-map-pin-shell" title="${escapeHtml(HOTEL_INFO.fullName)}">
          <span class="kl-map-pulse" aria-hidden="true"></span>
          <div class="kl-map-medallion">
            <img src="${MAP_LOGO_IMAGE}" alt="Hotel Dar Diaf pin" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;display:block;" />
          </div>
          <span class="kl-map-pin-tip" aria-hidden="true"></span>
        </div>
      `,
      iconSize: [40, 48],
      iconAnchor: [20, 46],
      popupAnchor: [0, -44],
    });

    const marker = L.marker([HOTEL_LAT, HOTEL_LNG], {
      icon: customIcon,
      title: HOTEL_INFO.fullName,
      alt: HOTEL_INFO.fullName,
    }).addTo(map);

    marker.bindPopup(buildPopupHtml(), {
      className: 'kl-luxury-popup',
      maxWidth: 286,
      closeButton: true,
      autoPanPadding: [24, 24],
    });

    map.on('dragstart', () => {
      userDraggedRef.current = true;
    });

    mapRef.current = map;
    layerGroupRef.current = layerGroup;
    markerRef.current = marker;

    const invalidateAndCenter = () => {
      map.invalidateSize({ animate: false });
      if (!userDraggedRef.current) {
        map.setView([HOTEL_LAT, HOTEL_LNG], map.getZoom(), { animate: false });
      }
    };
    const resizeTimer = window.setTimeout(invalidateAndCenter, 150);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => invalidateAndCenter())
        : null;
    resizeObserver?.observe(el);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                invalidateAndCenter();
              }
            },
            { threshold: 0.05 }
          )
        : null;
    intersectionObserver?.observe(el);

    return () => {
      window.clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Synchronize popup text on EN / FR / AR language change
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setPopupContent(buildPopupHtml());
    }
  }, [buildPopupHtml]);

  // Swap genuine geographic tile layers cleanly whenever mapStyle changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    setTilesLoading(true);
    setTileErrorCount(0);

    let errors = 0;

    const attachBaseHandlers = (layer: L.TileLayer) => {
      layer.on('tileload', () => {
        setTilesLoading(false);
      });
      layer.on('load', () => {
        setTilesLoading(false);
      });
      layer.on('tileerror', () => {
        errors += 1;
        setTileErrorCount(errors);
        if (errors >= 4) {
          setTilesLoading(false);
        }
      });
    };

    if (mapStyle === 'satellite') {
      const imageryLayer = L.tileLayer(ESRI_SATELLITE_URL, {
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
        maxZoom: 19,
        maxNativeZoom: 18,
      });
      attachBaseHandlers(imageryLayer);
      imageryLayer.addTo(group);

      // Transparent road & street-label overlay over satellite imagery for instant geographic orientation
      const roadsOverlay = L.tileLayer(ESRI_LABELS_URL, {
        maxZoom: 19,
        maxNativeZoom: 18,
        opacity: 0.82,
      });
      roadsOverlay.addTo(group);
    } else {
      const osmLayer = L.tileLayer(OSM_STREET_URL, {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
        maxNativeZoom: 19,
      });
      attachBaseHandlers(osmLayer);
      osmLayer.addTo(group);
    }

    // Ensure proper tile grid calculation right after layer switch
    map.invalidateSize({ animate: false });
  }, [mapStyle]);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    userDraggedRef.current = false;
    map.invalidateSize({ animate: false });
    map.flyTo([HOTEL_LAT, HOTEL_LNG], DEFAULT_ZOOM, { duration: 0.65 });
    markerRef.current?.openPopup();
  }, []);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const styleOptions: { id: MapStyleMode; label: string }[] = [
    { id: 'street', label: lx.layerStreet },
    { id: 'satellite', label: lx.layerSatellite },
    { id: 'dark', label: lx.layerDark },
  ];

  return (
    <div
      id="location-map"
      className="scroll-mt-20 rounded-2xl sm:rounded-3xl bg-[#0A1313] border border-white/[0.08] overflow-hidden shadow-[0_28px_70px_-34px_rgba(0,0,0,0.9)]"
    >
      {/* Clean Header: Branded Identity + Separated View Styles vs. External Directions */}
      <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
        <div>
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.map.eyebrow}</span>
          </p>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-[32px] text-[#F7F3E9] font-normal tracking-[-0.02em]">
            {t.map.title}
          </h2>
          <p className="mt-1 text-[13.5px] sm:text-sm text-[#A9A69F]">{t.brand.address}</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          {/* Map Style Selector ONLY (Street Map · Satellite · Dark) */}
          <div
            role="group"
            aria-label="Map view style"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.05] border border-white/[0.08]"
          >
            {styleOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-no-scale
                aria-pressed={mapStyle === opt.id}
                onClick={() => setMapStyle(opt.id)}
                className={`px-3 sm:px-3.5 py-1.5 text-[11.5px] font-medium rounded-full transition-colors whitespace-nowrap text-center ${
                  mapStyle === opt.id
                    ? 'bg-[#D2B484] text-[#0F1B1B] font-semibold'
                    : 'text-[#B8B6B0] hover:text-[#F7F3E9]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Separated External Navigation Actions (Google Maps) */}
          <div className="flex items-center gap-2">
            <a
              href={HOTEL_INFO.googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none cta-scale inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F7F3E9] text-[#0F1B1B] text-xs font-semibold rounded-full hover:bg-[#F7F3E9] whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.map.getDirections}</span>
            </a>

            <a
              href={HOTEL_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.map.openInGoogleMaps}
              title={t.map.openInGoogleMaps}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white/[0.06] text-xs font-medium text-[#E4E1DA] rounded-full hover:bg-white/[0.12] hover:text-[#F7F3E9] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span className="hidden sm:inline">{lx.layerGoogle}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Map Stage — Wrapper carries dynamic theme class; inner mount stays untouched for Leaflet */}
      <div
        className={`kl-leaflet-map relative h-[290px] sm:h-[420px] lg:h-[480px] w-full overflow-hidden ${
          mapStyle === 'dark' ? 'kl-map-dark' : ''
        }`}
      >
        <div
          ref={mapMountRef}
          aria-label={`${t.brand.fullName} interactive map`}
          className="h-full w-full"
        />

        {/* Compact Non-Blocking Loading Pill while tiles fetch */}
        {tilesLoading && (
          <div className="pointer-events-none absolute top-3.5 start-3.5 z-[650] inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1B1B]/85 backdrop-blur-md border border-white/12 text-[11px] text-[#E4E1DA] shadow-lg">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D2B484]" aria-hidden="true" />
            <span>{lx.loadingMap}</span>
          </div>
        )}

        {/* Helpful Fallback Notice ONLY if tiles genuinely fail on a restricted network */}
        {!tilesLoading && tileErrorCount >= 4 && (
          <div className="absolute inset-x-4 top-4 z-[650] mx-auto max-w-md rounded-2xl bg-[#0F1B1B]/92 backdrop-blur-md border border-[#D2B484]/35 px-4 py-3 text-xs text-[#E4E1DA] shadow-xl flex items-center justify-between gap-3">
            <span>{lx.tileFallback}</span>
            <a
              href={HOTEL_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-[#D2B484] text-[#0F1B1B] font-semibold whitespace-nowrap shrink-0"
            >
              {lx.layerGoogle}
            </a>
          </div>
        )}

        {/* Minimalist Zoom & Center-on-Hotel Controls (Above tiles/markers, beneath open popups) */}
        <div className="absolute bottom-7 end-3.5 sm:end-4 z-[650] flex flex-col gap-1.5">
          <button
            type="button"
            data-no-scale
            onClick={handleZoomIn}
            aria-label={lx.zoomIn}
            className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-[#0F1B1B]/88 backdrop-blur-md border border-white/15 text-[#F7F3E9] hover:border-[#D2B484] hover:text-[#D2B484] transition-colors shadow-lg"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-no-scale
            onClick={handleZoomOut}
            aria-label={lx.zoomOut}
            className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-[#0F1B1B]/88 backdrop-blur-md border border-white/15 text-[#F7F3E9] hover:border-[#D2B484] hover:text-[#D2B484] transition-colors shadow-lg"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-no-scale
            onClick={handleRecenter}
            aria-label={t.map.centerOnHotel}
            title={t.map.centerOnHotel}
            className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-[#0F1B1B]/88 backdrop-blur-md border border-[#D2B484]/50 text-[#D2B484] hover:bg-[#D2B484] hover:text-[#0F1B1B] transition-colors shadow-lg"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Coordinates & Private Parking Footer */}
      <div className="px-5 sm:px-8 py-3 bg-[#070E0E] border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs text-[#8E8C86]">
        <p className="tabular-nums">
          {t.map.coordinatesPrefix}:{' '}
          <span dir="ltr" className="inline-block text-[#C9C7C1]">
            {HOTEL_LAT.toFixed(6)}, {HOTEL_LNG.toFixed(6)}
          </span>{' '}
          · {t.map.garageNote}
        </p>
        <p dir="ltr" className="text-[11px] text-[#787670]">
          Quartier Dar Diaf · Bouchaoui 3 · 16000 Alger
        </p>
      </div>
    </div>
  );
}
