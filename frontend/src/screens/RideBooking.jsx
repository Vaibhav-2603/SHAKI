import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MapPin, MagnifyingGlass, Clock, Star, Car, CarSimple, Motorcycle, Van, Wallet, ArrowRight, CalendarBlank } from "@phosphor-icons/react";
import ScreenHeader from "../components/ScreenHeader";
import SafetyMap from "../components/SafetyMap";
import BottomSheet from "../components/BottomSheet";
import { PrimaryButton } from "../components/PrimaryButton";
import { RIDE_TYPES, DEFAULT_CENTER, PICKUP_COORD, DROP_COORD, FAVORITE_PLACES } from "../data/mock";
import { useApp } from "../context/AppContext";
import { createRide } from "../lib/api";
import { toast } from "sonner";
import { TID } from "../lib/testIds";

const iconMap = { Car, CarSimple, Motorcycle, Van };

// Local "YYYY-MM-DDTHH:mm" for datetime-local input default (1 hour from now)
function defaultScheduleValue() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function RideBooking() {
  const [step, setStep] = useState(1);
  const [dest, setDest] = useState(useLocation().state?.dest || "");
  const [selected, setSelected] = useState(RIDE_TYPES[0].id);
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState(false);
  const [scheduleAt, setScheduleAt] = useState(defaultScheduleValue());
  const nav = useNavigate();
  const { pickup, setDestination, setSelectedRide, setActiveRide, user } = useApp();

  const proceedToRideTypes = () => {
    if (!dest) return;
    setDestination({ label: dest, coord: DROP_COORD });
    setStep(2);
  };

  const confirm = async () => {
    const ride = RIDE_TYPES.find((r) => r.id === selected);
    setSelectedRide(ride);
    setLoading(true);
    try {
      const payload = {
        rider_name: user.name,
        rider_phone: user.phone,
        pickup: { lat: PICKUP_COORD[0], lng: PICKUP_COORD[1], label: pickup.label },
        drop: { lat: DROP_COORD[0], lng: DROP_COORD[1], label: dest },
        ride_type: ride.id,
        fare: ride.price,
      };
      if (schedule) {
        const dt = new Date(scheduleAt);
        if (isNaN(dt.getTime()) || dt.getTime() < Date.now() - 60_000) {
          toast.error("Pick a future date & time");
          setLoading(false);
          return;
        }
        payload.scheduled_for = dt.toISOString();
      }
      const server = await createRide(payload);
      setActiveRide(server);
      if (schedule) {
        toast.success("Ride scheduled");
        nav("/home");
      } else {
        nav("/rides/searching");
      }
    } catch (e) {
      toast.error("Couldn't create ride, please retry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full relative bg-sand">
      <SafetyMap center={DEFAULT_CENTER} pickup={PICKUP_COORD} drop={step === 2 ? DROP_COORD : null} showRoute={step === 2} />

      <div className="absolute top-0 left-0 right-0 z-30">
        <ScreenHeader title={step === 1 ? "Where to?" : "Pick your ride"} transparent backTo={step === 2 ? undefined : "/home"} />
      </div>

      {step === 1 && (
        <BottomSheet>
          <p className="overline text-slate2 mb-3">Route</p>
          <div className="rounded-2xl bg-sand p-3 space-y-2">
            <RouteRow color="#0A1128" testId={TID.pickupInput} value={pickup.label} readOnly />
            <div className="border-t border-black/5 mx-2" />
            <RouteRow color="#E25E3E" testId={TID.destInput} placeholder="Enter destination" value={dest} onChange={setDest} />
          </div>

          <p className="overline text-slate2 mt-5 mb-2">Suggestions</p>
          <div className="space-y-1">
            {FAVORITE_PLACES.map((p) => (
              <button
                key={p.id}
                onClick={() => setDest(p.address)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-sand text-left"
              >
                <div className="h-9 w-9 rounded-xl bg-sand flex items-center justify-center">
                  <MapPin size={16} weight="duotone" color="#0A1128" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-ink">{p.label}</p>
                  <p className="text-xs text-slate2">{p.address}</p>
                </div>
                <Clock size={16} color="#4A5568" />
              </button>
            ))}
          </div>

          <div className="mt-4">
            <PrimaryButton testId="continue-dest-btn" onClick={proceedToRideTypes} disabled={!dest}>Continue</PrimaryButton>
          </div>
        </BottomSheet>
      )}

      {step === 2 && (
        <BottomSheet>
          <p className="overline text-slate2 mb-2">Choose ride</p>
          <div className="space-y-2 max-h-[36vh] overflow-y-auto no-scrollbar pr-1">
            {RIDE_TYPES.map((r) => {
              const Icon = iconMap[r.icon] || Car;
              const active = selected === r.id;
              return (
                <button
                  key={r.id}
                  data-testid={TID.rideTypeCard + "-" + r.id}
                  onClick={() => setSelected(r.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                    active ? "bg-ink text-white border-ink shadow-floating" : "bg-white border-black/5"
                  }`}
                >
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${active ? "bg-coral" : "bg-sand"}`}>
                    <Icon size={22} weight="duotone" color={active ? "#fff" : "#0A1128"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{r.name}</p>
                      <span className={`text-[10px] font-semibold ${active ? "text-white/70" : "text-slate2"}`}>· {r.eta}</span>
                    </div>
                    <p className={`text-xs ${active ? "text-white/70" : "text-slate2"}`}>{r.tag}</p>
                  </div>
                  <p className="font-display font-extrabold">₹{r.price}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl bg-sand p-3">
            <div className="flex items-center gap-3">
              <CalendarBlank size={18} color="#0A1128" weight="duotone" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">Book for later</p>
                <p className="text-xs text-slate2">Pre-arrange a safe ride for late-night trips</p>
              </div>
              <button
                data-testid="schedule-toggle"
                onClick={() => setSchedule(!schedule)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors ${schedule ? "bg-coral" : "bg-black/10"}`}
              >
                <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${schedule ? "translate-x-5" : ""}`} />
              </button>
            </div>
            {schedule && (
              <input
                type="datetime-local"
                data-testid="schedule-datetime"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                min={defaultScheduleValue()}
                className="mt-3 w-full rounded-xl bg-white border border-black/5 px-3 py-2.5 text-sm text-ink outline-none focus:border-coral"
              />
            )}
          </div>

          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-sand p-3">
            <Wallet size={18} color="#0A1128" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">SHAKI Wallet</p>
              <p className="text-xs text-slate2">Ride Guardian included · No surge</p>
            </div>
            <ArrowRight size={16} color="#0A1128" />
          </div>

          <div className="mt-3">
            <PrimaryButton testId={TID.confirmRideBtn} onClick={confirm} disabled={loading}>
              {loading ? "Booking…" : schedule ? `Schedule ride · ₹${RIDE_TYPES.find((r) => r.id === selected).price}` : `Confirm ride · ₹${RIDE_TYPES.find((r) => r.id === selected).price}`}
            </PrimaryButton>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

function RouteRow({ color, value, onChange, placeholder, readOnly, testId }) {
  return (
    <div className="flex items-center gap-3 px-2 py-2">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      <input
        data-testid={testId}
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className="flex-1 bg-transparent outline-none text-ink placeholder:text-ink/40 font-semibold text-sm"
      />
      <MagnifyingGlass size={14} color="#4A5568" />
    </div>
  );
}
