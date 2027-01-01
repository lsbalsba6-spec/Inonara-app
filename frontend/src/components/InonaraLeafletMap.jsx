import { useEffect, useId, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, MapContainer, Pane, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";

import { feature } from "topojson-client";
import { geoBounds } from "d3-geo";
import worldTopo from "../data/world-countries-50m.json";

// Use the standard OSM map for ordinary interactive, on-demand viewing.
// A production tile provider can be configured without changing the map component.
const TILE_URL = process.env.REACT_APP_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = process.env.REACT_APP_MAP_TILE_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
let backgroundFeatures;
function baseGeography(bounds) {
  backgroundFeatures ||= feature(worldTopo, worldTopo.objects.countries).features.map(item => ({item, extent:geoBounds(item)}));
  if (!bounds) return {type:"FeatureCollection", features: []};
  const [[south,west],[north,east]] = bounds;
  const margin = 12;
  return {type:"FeatureCollection",features:backgroundFeatures.filter(({extent:[[w,s],[e,n]]}) => n >= south-margin && s <= north+margin && ((e < w) || (e >= west-margin && w <= east+margin))).map(({item})=>item)};
}

function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds?.length === 2) map.fitBounds(bounds, { padding: [28, 28], animate: false });
  }, [bounds, map]);
  return null;
}

function ZoomAwareLabel({ position, children, minZoom = 5, maxZoom = 18, priority = "secondary" }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: (event) => setZoom(event.target.getZoom()) });

  if (zoom < minZoom || zoom > maxZoom) return null;
  const compact = zoom < minZoom + 1;
  const className = `inonara-map-label inonara-map-label--${priority}${compact ? " inonara-map-label--compact" : ""}`;

  return (
    <CircleMarker
      center={position}
      radius={0.01}
      interactive={false}
      pathOptions={{ opacity: 0, fillOpacity: 0 }}
    >
      <Tooltip permanent direction="center" opacity={1} className={className}>
        {children}
      </Tooltip>
    </CircleMarker>
  );
}

export default function InonaraLeafletMap({
  bounds,
  children,
  className = "h-[580px] w-full md:h-[690px]",
  minZoom = 3,
  maxZoom = 11,
  scrollWheelZoom = true,
  ariaLabel,
  cinematic = false,
}) {
  const base = useMemo(() => baseGeography(bounds), [bounds]);
  const filterId = "inonara-terrain-" + useId().replace(/[^a-zA-Z0-9_-]/g,"");
  return (
    <div className={"inonara-atlas-map relative isolate z-0 overflow-hidden rounded-xl border " + (cinematic ? "inonara-cinematic-map border-[#9e8151]/65 bg-[#244b46]" : "border-[#b8cad8] bg-[#eef5f8]")} aria-label={ariaLabel}
      style={cinematic ? {"--inonara-tile-filter": 'url("#'+filterId+'")'} : undefined}>
      {cinematic && <svg aria-hidden="true" width="0" height="0" style={{position:"absolute",pointerEvents:"none"}} xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Recolour only map pixels; the source tiles, text and geometry remain unchanged.
              Water becomes petroleum green, vegetation stays green, neutral land becomes ochre,
              dark source labels become light ink. sRGB keeps the mapping predictable. */}
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="2.344 -2.625 -0.426 0 1.128  1.137 -1.349 -0.506 0 1.087  0.647 -1.324 -0.052 0 0.977  0 0 0 1 0"/>
          </filter>
        </defs>
      </svg>}
      <MapContainer
        bounds={bounds}
        minZoom={minZoom}
        maxZoom={maxZoom}
        scrollWheelZoom={scrollWheelZoom}
        className={className}
      >
        <FitBounds bounds={bounds} />
        <Pane name="native-geography" style={{ zIndex: 190 }}>
          <GeoJSON data={base} interactive={false} style={cinematic ? {color:"#9f8757",weight:1,fillColor:"#88754b",fillOpacity:1} : {color:"#a1aba4",weight:1,fillColor:"#e6e5d7",fillOpacity:1}} attribution="Natural Earth" />
        </Pane>
        <TileLayer attribution={TILE_ATTRIBUTION} url={TILE_URL} keepBuffer={1} noWrap={false} />
        {children}
      </MapContainer>
    </div>
  );
}

export { ZoomAwareLabel };
