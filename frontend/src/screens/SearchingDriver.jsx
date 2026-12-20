import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { X } from "@phosphor-icons/react";
import SafetyMap from "../components/SafetyMap";
import { DEFAULT_CENTER, PICKUP_COORD } from "../data/mock";
import { TID } from "../lib/testIds";
import { useApp } from "../context/AppContext";
import { updateRideStatus } from "../lib/api";
import { notify } from "../lib/notify";

export default function SearchingDriver() {
  const nav = useNavigate();
  const { activeRide, setActiveRide } = useApp();

  useEffect(() => {
    const t = setTimeout(async () => {
      if (activeRide?.id) {
        try {
          const upd = await updateRideStatus(activeRide.id, "assigned");
          setActiveRide(upd);
          notify("Driver assigned", `${upd.driver_name} is on the way in ${3} min · ${upd.driver_car}`, { tag: "driver" });
        } catch {}
      }
      nav("/rides/assigned");
    }, 3500);
    return () => clearTimeout(t);
  }, [nav, activeRide, setActiveRide]);

  return (
    <div data-testid={TID.searchingDriver} className="h-full relative bg-sand">
      <SafetyMap center={DEFAULT_CENTER} pickup={PICKUP_COORD} />

      <button
        data-testid={TID.cancelSearchBtn}
        onClick={async () => {
          if (activeRide?.id) { try { await updateRideStatus(activeRide.id, "cancelled"); } catch {} }
          nav("/home");
        }}
        className="absolute top-6 right-5 z-30 h-10 w-10 rounded-full bg-white shadow-ambient flex items-center justify-center"
      >
        <X size={16} weight="bold" />
      </button>

      <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
        <div className="relative h-40 w-40 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-coral/30 animate-radar" />
          <span className="absolute inset-4 rounded-full bg-coral/40 animate-radar" style={{ animationDelay: "0.5s" }} />
          <span className="absolute inset-10 rounded-full bg-coral/50 animate-radar" style={{ animationDelay: "1s" }} />
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="relative h-16 w-16 rounded-full bg-coral shadow-floating flex items-center justify-center text-white font-display font-black"
          >
            SHAKI
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 shadow-sheet z-30">
        <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />
        <p className="overline text-coral text-center">Finding you a verified woman driver</p>
        <h2 className="text-2xl font-display font-extrabold text-ink text-center mt-2">Hang tight, help is on the way</h2>
        <p className="text-center text-slate2 mt-1 text-sm">We're matching within a 3 km radius. Usually under 30 seconds.</p>
      </div>
    </div>
  );
}
