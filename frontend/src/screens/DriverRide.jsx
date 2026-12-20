import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Phone, ChatCircleDots, ShieldStar, NavigationArrow, CheckCircle, CaretLeft, CurrencyInr } from "@phosphor-icons/react";
import SafetyMap from "../components/SafetyMap";
import { PrimaryButton } from "../components/PrimaryButton";
import { getRide, updateRideStatus, pushDriverLocation } from "../lib/api";
import { toast } from "sonner";
import { notify } from "../lib/notify";

// Driver's simulated current position — starts a bit south-east of pickup
const DRIVER_START = [12.9820, 77.6480];
const TO_PICKUP_MS = 60_000;   // 1 min drive to pickup
const TO_DROP_MS = 180_000;    // 3 min drive to drop

export default function DriverRide() {
  const { id } = useParams();
  const nav = useNavigate();
  const [ride, setRide] = useState(null);
  const [phase, setPhase] = useState("to_pickup"); // to_pickup | to_drop | done
  const [phaseStart, setPhaseStart] = useState(Date.now());
  const [progress, setProgress] = useState(0);

  // Fetch ride
  useEffect(() => {
    getRide(id).then((r) => {
      setRide(r);
      // if server already tracking, jump to phase 2
      if (r.status === "tracking") { setPhase("to_drop"); setPhaseStart(new Date(r.started_at || Date.now()).getTime()); }
      if (r.status === "completed") { setPhase("done"); setProgress(1); }
    }).catch(() => toast.error("Could not load ride"));
  }, [id]);

  // Animate progress along current phase
  useEffect(() => {
    if (phase === "done") return;
    let rafId;
    const tick = () => {
      const total = phase === "to_pickup" ? TO_PICKUP_MS : TO_DROP_MS;
      const p = Math.min(1, (Date.now() - phaseStart) / total);
      setProgress(p);
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, phaseStart]);

  const pickup = ride ? [ride.pickup.lat, ride.pickup.lng] : null;
  const drop = ride ? [ride.drop.lat, ride.drop.lng] : null;

  const driverPos = useMemo(() => {
    if (!pickup) return DRIVER_START;
    if (phase === "to_pickup") {
      const [aLat, aLng] = DRIVER_START; const [bLat, bLng] = pickup;
      return [aLat + (bLat - aLat) * progress, aLng + (bLng - aLng) * progress];
    }
    if (phase === "to_drop" && drop) {
      const [aLat, aLng] = pickup; const [bLat, bLng] = drop;
      return [aLat + (bLat - aLat) * progress, aLng + (bLng - aLng) * progress];
    }
    return drop || pickup;
  }, [phase, progress, pickup, drop]);

  // Real driver GPS via navigator.geolocation.watchPosition, with a small "Live GPS" badge.
  // Falls back to the simulated `driverPos` (interpolated) if permission is denied,
  // the API is unavailable, or no fix is available.
  const [realPos, setRealPos] = useState(null);
  const [gpsState, setGpsState] = useState("idle"); // idle | live | denied | unsupported

  useEffect(() => {
    if (phase === "done") return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsState("unsupported");
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (p) => {
        setRealPos([p.coords.latitude, p.coords.longitude]);
        setGpsState("live");
      },
      (err) => {
        setGpsState(err.code === err.PERMISSION_DENIED ? "denied" : "unsupported");
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 8000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [phase]);

  // Push driver GPS to backend every ~2s so passenger + share page stay in sync.
  // Prefer real coords; fall back to simulated interpolation.
  useEffect(() => {
    if (phase === "done" || !ride?.id) return;
    let alive = true;
    const coords = realPos || driverPos;
    const push = async () => {
      try {
        if (!alive) return;
        await pushDriverLocation(ride.id, coords[0], coords[1]);
      } catch {}
    };
    push();
    const t = setInterval(push, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [phase, ride?.id, realPos, driverPos]);

  const mapDriver = realPos || driverPos;

  const arrivedAtPickup = async () => {
    try {
      const upd = await updateRideStatus(id, "tracking");
      setRide(upd);
      setPhase("to_drop");
      setPhaseStart(Date.now());
      setProgress(0);
      notify("Ride started", `Trip to ${ride?.drop?.label || "destination"} is now on.`, { tag: "ride" });
      toast.success("Ride started");
    } catch { toast.error("Could not update status"); }
  };

  const completeRide = async () => {
    try {
      const upd = await updateRideStatus(id, "completed");
      setRide(upd);
      setPhase("done");
      notify("Ride complete", `You earned ₹${ride?.fare || 0}. Well driven!`, { tag: "ride" });
      toast.success("Ride complete · ₹" + (ride?.fare || 0) + " earned");
    } catch { toast.error("Could not complete"); }
  };

  if (!ride) {
    return <div className="h-full flex items-center justify-center bg-sand text-slate2">Loading ride…</div>;
  }

  const center = pickup && drop ? [(pickup[0] + drop[0]) / 2, (pickup[1] + drop[1]) / 2] : pickup;
  const remainingSec = Math.max(0, Math.round(((phase === "to_pickup" ? TO_PICKUP_MS : TO_DROP_MS) * (1 - progress)) / 1000));
  const minText = Math.max(1, Math.ceil(remainingSec / 60));

  return (
    <div className="h-full relative bg-sand">
      <SafetyMap
        center={center}
        pickup={phase === "to_pickup" ? pickup : pickup}
        drop={phase === "to_pickup" ? null : drop}
        driver={mapDriver}
        showRoute={phase !== "to_pickup"}
      />

      {/* Top bar */}
      <div className="absolute top-6 left-5 right-5 z-30 flex items-center gap-2">
        <button onClick={() => nav("/driver")} className="h-11 w-11 rounded-full bg-white shadow-ambient flex items-center justify-center">
          <CaretLeft size={18} weight="bold" />
        </button>
        <div className="flex-1 bg-white rounded-full px-4 py-3 flex items-center gap-3 shadow-ambient">
          <NavigationArrow size={16} weight="fill" color="#E25E3E" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] uppercase tracking-widest text-slate2 font-semibold">
              {phase === "to_pickup" ? "Pickup" : phase === "to_drop" ? "Drop" : "Complete"}
            </p>
            <p className="font-bold text-ink text-sm truncate">
              {phase === "to_pickup"
                ? `${minText} min to ${ride.pickup?.label || "pickup"}`
                : phase === "to_drop"
                  ? `${minText} min · ${ride.drop?.label || "drop"}`
                  : "Ride complete"}
            </p>
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
            gpsState === "live" ? "bg-successGreen/10 text-successGreen"
              : gpsState === "denied" ? "bg-dangerRed/10 text-dangerRed"
              : "bg-sandDeep text-slate2"
          }`}>
            {gpsState === "live" ? "GPS · LIVE" : gpsState === "denied" ? "GPS OFF" : "GPS SIM"}
          </span>
        </div>
      </div>

      {/* Bottom sheet */}
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-sheet z-30">
        <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />

        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-coral flex items-center justify-center text-white font-display font-black text-lg">
            {ride.rider_name?.[0] || "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-ink">{ride.rider_name}</p>
            <p className="text-xs text-slate2">Verified rider · SHAKI Pink</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.open(`tel:${ride.rider_phone || ''}`)} className="h-11 w-11 rounded-full bg-sand flex items-center justify-center"><Phone size={16} weight="duotone" /></button>
            <button
              data-testid="driver-chat-btn"
              onClick={() => nav(`/rides/${ride.id}/chat?role=driver`)}
              className="h-11 w-11 rounded-full bg-sand flex items-center justify-center"
            >
              <ChatCircleDots size={16} weight="duotone" />
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-sand p-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-ink" />
            <p className="text-sm text-ink font-semibold flex-1 truncate">{ride.pickup?.label || "Pickup"}</p>
          </div>
          <div className="ml-1.5 border-l-2 border-dashed border-black/10 h-4" />
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            <p className="text-sm text-ink font-semibold flex-1 truncate">{ride.drop?.label || "Drop"}</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate2 mb-1">
            <span>{phase === "to_pickup" ? "Heading to pickup" : phase === "to_drop" ? "Ride in progress" : "Arrived"}</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-sand overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress * 100}%` }} transition={{ ease: "linear", duration: 0.1 }} className="h-full bg-coral" />
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-ink text-white p-3 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-coral flex items-center justify-center">
            <ShieldStar size={16} weight="fill" color="#fff" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold">Ride Guardian is active</p>
            <p className="text-[10px] text-white/70">SHAKI safety desk is watching this trip</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-white/60">Fare</p>
            <p className="font-display font-bold inline-flex items-center"><CurrencyInr size={12} weight="bold" />{ride.fare}</p>
          </div>
        </div>

        <div className="mt-4">
          {phase === "to_pickup" && (
            <PrimaryButton onClick={arrivedAtPickup}>I've reached · Start ride</PrimaryButton>
          )}
          {phase === "to_drop" && (
            <PrimaryButton onClick={completeRide}>Complete ride</PrimaryButton>
          )}
          {phase === "done" && (
            <PrimaryButton onClick={() => nav("/driver")}>
              <span className="inline-flex items-center gap-2"><CheckCircle size={18} weight="fill" /> Back to home</span>
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
