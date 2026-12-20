import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CurrencyInr, TrendUp, Clock, Star, CheckCircle, X, MapPinLine } from "@phosphor-icons/react";
import { PrimaryButton, SecondaryButton } from "../components/PrimaryButton";
import { DRIVER_EARNINGS } from "../data/mock";
import { TID } from "../lib/testIds";
import { toast } from "sonner";
import { listRides, updateRideStatus } from "../lib/api";

export default function DriverHome() {
  const [online, setOnline] = useState(true);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  // Poll for open requests every 5s while online
  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!online) { setRequests([]); return; }
      setLoading(true);
      try {
        const rides = await listRides({ status: "searching,assigned", limit: 8 });
        if (alive) setRequests(rides);
      } catch {} finally { setLoading(false); }
    };
    load();
    const t = setInterval(load, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [online]);

  const accept = async (id) => {
    try {
      await updateRideStatus(id, "assigned");
      toast.success("Ride accepted");
      nav(`/driver/ride/${id}`);
    } catch { toast.error("Could not accept ride"); }
  };

  const decline = async (id) => {
    try {
      await updateRideStatus(id, "cancelled");
      setRequests((r) => r.filter((x) => x.id !== id));
      toast("Declined");
    } catch {}
  };

  return (
    <div data-testid={TID.driverHome} className="h-full bg-sand flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="px-5 pt-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="overline text-slate2">Driver Partner</p>
              <h1 className="text-2xl font-display font-extrabold text-ink">Meera R.</h1>
            </div>
            <button
              data-testid={TID.driverOnlineToggle}
              onClick={() => { setOnline(!online); toast(online ? "You're offline" : "You're online"); }}
              className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 ${online ? "bg-successGreen text-white" : "bg-white text-ink border border-black/10"}`}
            >
              <span className={`h-2 w-2 rounded-full ${online ? "bg-white" : "bg-slate2"}`} />
              {online ? "Online" : "Offline"}
            </button>
          </div>
        </div>

        <div className="px-5 mt-5">
          <div className="rounded-3xl bg-ink text-white p-5 shadow-floating relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
            <p className="overline text-coral">Today's earnings</p>
            <p className="text-5xl font-display font-black mt-1">₹{DRIVER_EARNINGS.today.toLocaleString()}</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <Stat label="Trips" value={DRIVER_EARNINGS.trips} />
              <Stat label="Hours" value={DRIVER_EARNINGS.hoursOnline + "h"} />
              <Stat label="Rating" value={DRIVER_EARNINGS.rating} />
            </div>
          </div>
        </div>

        <div className="px-5 mt-4 grid grid-cols-2 gap-2">
          <MiniCard icon={TrendUp} label="Acceptance" value={DRIVER_EARNINGS.acceptance + "%"} />
          <MiniCard icon={Star} label="Weekly rating" value={"4.94"} />
          <MiniCard icon={Clock} label="Peak hours" value={"6–9 PM"} />
          <MiniCard icon={CurrencyInr} label="Week payout" value={"₹8,412"} />
        </div>

        <div className="px-5 mt-6">
          <div className="flex items-center justify-between mb-2">
            <p className="overline text-slate2">Live requests</p>
            {online && <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-successGreen"><span className="h-1.5 w-1.5 rounded-full bg-successGreen animate-pulse" /> LIVE</span>}
          </div>
          <div className="space-y-2">
            {!online && (
              <div className="rounded-2xl bg-white border border-black/5 shadow-ambient p-5 text-center">
                <p className="font-display font-bold text-ink">You're offline</p>
                <p className="text-xs text-slate2 mt-1">Go online to receive verified ride requests.</p>
              </div>
            )}
            {online && requests.length === 0 && (
              <div className="rounded-2xl bg-white border border-black/5 shadow-ambient p-5 text-center">
                <p className="font-display font-bold text-ink">{loading ? "Scanning nearby…" : "No requests yet"}</p>
                <p className="text-xs text-slate2 mt-1">We're watching a 3 km radius. New rides appear here instantly.</p>
              </div>
            )}
            {online && requests.map((r) => (
              <div key={r.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-ink">{r.rider_name}</p>
                    <p className="text-xs text-slate2">{r.ride_type} · Verified rider</p>
                  </div>
                  <p className="font-display font-extrabold text-coral">₹{r.fare}</p>
                </div>
                <div className="mt-3 rounded-2xl bg-sand p-3 text-xs space-y-1">
                  <div className="flex items-center gap-2"><MapPinLine size={12} color="#0A1128" /> <span className="text-ink font-semibold truncate">{r.pickup?.label || "Pickup"}</span></div>
                  <div className="flex items-center gap-2"><MapPinLine size={12} color="#E25E3E" /> <span className="text-ink font-semibold truncate">{r.drop?.label || "Drop"}</span></div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    data-testid={TID.declineRideBtn + "-" + r.id}
                    onClick={() => decline(r.id)}
                    className="rounded-full py-3 bg-sand text-ink font-semibold text-sm inline-flex items-center justify-center gap-1"
                  >
                    <X size={14} /> Decline
                  </button>
                  <button
                    data-testid={TID.acceptRideBtn + "-" + r.id}
                    onClick={() => accept(r.id)}
                    className="rounded-full py-3 bg-coral text-white font-semibold text-sm inline-flex items-center justify-center gap-1"
                  >
                    <CheckCircle size={14} weight="fill" /> Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 mt-6 pb-8 space-y-2">
          <PrimaryButton onClick={() => nav("/driver/report")}>View weekly report</PrimaryButton>
          <SecondaryButton onClick={() => nav("/rides")}>Trip history</SecondaryButton>
          <SecondaryButton onClick={() => nav("/profile")}>Open profile</SecondaryButton>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 p-2 text-center">
      <p className="text-[10px] uppercase tracking-widest text-white/60">{label}</p>
      <p className="font-display font-bold mt-0.5">{value}</p>
    </div>
  );
}

function MiniCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4">
      <div className="h-9 w-9 rounded-xl bg-coral/10 flex items-center justify-center mb-2">
        <Icon size={16} weight="duotone" color="#E25E3E" />
      </div>
      <p className="text-xs text-slate2">{label}</p>
      <p className="font-display font-bold text-ink">{value}</p>
    </div>
  );
}
