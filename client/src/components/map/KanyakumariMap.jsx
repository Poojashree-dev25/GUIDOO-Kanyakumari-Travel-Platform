import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { KANYAKUMARI_CENTER } from '../../lib/constants';

// Clean custom SVG divIcon markers so Vite bundling never loses Leaflet PNG assets
function createPin(color = '#0E4D3B', label = '') {
  return L.divIcon({
    className: 'guidoo-marker',
    html: `<div style="
      width: ${label ? 28 : 20}px;
      height: ${label ? 28 : 20}px;
      border-radius: 999px;
      background: ${color};
      border: 2.5px solid #F8F3E6;
      box-shadow: 0 6px 18px rgba(14,77,59,0.42);
      color: #F8F3E6;
      font-family: 'DM Sans', sans-serif;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    ">${label}</div>`,
    iconSize: [label ? 28 : 20, label ? 28 : 20],
    iconAnchor: [label ? 14 : 10, label ? 14 : 10],
    popupAnchor: [0, -14],
  });
}

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  }, [map, points]);
  return null;
}

export default function KanyakumariMap({
  markers = [],
  showRoute = false,
  height = '380px',
  zoom = 10,
  center = KANYAKUMARI_CENTER,
}) {
  const validMarkers = markers.filter(
    (m) => m?.coordinates && Number.isFinite(m.coordinates.lat) && Number.isFinite(m.coordinates.lng)
  );
  const routePoints = validMarkers.map((m) => [m.coordinates.lat, m.coordinates.lng]);

  return (
    <div className="rounded-editorial overflow-hidden border border-charcoal/12 shadow-card" style={{ height }}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={validMarkers.map((m) => m.coordinates)} />
        {showRoute && routePoints.length > 1 && (
          <Polyline positions={routePoints} pathOptions={{ color: '#C65A3A', weight: 3, dashArray: '7 7' }} />
        )}
        {validMarkers.map((m, idx) => (
          <Marker
            key={m.id || m.slug || idx}
            position={[m.coordinates.lat, m.coordinates.lng]}
            icon={createPin(
              m.color || (showRoute ? '#0E4D3B' : '#0E4D3B'),
              m.orderLabel ?? (showRoute ? String(idx + 1) : '')
            )}
          >
            <Popup>
              <div className="min-w-[170px] space-y-1">
                <p className="font-display text-base font-semibold text-charcoal leading-tight">{m.name || m.title}</p>
                {m.subtitle && <p className="text-xs text-charcoal-muted">{m.subtitle}</p>}
                {m.phone && (
                  <a href={`tel:${m.phone.replace(/[^0-9]/g, '')}`} className="block text-xs font-semibold text-terracotta pt-1">
                    Call: {m.phone}
                  </a>
                )}
                {m.slug && (
                  <Link
                    to={`/destinations/${m.slug}`}
                    className="inline-block text-xs font-semibold text-forest underline pt-1"
                  >
                    View destination →
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
