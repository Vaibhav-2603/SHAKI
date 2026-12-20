import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlass, House, Briefcase, Barbell, Sparkle, ShieldStar, Wallet, Bell, ArrowRight, Star, CaretRight, CalendarBlank, X } from "@phosphor-icons/react";
import BottomNav from "../components/BottomNav";
import { useApp } from "../context/AppContext";
import { FAVORITE_PLACES, RECENT_RIDES } from "../data/mock";
import { TID } from "../lib/testIds";
import { motion } from "framer-motion";
import { listRides, updateRideStatus } from "../lib/api";
import { toast } from "sonner";

const iconMap = { House, Briefcase, Barbell };

function formatWhen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const same = d.toDateString() === now.toDateString();
  const tmr = new Date(now.getTime() + 86400000).toDateString() === d.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (same) return `Today · ${time}`;
  if (tmr) return `Tomorrow · ${time}`;
  return d.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
}

export default function PassengerHome() {
  const nav = useNavigate();
  const { user, wallet, setActiveRide } = useApp();
  const [scheduled, setScheduled] = useState([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const list = await listRides({ rider_name: user.name, status: "scheduled", limit: 6 });
        if (alive) setScheduled(list);
      } catch {}
    };
    load();
    const t = setInterval(load, 15000);
    return () => { alive = false; clearInterval(t); };
  }, [user.name]);

  const startNow = async (ride) => {
    try {
      const upd = await updateRideStatus(ride.id, "searching");
      setActiveRide(upd);
      toast.success("Finding your driver…");
      nav("/rides/searching");
    } catch { toast.error("Couldn't start ride"); }
  };

  const cancelScheduled = async (id) => {
    try {
      await updateRideStatus(id, "cancelled");
      setScheduled((s) => s.filter((r) => r.id !== id));
      toast("Scheduled ride cancelled");
    } catch { toast.error("Couldn't cancel"); }
  };

  return (
    <div data-testid={TID.passengerHome} className="h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="px-5 pt-8 pb-4 flex items-center justify-between">
        <div>
          <p className="overline text-slate2">Good evening</p>
          <h1 className="text-2xl font-display font-extrabold text-ink">Hi, {user.name.split(" ")[0]} <span className="text-coral">✦</span></h1>
        </div>
        <div className="flex gap-2">
          <IconBtn onClick={() => nav("/wallet")} icon={Wallet} testId="header-wallet-btn" />
          <IconBtn onClick={() => nav("/notifications")} icon={Bell} testId="header-bell-btn" badge />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-28">
        {/* Search bar */}
        <div className="px-5">
          <motion.button
            whileTap={{ scale: 0.98 }}
            data-testid={TID.homeSearchBar}
            onClick={() => nav("/rides/book")}
            className="w-full rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-center gap-3 text-left"
          >
            <div className="h-10 w-10 rounded-xl bg-coral/10 flex items-center justify-center">
              <MagnifyingGlass size={18} weight="bold" color="#E25E3E" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-ink">Where to safely?</p>
              <p className="text-xs text-slate2">Verified drivers · Ride Guardian on</p>
            </div>
            <ArrowRight size={18} color="#0A1128" />
          </motion.button>
        </div>

        {/* Quick actions */}
        <div className="px-5 mt-5 grid grid-cols-4 gap-2">
          {[
            { label: "Ride", icon: Sparkle, to: "/rides/book" },
            { label: "Safety", icon: ShieldStar, to: "/safety" },
            { label: "Wallet", icon: Wallet, to: "/wallet" },
            { label: "History", icon: Star, to: "/rides" },
          ].map((q) => (
            <button
              key={q.label}
              data-testid={TID.homeQuickAction + "-" + q.label.toLowerCase()}
              onClick={() => nav(q.to)}
              className="rounded-2xl bg-white border border-black/5 shadow-ambient p-3 flex flex-col items-center gap-2"
            >
              <div className="h-9 w-9 rounded-xl bg-sandDeep flex items-center justify-center">
                <q.icon size={18} weight="duotone" color="#0A1128" />
              </div>
              <span className="text-xs font-semibold text-ink">{q.label}</span>
            </button>
          ))}
        </div>

        {/* Promo banner */}
        <div className="px-5 mt-5">
          <div className="rounded-3xl overflow-hidden relative bg-ink text-white p-5 shadow-floating">
            <div className="absolute -right-6 -top-8 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
            <p className="overline text-coral">Ride Guardian</p>
            <h3 className="text-xl font-display font-extrabold mt-1 leading-tight">Every ride, silently watched.<br />Free for founding riders.</h3>
            <button
              onClick={() => nav("/safety")}
              className="mt-4 inline-flex items-center gap-2 bg-coral text-white rounded-full px-4 py-2 text-sm font-semibold"
            >
              Enable now <ArrowRight size={14} weight="bold" />
            </button>
          </div>
        </div>

        {/* Upcoming (scheduled) rides */}
        {scheduled.length > 0 && (
          <div className="px-5 mt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="overline text-slate2">Upcoming rides</p>
              <span className="text-[10px] font-semibold text-coral inline-flex items-center gap-1">
                <CalendarBlank size={12} weight="fill" /> {scheduled.length} SCHEDULED
              </span>
            </div>
            <div className="space-y-2">
              {scheduled.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white border border-coral/30 shadow-ambient p-4">
                  <div className="flex items-center justify-between">
                    <p className="overline text-coral">Scheduled</p>
                    <p className="text-xs font-semibold text-ink">{formatWhen(r.scheduled_for)}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-ink" />
                    <p className="text-sm font-semibold text-ink truncate">{r.pickup?.label}</p>
                  </div>
                  <div className="ml-[3px] border-l-2 border-dashed border-black/10 h-3" />
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-coral" />
                    <p className="text-sm font-semibold text-ink truncate">{r.drop?.label}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
                    <p className="text-xs text-slate2">{r.ride_type} · ₹{r.fare}</p>
                    <div className="flex gap-2">
                      <button
                        data-testid={"cancel-scheduled-" + r.id}
                        onClick={() => cancelScheduled(r.id)}
                        className="rounded-full px-3 py-1.5 text-xs font-semibold bg-sand text-ink inline-flex items-center gap-1"
                      >
                        <X size={12} weight="bold" /> Cancel
                      </button>
                      <button
                        data-testid={"start-now-" + r.id}
                        onClick={() => startNow(r)}
                        className="rounded-full px-3 py-1.5 text-xs font-semibold bg-coral text-white"
                      >
                        Start now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Favorite locations */}
        <div className="mt-6">
          <SectionTitle title="Saved places" action="Manage" onAction={() => nav("/profile")} />
          <div className="px-5 flex gap-2 overflow-x-auto no-scrollbar">
            {FAVORITE_PLACES.map((p) => {
              const Icon = iconMap[p.icon] || House;
              return (
                <button
                  key={p.id}
                  onClick={() => nav("/rides/book", { state: { dest: p.address } })}
                  className="min-w-[180px] rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex flex-col text-left"
                >
                  <div className="h-9 w-9 rounded-xl bg-coral/10 flex items-center justify-center mb-3">
                    <Icon size={18} weight="duotone" color="#E25E3E" />
                  </div>
                  <p className="font-bold text-ink">{p.label}</p>
                  <p className="text-xs text-slate2 truncate">{p.address}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent rides */}
        <div className="mt-6">
          <SectionTitle title="Recent rides" action="See all" onAction={() => nav("/rides")} />
          <div className="px-5 space-y-2">
            {RECENT_RIDES.slice(0, 3).map((r) => (
              <div key={r.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-sandDeep flex items-center justify-center">
                  <Sparkle size={18} weight="duotone" color="#0A1128" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink truncate">{r.from} → {r.to}</p>
                  <p className="text-xs text-slate2">{r.date} · {r.driver}</p>
                </div>
                <p className="font-bold text-ink">₹{r.fare}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wallet peek */}
        <div className="px-5 mt-6">
          <button onClick={() => nav("/wallet")} className="w-full rounded-2xl bg-gradient-to-br from-ink to-guardian text-white p-5 flex items-center justify-between shadow-floating">
            <div className="text-left">
              <p className="overline text-white/60">SHAKI Wallet</p>
              <p className="text-2xl font-display font-extrabold mt-1">₹{wallet.toLocaleString()}</p>
            </div>
            <CaretRight size={20} color="#fff" />
          </button>
        </div>
      </div>

      {/* SOS Floating */}
      <motion.button
        whileTap={{ scale: 0.94 }}
        data-testid={TID.homeSosFab}
        onClick={() => nav("/sos")}
        className="absolute bottom-24 right-5 z-40 h-14 w-14 rounded-full bg-coral text-white font-display font-black shadow-floating"
      >
        SOS
      </motion.button>

      <BottomNav />
    </div>
  );
}

function IconBtn({ icon: Icon, onClick, badge, testId }) {
  return (
    <button data-testid={testId} onClick={onClick} className="relative h-10 w-10 rounded-full bg-white border border-black/5 shadow-ambient flex items-center justify-center">
      <Icon size={18} weight="duotone" color="#0A1128" />
      {badge && <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-coral" />}
    </button>
  );
}

function SectionTitle({ title, action, onAction }) {
  return (
    <div className="px-5 flex items-center justify-between mb-3">
      <h3 className="font-display font-bold text-ink">{title}</h3>
      {action && <button onClick={onAction} className="text-sm font-semibold text-coral">{action}</button>}
    </div>
  );
}
