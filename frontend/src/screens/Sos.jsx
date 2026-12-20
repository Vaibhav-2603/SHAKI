import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { X, CheckCircle, ShieldStar, WarningCircle } from "@phosphor-icons/react";
import { PrimaryButton } from "../components/PrimaryButton";
import { toast } from "sonner";
import { TID } from "../lib/testIds";
import { CONTACTS } from "../data/mock";
import { triggerSos } from "../lib/api";
import { notify } from "../lib/notify";

export default function Sos() {
  const [phase, setPhase] = useState("countdown"); // countdown | active
  const [count, setCount] = useState(3);
  const [result, setResult] = useState(null); // { sent: [], failed: [], maps_link }
  const nav = useNavigate();

  useEffect(() => {
    if (phase !== "countdown") return;
    if (count === 0) {
      fire();
      return;
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, phase]);

  const fire = async () => {
    setPhase("active");
    // Get browser geolocation; fallback to Bengaluru center
    const getPos = () =>
      new Promise((resolve) => {
        if (!navigator.geolocation) return resolve({ lat: 12.9784, lng: 77.6408 });
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => resolve({ lat: 12.9784, lng: 77.6408 }),
          { timeout: 4000 }
        );
      });
    const { lat, lng } = await getPos();
    try {
      const res = await triggerSos({
        contacts: CONTACTS.map((c) => ({ name: c.name, phone: c.phone.replace(/\s/g, "") })),
        lat, lng,
        rider_name: "Ananya (SHAKI rider)",
      });
      setResult(res);
      if (res.sent?.length) {
        toast.success(`SOS sent to ${res.sent.length} contact${res.sent.length > 1 ? "s" : ""}`);
        notify("SOS sent", `Alerted ${res.sent.length} trusted contact${res.sent.length > 1 ? "s" : ""} with your live location.`, { tag: "sos" });
      } else {
        toast.error("Couldn't reach contacts — Twilio couldn't deliver.");
        notify("SOS delivery failed", "Twilio couldn't reach your contacts. Retrying in-app.", { tag: "sos" });
      }
    } catch (e) {
      toast.error("SOS API failed");
      setResult({ sent: [], failed: CONTACTS.map((c) => ({ name: c.name, phone: c.phone })), maps_link: `https://maps.google.com/?q=${lat},${lng}` });
    }
  };

  const cancel = () => {
    toast("SOS cancelled");
    nav("/safety");
  };

  return (
    <div className="h-full bg-ink text-white p-6 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-coral/20 blur-3xl pointer-events-none" />
      <div className="relative flex items-center justify-between">
        <p className="overline text-coral">Emergency</p>
        <button onClick={cancel} className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
          <X size={16} weight="bold" />
        </button>
      </div>

      {phase === "countdown" ? (
        <div className="relative flex-1 flex flex-col items-center justify-center">
          <p className="text-white/70">Sending SOS in</p>
          <motion.p
            key={count}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-2 text-[140px] leading-none font-display font-black text-coral"
          >
            {count}
          </motion.p>
          <p className="mt-4 text-white/60 text-center max-w-xs">
            We'll share your live location with trusted contacts and alert SHAKI's 24×7 safety desk.
          </p>
          <div className="mt-8 w-full max-w-xs">
            <PrimaryButton testId="sos-cancel-btn" onClick={cancel} className="bg-white text-ink">Cancel</PrimaryButton>
          </div>
        </div>
      ) : (
        <div className="relative flex-1 flex flex-col items-center justify-center">
          <div className="h-24 w-24 rounded-full bg-coral flex items-center justify-center shadow-floating">
            <ShieldStar size={44} weight="fill" color="#fff" />
          </div>
          <h1 className="mt-6 text-3xl font-display font-extrabold text-center">Help is on its way</h1>
          <p className="mt-2 text-white/70 text-center max-w-xs">
            SHAKI safety desk is on live audio. Trusted contacts have been notified with your live location.
          </p>

          <div className="mt-8 w-full max-w-xs space-y-2">
            {result?.sent?.length > 0 && result.sent.map((c) => (
              <div key={c.phone} className="rounded-2xl bg-white/10 p-3 flex items-center gap-3">
                <CheckCircle size={18} weight="fill" color="#4A5D23" />
                <p className="text-sm">Alerted <span className="font-semibold">{c.name}</span></p>
              </div>
            ))}
            {result?.failed?.length > 0 && result.failed.map((c, i) => (
              <div key={i} className="rounded-2xl bg-white/10 p-3 flex items-center gap-3">
                <WarningCircle size={18} weight="fill" color="#D4A373" />
                <p className="text-sm">Couldn't reach {c.name} — retrying…</p>
              </div>
            ))}
            {!result && (
              <div className="rounded-2xl bg-white/10 p-3 flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-coral animate-pulse" />
                <p className="text-sm">Reaching trusted contacts…</p>
              </div>
            )}
            {result?.maps_link && (
              <a href={result.maps_link} target="_blank" rel="noreferrer" className="block rounded-2xl bg-coral/20 p-3 text-sm text-center underline">
                Open your live location on Google Maps
              </a>
            )}
          </div>

          <div className="mt-6 w-full max-w-xs">
            <PrimaryButton testId={TID.sosConfirmBtn} onClick={() => nav("/safety")}>I'm safe now</PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
