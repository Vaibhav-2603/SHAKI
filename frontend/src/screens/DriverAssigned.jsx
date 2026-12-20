import { useNavigate } from "react-router-dom";
import { Phone, ChatCircleDots, ShieldCheck, Star } from "@phosphor-icons/react";
import SafetyMap from "../components/SafetyMap";
import { PrimaryButton, SecondaryButton } from "../components/PrimaryButton";
import { DEFAULT_CENTER, PICKUP_COORD, DROP_COORD, DRIVER } from "../data/mock";
import { TID } from "../lib/testIds";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { updateRideStatus } from "../lib/api";
import { notify } from "../lib/notify";

export default function DriverAssigned() {
  const nav = useNavigate();
  const { activeRide, setActiveRide } = useApp();

  const driver = {
    name: activeRide?.driver_name || DRIVER.name,
    car: activeRide?.driver_car || DRIVER.car,
    rating: activeRide?.driver_rating || DRIVER.rating,
    avatar: activeRide?.driver_avatar || DRIVER.avatar,
    eta: DRIVER.eta,
    trips: DRIVER.trips,
  };

  const start = async () => {
    if (activeRide?.id) {
      try {
        const upd = await updateRideStatus(activeRide.id, "tracking");
        setActiveRide(upd);
      } catch {}
    }
    notify("Ride started", `You're on your way to ${activeRide?.drop?.label || "your destination"}`, { tag: "ride" });
    nav("/rides/tracking");
  };

  return (
    <div data-testid={TID.driverAssigned} className="h-full relative bg-sand">
      <SafetyMap center={DEFAULT_CENTER} pickup={PICKUP_COORD} drop={DROP_COORD} showRoute />

      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-sheet z-30">
        <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />

        <div className="flex items-center gap-3">
          <img src={driver.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-display font-bold text-ink">{driver.name}</p>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-successGreen/10 text-successGreen px-2 py-0.5 rounded-full">
                <ShieldCheck size={10} weight="fill" /> Verified
              </span>
            </div>
            <p className="text-xs text-slate2">{driver.car}</p>
            <div className="mt-1 flex items-center gap-1 text-xs text-slate2">
              <Star size={12} weight="fill" color="#D4A373" /> <span className="font-semibold text-ink">{driver.rating}</span> · {driver.trips} trips
            </div>
          </div>
          <div className="text-right">
            <p className="overline text-slate2">Arriving</p>
            <p className="font-display font-extrabold text-2xl text-coral">{driver.eta}<span className="text-sm text-slate2 ml-1">min</span></p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            data-testid={TID.callDriverBtn}
            onClick={() => toast("Calling driver…")}
            className="rounded-2xl bg-sand p-3 flex items-center justify-center gap-2 font-semibold text-ink"
          >
            <Phone size={18} weight="duotone" /> Call
          </button>
          <button
            data-testid={TID.messageDriverBtn}
            onClick={() => toast("Chat opened")}
            className="rounded-2xl bg-sand p-3 flex items-center justify-center gap-2 font-semibold text-ink"
          >
            <ChatCircleDots size={18} weight="duotone" /> Message
          </button>
        </div>

        <div className="mt-3 rounded-2xl bg-ink text-white p-3 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-coral flex items-center justify-center">
            <ShieldCheck size={18} weight="fill" color="#fff" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold">Ride Guardian is ON</p>
            <p className="text-xs text-white/70">Live location is shared with 3 trusted contacts.</p>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <PrimaryButton onClick={start}>Start ride</PrimaryButton>
          <SecondaryButton onClick={() => nav("/safety")}>Open Safety Center</SecondaryButton>
        </div>
      </div>
    </div>
  );
}
