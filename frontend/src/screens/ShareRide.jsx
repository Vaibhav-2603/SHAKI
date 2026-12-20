import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShieldStar, MapPin, Star, WarningCircle } from "@phosphor-icons/react";
import SafetyMap from "../components/SafetyMap";
import { getShare } from "../lib/api";

// Public ride share page — no auth required
export default function ShareRide() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const d = await getShare(token);
        if (alive) setData(d);
      } catch (e) {
        if (alive) setError(e?.response?.data?.detail || "Link expired or invalid.");
      }
    };
    load();
    const t = setInterval(load, 3000);
    return () => { alive = false; clearInterval(t); };
  }, [token]);

  if (error) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-6 shaki-desktop-bg">
        <div className="max-w-md rounded-3xl bg-white shadow-frame p-8 text-center">
          <WarningCircle size={32} weight="duotone" color="#7B241C" className="mx-auto" />
          <h1 className="text-2xl font-display font-extrabold mt-3">Share link unavailable</h1>
          <p className="text-slate2 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center shaki-desktop-bg">
        <div className="text-slate2">Loading live ride…</div>
      </div>
    );
  }

  const pickup = [data.pickup.lat, data.pickup.lng];
  const drop = [data.drop.lat, data.drop.lng];
  const driverPos = data.driver_position ? [data.driver_position.lat, data.driver_position.lng] : null;
  const center = [(pickup[0] + drop[0]) / 2, (pickup[1] + drop[1]) / 2];

  const statusText = {
    searching: "Finding a driver",
    assigned: "Driver assigned",
    tracking: "On the way",
    completed: "Arrived safely",
    cancelled: "Ride cancelled",
  }[data.status] || data.status;

  return (
    <div className="min-h-[100svh] w-full shaki-desktop-bg flex items-center justify-center md:p-6">
      <div className="relative w-full md:max-w-[440px] md:h-[880px] md:rounded-[36px] md:shadow-frame md:border md:border-black/5 bg-sand overflow-hidden h-[100svh]">
        <SafetyMap center={center} pickup={pickup} drop={drop} driver={driverPos} showRoute />

        {/* Top badge */}
        <div className="absolute top-5 left-5 right-5 z-30 flex items-center gap-2">
          <div className="flex-1 bg-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-ambient">
            <div className="h-9 w-9 rounded-xl bg-coral flex items-center justify-center">
              <ShieldStar size={16} weight="fill" color="#fff" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="overline text-coral">Live SHAKI ride</p>
              <p className="font-display font-bold text-ink text-sm truncate">
                {data.rider_name} · {statusText}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom card */}
        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-sheet z-30">
          <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />

          <div className="flex items-center gap-3">
            <img src={data.driver.avatar} alt="" className="h-12 w-12 rounded-xl object-cover" />
            <div className="flex-1">
              <p className="font-display font-bold text-ink">{data.driver.name}</p>
              <p className="text-xs text-slate2">{data.driver.car}</p>
              <div className="mt-0.5 flex items-center gap-1 text-xs">
                <Star size={12} weight="fill" color="#D4A373" />
                <span className="font-semibold text-ink">{data.driver.rating}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="overline text-slate2">ETA</p>
              <p className="font-display font-extrabold text-2xl text-coral">
                {data.eta_min}<span className="text-sm text-slate2 ml-1">min</span>
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-slate2 mb-1">
              <span>Ride progress</span>
              <span>{Math.round(data.progress * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-sand overflow-hidden">
              <div className="h-full bg-coral transition-all" style={{ width: `${data.progress * 100}%` }} />
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-sand p-4">
            <div className="flex items-center gap-3">
              <MapPin size={14} color="#0A1128" />
              <p className="text-sm text-ink font-semibold flex-1 truncate">{data.pickup.label || "Pickup"}</p>
            </div>
            <div className="ml-2 border-l-2 border-dashed border-black/10 h-4" />
            <div className="flex items-center gap-3">
              <MapPin size={14} color="#E25E3E" weight="fill" />
              <p className="text-sm text-ink font-semibold flex-1 truncate">{data.drop.label || "Drop"}</p>
            </div>
          </div>

          <p className="mt-4 text-[10px] text-slate2 text-center tracking-wider uppercase">
            Live location · updates every 3s · SHAKI Ride Guardian
          </p>
        </div>
      </div>
    </div>
  );
}
