import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, Star, ShieldStar, TrendUp, TrendDown, CreditCard, Wallet as WalletIcon } from "@phosphor-icons/react";
import { PrimaryButton, SecondaryButton } from "../components/PrimaryButton";
import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { TID } from "../lib/testIds";
import { DRIVER } from "../data/mock";
import { useApp } from "../context/AppContext";
import { updateRideStatus } from "../lib/api";
import { notify } from "../lib/notify";
import { openRazorpay } from "../lib/razorpay";

export default function RideCompleted() {
  const [step, setStep] = useState("done"); // done | rating
  const [rating, setRating] = useState(5);
  const [payLoading, setPayLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const nav = useNavigate();
  const { activeRide, setActiveRide, user, wallet, setWallet } = useApp();

  // Mark completed on the server on entry
  useEffect(() => {
    (async () => {
      if (activeRide?.id && activeRide.status !== "completed") {
        try {
          const upd = await updateRideStatus(activeRide.id, "completed");
          setActiveRide(upd);
          notify("Arrived safely", `Trip complete. Fare ₹${upd.fare} charged.`, { tag: "ride" });
        } catch {}
      }
    })();
    // eslint-disable-next-line
  }, []);

  const submitRating = async () => {
    if (activeRide?.id) {
      try { await updateRideStatus(activeRide.id, "completed", rating); } catch {}
    }
    toast.success("Thank you!");
    setActiveRide(null);
    nav("/home");
  };

  const driverName = (activeRide?.driver_name || DRIVER.name).split(" ")[0];
  const driverAvatar = activeRide?.driver_avatar || DRIVER.avatar;
  const fare = activeRide?.fare || 264;
  const alreadyPaid = paid || activeRide?.paid;

  const payFare = async () => {
    if (!activeRide?.id) return toast.error("Missing ride");
    setPayLoading(true);
    try {
      const res = await openRazorpay({
        amount: fare,
        purpose: "ride",
        user_id: user.name,
        ride_id: activeRide.id,
        name: user.name,
        phone: user.phone,
        description: `Fare · SHAKI ride to ${activeRide?.drop?.label || "destination"}`,
      });
      if (res.success) {
        setPaid(true);
        toast.success("Fare paid successfully");
      }
    } catch (e) {
      if (e.message !== "cancelled") toast.error(e.message || "Payment failed");
    } finally { setPayLoading(false); }
  };

  const payFromWallet = () => {
    if (wallet < fare) return toast.error("Not enough wallet balance");
    setWallet(wallet - fare);
    setPaid(true);
    toast.success(`₹${fare} debited from wallet`);
  };

  if (step === "done") {
    const score = activeRide?.safety_score ?? 95;
    const factors = activeRide?.safety_factors || [];
    const grade = score >= 92 ? "Excellent" : score >= 80 ? "Safe ride" : score >= 65 ? "Watchful" : "Review";

    return (
      <div className="h-full flex flex-col p-6 bg-sand overflow-y-auto no-scrollbar">
        <div className="flex flex-col items-center pt-2">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 12 }}
            className="h-16 w-16 rounded-full bg-successGreen flex items-center justify-center shadow-floating"
          >
            <CheckCircle size={32} weight="fill" color="#fff" />
          </motion.div>
          <h1 className="mt-4 text-2xl font-display font-extrabold text-ink text-center">You've arrived safely.</h1>
          <p className="text-slate2 mt-1 text-center text-sm">Trip complete. Fare charged to your SHAKI Wallet.</p>
        </div>

        {/* Safety Score gauge */}
        <div className="mt-6 rounded-3xl bg-ink text-white p-5 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
          <div className="flex items-center gap-4 relative">
            <SafetyGauge score={score} />
            <div className="flex-1 min-w-0">
              <p className="overline text-coral">Safety score</p>
              <p className="text-3xl font-display font-black leading-none">{score}<span className="text-lg text-white/60">/100</span></p>
              <p className="text-sm text-white/80 mt-1 inline-flex items-center gap-1">
                <ShieldStar size={14} weight="fill" color="#E25E3E" /> {grade}
              </p>
            </div>
          </div>
          {factors.length > 0 && (
            <div className="mt-4 space-y-1.5">
              {factors.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  {f.positive
                    ? <TrendUp size={14} color="#4A5D23" weight="bold" />
                    : <TrendDown size={14} color="#E25E3E" weight="bold" />}
                  <span className="flex-1 text-white/85 truncate">{f.label}</span>
                  <span className={`font-mono font-semibold ${f.positive ? "text-successGreen" : "text-coral"}`}>
                    {f.impact >= 0 ? "+" : ""}{f.impact}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-[10px] text-white/50 uppercase tracking-wider">Computed after every ride · No personal data leaves your device</p>
        </div>

        <div className="mt-5 rounded-2xl bg-white border border-black/5 shadow-ambient p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate2">Distance</span><span className="font-semibold text-ink">5.2 km</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-slate2">Duration</span><span className="font-semibold text-ink">14 min</span>
          </div>
          <div className="border-t border-black/5 my-3" />
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-ink">Total</span>
            <span className="font-display font-extrabold text-2xl text-ink inline-flex items-center gap-2">
              ₹{fare}
              {alreadyPaid && (
                <span className="text-[10px] font-bold uppercase tracking-widest bg-successGreen/10 text-successGreen px-2 py-0.5 rounded-full">Paid</span>
              )}
            </span>
          </div>

          {!alreadyPaid && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                data-testid="pay-razorpay-btn"
                onClick={payFare}
                disabled={payLoading}
                className="rounded-full bg-coral text-white py-3 font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-floating disabled:opacity-40"
              >
                <CreditCard size={14} weight="fill" /> {payLoading ? "Opening…" : "Pay via Razorpay"}
              </button>
              <button
                data-testid="pay-wallet-btn"
                onClick={payFromWallet}
                className="rounded-full bg-ink text-white py-3 font-semibold text-sm inline-flex items-center justify-center gap-2"
              >
                <WalletIcon size={14} weight="fill" /> Pay from wallet
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2">
          <PrimaryButton onClick={() => setStep("rating")}>Rate your driver</PrimaryButton>
          <SecondaryButton onClick={() => nav("/home")}>Back to home</SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-sand">
      <img src={driverAvatar} alt="" className="h-24 w-24 rounded-3xl object-cover shadow-floating" />
      <h2 className="mt-5 text-2xl font-display font-extrabold text-ink text-center">How was {driverName}?</h2>
      <p className="text-slate2 text-center mt-1">Your feedback keeps SHAKI safe.</p>

      <div data-testid={TID.ratingStars} className="mt-6 flex gap-2">
        {[1, 2, 3, 4, 5].map((v) => (
          <motion.button
            key={v}
            data-testid={TID.ratingStars + "-" + v}
            whileTap={{ scale: 0.9 }}
            onClick={() => setRating(v)}
            className="p-1"
          >
            <Star size={40} weight={v <= rating ? "fill" : "regular"} color={v <= rating ? "#E25E3E" : "#0A112833"} />
          </motion.button>
        ))}
      </div>

      <div className="mt-8 w-full">
        <PrimaryButton testId={TID.submitRatingBtn} onClick={submitRating}>Submit rating</PrimaryButton>
      </div>
    </div>
  );
}

function SafetyGauge({ score }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, score / 100));
  const stroke = score >= 85 ? "#4A5D23" : score >= 70 ? "#D4A373" : "#E25E3E";
  return (
    <div className="relative h-20 w-20 flex items-center justify-center">
      <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
        <circle cx="40" cy="40" r={r} stroke="rgba(255,255,255,0.14)" strokeWidth="7" fill="none" />
        <motion.circle
          cx="40" cy="40" r={r}
          stroke={stroke} strokeWidth="7" strokeLinecap="round" fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute text-lg font-display font-black">{score}</span>
    </div>
  );
}