import { useEffect, useMemo, useState } from "react";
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
}) {
  const base = useMemo(() => baseGeography(bounds), [bounds]);
  return (
    <div className="inonara-atlas-map relative isolate z-0 overflow-hidden rounded-xl border border-[#b8cad8] bg-[#eef5f8]" aria-label={ariaLabel}>
      <MapContainer
        bounds={bounds}
        minZoom={minZoom}
        maxZoom={maxZoom}
        scrollWheelZoom={scrollWheelZoom}
        className={className}
      >
        <FitBounds bounds={bounds} />
        <Pane name="native-geography" style={{ zIndex: 190 }}>
          <GeoJSON data={base} interactive={false} style={{color:"#a1aba4",weight:1,fillColor:"#e6e5d7",fillOpacity:1}} attribution="Natural Earth" />
        </Pane>
        <TileLayer attribution={TILE_ATTRIBUTION} url={TILE_URL} keepBuffer={1} noWrap />
        {children}
      </MapContainer>
    </div>
  );
}

export { ZoomAwareLabel };
