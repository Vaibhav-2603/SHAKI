import { useEffect, useState } from "react";
import ScreenHeader from "../components/ScreenHeader";
import BottomNav from "../components/BottomNav";
import { Star, CaretRight, MapPinLine } from "@phosphor-icons/react";
import { useApp } from "../context/AppContext";
import { listRides } from "../lib/api";
import { RECENT_RIDES } from "../data/mock";

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const same = d.toDateString() === now.toDateString();
  const yst = new Date(now.getTime() - 86400000).toDateString() === d.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (same) return `Today, ${time}`;
  if (yst) return `Yesterday, ${time}`;
  return d.toLocaleString([], { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" });
}

export default function RideHistory() {
  const { user } = useApp();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listRides({ rider_name: user.name })
      .then(setRides)
      .catch(() => setRides([]))
      .finally(() => setLoading(false));
  }, [user.name]);

  const items = rides.length ? rides : RECENT_RIDES.map((r, i) => ({
    id: "mock-" + i,
    pickup: { label: r.from }, drop: { label: r.to },
    created_at: null, driver_name: r.driver, fare: r.fare, rating: r.rating, status: "completed",
    fake_date: r.date,
  }));

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Your rides" subtitle={loading ? "Loading…" : `${items.length} completed`} />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-28 space-y-2">
        {items.map((r) => (
          <div key={r.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate2">{r.fake_date || fmtDate(r.created_at)}</p>
              <div className="flex items-center gap-1 text-xs font-semibold">
                <Star size={12} weight="fill" color="#D4A373" /> {r.rating || 5}
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-ink" />
              <p className="font-semibold text-ink text-sm truncate">{r.pickup?.label || "Pickup"}</p>
            </div>
            <div className="ml-[3px] border-l-2 border-dashed border-black/10 h-3" />
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-coral" />
              <p className="font-semibold text-ink text-sm truncate">{r.drop?.label || "Drop"}</p>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
              <p className="text-xs text-slate2">Driver · <span className="font-semibold text-ink">{r.driver_name || "—"}</span></p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate2">{r.status}</span>
                <p className="font-display font-bold text-ink">₹{r.fare}</p>
                <CaretRight size={14} color="#4A5568" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <BottomNav />
    </div>
  );
}
