import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CurrencyInr, Clock, Star, ShieldStar, TrendUp, TrendDown, MapPin } from "@phosphor-icons/react";
import ScreenHeader from "../components/ScreenHeader";
import { driverWeeklyReport } from "../lib/api";
import { toast } from "sonner";
import { motion } from "framer-motion";

const DRIVER_NAME = "Meera R."; // current driver in this demo

export default function DriverReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    driverWeeklyReport(DRIVER_NAME)
      .then(setData)
      .catch(() => toast.error("Could not load weekly report"))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="h-full bg-sand flex flex-col">
        <ScreenHeader title="Weekly report" backTo="/driver" />
        <div className="p-5 space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-2xl shimmer" />)}
        </div>
      </div>
    );
  }

  const maxDay = Math.max(1, ...data.daily.map((d) => d.earnings));
  const growthPos = data.growth_pct >= 0;

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Weekly report" subtitle="Last 7 days · Meera R." backTo="/driver" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
        {/* Earnings hero */}
        <div className="rounded-3xl bg-ink text-white p-5 shadow-floating relative overflow-hidden">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
          <p className="overline text-coral">Total earnings</p>
          <p className="text-5xl font-display font-black mt-1">₹{data.total_earnings.toLocaleString()}</p>
          <p className={`mt-1 text-sm inline-flex items-center gap-1 ${growthPos ? "text-successGreen" : "text-coral"}`}>
            {growthPos ? <TrendUp size={14} weight="bold" /> : <TrendDown size={14} weight="bold" />}
            {Math.abs(data.growth_pct)}% vs last week (₹{data.previous_week_earnings.toLocaleString()})
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            <Kpi label="Trips" value={data.total_trips} />
            <Kpi label="Hours" value={data.hours_online + "h"} />
            <Kpi label="Rating" value={data.avg_rating} />
            <Kpi label="Incidents" value={data.safety_incidents} />
          </div>
        </div>

        {/* Daily bars */}
        <div className="mt-5 rounded-2xl bg-white border border-black/5 shadow-ambient p-4">
          <p className="overline text-slate2 mb-3">Daily earnings</p>
          <div className="flex items-end gap-2 h-32">
            {data.daily.map((d, i) => {
              const h = Math.max(4, Math.round((d.earnings / maxDay) * 100));
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className={`w-full rounded-t-lg ${d.earnings > 0 ? "bg-coral" : "bg-sandDeep"}`}
                    title={`₹${d.earnings} · ${d.trips} trips`}
                  />
                  <span className="text-[10px] font-semibold text-slate2">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top zones */}
        <div className="mt-4 rounded-2xl bg-white border border-black/5 shadow-ambient p-4">
          <p className="overline text-slate2 mb-2">Top pickup zones</p>
          {data.top_pickup_zones.length === 0 ? (
            <p className="text-sm text-slate2">Not enough data yet</p>
          ) : data.top_pickup_zones.map((z) => (
            <div key={z.zone} className="flex items-center gap-3 py-2 border-t border-black/5 first:border-0">
              <div className="h-8 w-8 rounded-xl bg-coral/10 flex items-center justify-center">
                <MapPin size={14} weight="duotone" color="#E25E3E" />
              </div>
              <p className="flex-1 font-semibold text-ink text-sm truncate">{z.zone}</p>
              <p className="text-xs text-slate2 font-semibold">{z.trips} trip{z.trips>1?"s":""}</p>
            </div>
          ))}
        </div>

        {/* Insights */}
        <div className="mt-4 rounded-2xl bg-ink text-white p-4">
          <p className="overline text-coral mb-2">Safety insights</p>
          <Insight icon={ShieldStar} text={`${data.safety_incidents === 0 ? "No" : data.safety_incidents} ride${data.safety_incidents === 1 ? "" : "s"} scored below the safety threshold`} positive={data.safety_incidents === 0} />
          <Insight icon={Star} text={`Your average rider rating was ${data.avg_rating}`} positive={data.avg_rating >= 4.7} />
          <Insight icon={Clock} text={`You drove ${data.hours_online} hours this week`} positive={data.hours_online >= 15} />
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 p-2 text-center">
      <p className="text-[10px] uppercase tracking-widest text-white/60">{label}</p>
      <p className="font-display font-bold mt-0.5">{value}</p>
    </div>
  );
}

function Insight({ icon: Icon, text, positive }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${positive ? "bg-successGreen/20" : "bg-coral/20"}`}>
        <Icon size={16} weight="fill" color={positive ? "#B7D08A" : "#E25E3E"} />
      </div>
      <p className="text-sm text-white/85 flex-1">{text}</p>
    </div>
  );
}
