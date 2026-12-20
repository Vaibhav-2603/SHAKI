import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldStar, CarSimple, PhoneCall, ChatCircleDots, ShareNetwork, Copy, WhatsappLogo } from "@phosphor-icons/react";
import SafetyMap from "../components/SafetyMap";
import { PrimaryButton } from "../components/PrimaryButton";
import { DEFAULT_CENTER, PICKUP_COORD, DROP_COORD, DRIVER } from "../data/mock";
import { TID } from "../lib/testIds";
import { useApp } from "../context/AppContext";
import { shareUrl, getRide } from "../lib/api";
import { toast } from "sonner";

const TRIP_DURATION_MS = 180_000; // 3 min fallback if no server driver position

export default function RideTracking() {
  const nav = useNavigate();
  const { activeRide } = useApp();
  const [progress, setProgress] = useState(0);
  const [showShare, setShowShare] = useState(false);
  const [livePos, setLivePos] = useState(null); // {lat,lng} pushed by the driver

  // Poll ride from server every 2s to receive live driver position
  useEffect(() => {
    if (!activeRide?.id) return;
    let alive = true;
    const poll = async () => {
      try {
        const r = await getRide(activeRide.id);
        if (!alive) return;
        if (r.driver_position) setLivePos(r.driver_position);
      } catch {}
    };
    poll();
    const t = setInterval(poll, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [activeRide?.id]);

  const startAt = useMemo(() => {
    if (activeRide?.started_at) return new Date(activeRide.started_at).getTime();
    return performance.timeOrigin + performance.now();
  }, [activeRide?.started_at]);

  useEffect(() => {
    let rafId;
    const tick = () => {
      const now = Date.now();
      const p = Math.min(1, Math.max(0, (now - startAt) / TRIP_DURATION_MS));
      setProgress(p);
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [startAt]);

  const driverPos = useMemo(() => {
    if (livePos) return [livePos.lat, livePos.lng];
    const [aLat, aLng] = PICKUP_COORD;
    const [bLat, bLng] = DROP_COORD;
    return [aLat + (bLat - aLat) * progress, aLng + (bLng - aLng) * progress];
  }, [progress, livePos]);

  const remainingMin = Math.max(0, Math.ceil((TRIP_DURATION_MS * (1 - progress)) / 60_000));
  const remainingKm = (5.2 * (1 - progress)).toFixed(1);
  const url = activeRide?.share_token ? shareUrl(activeRide.share_token) : null;

  const copyLink = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied");
    } catch {
      toast(url);
    }
  };

  return (
    <div data-testid={TID.rideTracking} className="h-full relative bg-sand">
      <SafetyMap center={DEFAULT_CENTER} pickup={PICKUP_COORD} drop={DROP_COORD} driver={driverPos} showRoute />

      <div className="absolute top-6 left-5 right-5 z-30 flex items-center gap-2">
        <div className="flex-1 bg-white rounded-full px-4 py-3 flex items-center gap-3 shadow-ambient">
          <CarSimple size={18} weight="duotone" color="#E25E3E" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate2">ETA</p>
            <p className="font-bold text-ink text-sm">{remainingMin} min · {remainingKm} km to drop</p>
          </div>
        </div>
        <button
          data-testid="share-ride-btn"
          onClick={() => setShowShare(true)}
          className="h-11 w-11 rounded-full bg-white text-ink flex items-center justify-center shadow-ambient border border-black/5"
          disabled={!url}
        >
          <ShareNetwork size={18} weight="duotone" />
        </button>
        <button
          data-testid="rider-chat-btn"
          onClick={() => activeRide?.id && nav(`/rides/${activeRide.id}/chat`)}
          className="h-11 w-11 rounded-full bg-white text-ink flex items-center justify-center shadow-ambient border border-black/5"
          disabled={!activeRide?.id}
        >
          <ChatCircleDots size={18} weight="duotone" />
        </button>
        <button onClick={() => nav("/safety")} className="h-11 w-11 rounded-full bg-coral text-white flex items-center justify-center shadow-floating">
          <ShieldStar size={20} weight="fill" />
        </button>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-sheet z-30">
        <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />

        <div className="flex items-center gap-3">
          <img src={activeRide?.driver_avatar || DRIVER.avatar} alt="" className="h-12 w-12 rounded-xl object-cover" />
          <div className="flex-1">
            <p className="font-display font-bold text-ink">{activeRide?.driver_name || DRIVER.name}</p>
            <p className="text-xs text-slate2">{activeRide?.driver_car || DRIVER.car}</p>
          </div>
          <button className="h-11 w-11 rounded-full bg-sand flex items-center justify-center">
            <PhoneCall size={18} weight="duotone" />
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate2 mb-1">
            <span>Live · {Math.round(progress * 100)}% of route</span>
            <span>{progress >= 1 ? "Arrived" : "En route"}</span>
          </div>
          <div className="h-2 rounded-full bg-sand overflow-hidden">
            <div className="h-full bg-coral transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-sand p-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-ink" />
            <p className="text-sm text-ink font-semibold flex-1 truncate">{activeRide?.pickup?.label || "Indiranagar 100ft Rd"}</p>
          </div>
          <div className="ml-1.5 border-l-2 border-dashed border-black/10 h-4" />
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            <p className="text-sm text-ink font-semibold flex-1 truncate">{activeRide?.drop?.label || "Koramangala 5th Block"}</p>
          </div>
        </div>

        <div className="mt-4">
          <PrimaryButton testId={TID.completeRideBtn} onClick={() => nav("/rides/complete")}>
            {progress >= 1 ? "I've arrived · Complete ride" : "Complete ride"}
          </PrimaryButton>
        </div>
      </div>

      {showShare && url && (
        <div className="absolute inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end" onClick={() => setShowShare(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full rounded-t-3xl bg-white p-6 shadow-sheet">
            <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />
            <h3 className="text-xl font-display font-extrabold text-ink">Share your ride</h3>
            <p className="text-sm text-slate2 mt-1">Anyone with this link can follow your ride live in a browser. No login needed.</p>
            <div className="mt-4 rounded-2xl bg-sand p-3 flex items-center gap-2">
              <p className="flex-1 text-sm text-ink truncate">{url}</p>
              <button data-testid="copy-share-link" onClick={copyLink} className="h-9 w-9 rounded-full bg-white border border-black/10 flex items-center justify-center">
                <Copy size={16} />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`I'm on a SHAKI ride — follow me live: ${url}`)}`}
                target="_blank" rel="noreferrer"
                className="rounded-full bg-successGreen text-white py-3 font-semibold text-sm inline-flex items-center justify-center gap-2"
              >
                <WhatsappLogo size={16} weight="fill" /> WhatsApp
              </a>
              <button onClick={copyLink} className="rounded-full bg-ink text-white py-3 font-semibold text-sm inline-flex items-center justify-center gap-2">
                <Copy size={16} weight="bold" /> Copy link
              </button>
            </div>
            <button onClick={() => setShowShare(false)} className="mt-3 w-full text-sm text-slate2 font-semibold py-2">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
