import { MapContainer, TileLayer, Marker, Polyline, Circle } from "react-leaflet";
import L from "leaflet";
import { useMemo } from "react";

// Fix default marker icons for CRA
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const makePin = (color) =>
  L.divIcon({
    className: "shaki-pin",
    html: `<div style="background:${color};width:16px;height:16px;border-radius:9999px;border:3px solid #fff;box-shadow:0 6px 16px rgba(10,17,40,0.25)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

const carIcon = L.divIcon({
  className: "shaki-car",
  html: `
    <div style="position:relative">
      <div style="position:absolute;inset:-14px;background:radial-gradient(circle,rgba(226,94,62,0.35),transparent 70%);border-radius:9999px;animation:shakiPulse 1.6s ease-out infinite"></div>
      <div style="position:relative;background:#0A1128;width:34px;height:34px;border-radius:12px;border:3px solid #fff;box-shadow:0 8px 20px rgba(10,17,40,0.35);display:flex;align-items:center;justify-content:center">
        <svg width="18" height="18" viewBox="0 0 256 256" fill="#E25E3E"><path d="M240,112H229.2L201.42,49.5A16,16,0,0,0,186.8,40H69.2a16,16,0,0,0-14.62,9.5L26.8,112H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V192h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V128h8a8,8,0,0,0,0-16ZM69.2,56H186.8l24.89,56H44.31ZM64,208H40V192H64Zm128,0V192h24v16Zm24-32H40V128H216ZM56,152a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,152Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,152Z"/></svg>
      </div>
    </div>
    <style>@keyframes shakiPulse{0%{transform:scale(0.6);opacity:0.9}100%{transform:scale(2);opacity:0}}</style>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

export default function SafetyMap({ center, pickup, drop, driver, showRoute = false, className = "" }) {
  const bounds = useMemo(() => {
    if (pickup && drop) return [pickup, drop];
    return null;
  }, [pickup, drop]);

  return (
    <div className={`shaki-map absolute inset-0 ${className}`}>
      <MapContainer
        center={center}
        zoom={14}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        bounds={bounds || undefined}
        boundsOptions={{ padding: [80, 80] }}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {pickup && <Marker position={pickup} icon={makePin("#0A1128")} />}
        {drop && <Marker position={drop} icon={makePin("#E25E3E")} />}
        {showRoute && pickup && drop && (
          <Polyline positions={[pickup, drop]} pathOptions={{ color: "#E25E3E", weight: 5, opacity: 0.9, dashArray: "10 12" }} />
        )}
        {driver && <Marker position={driver} icon={carIcon} />}
        {pickup && (
          <Circle center={pickup} radius={80} pathOptions={{ color: "#0A1128", fillColor: "#0A1128", fillOpacity: 0.08, weight: 0 }} />
        )}
      </MapContainer>
    </div>
  );
}
