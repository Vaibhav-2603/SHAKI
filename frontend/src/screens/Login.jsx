import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, ShieldStar } from "@phosphor-icons/react";
import { PrimaryButton, GhostButton } from "../components/PrimaryButton";
import { TID } from "../lib/testIds";
import { sendOtp } from "../lib/api";
import { toast } from "sonner";
import { ensureNotifPermission } from "../lib/notify";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  // Quietly ask for notification permission on mount — user can dismiss.
  useEffect(() => { ensureNotifPermission(); }, []);

  const submit = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) return toast.error("Enter a valid 10-digit number");
    setLoading(true);
    try {
      const res = await sendOtp("+91" + digits);
      if (res.sms_sent) {
        toast.success("OTP sent to your phone");
      } else if (res.demo_code) {
        toast(`Demo OTP: ${res.demo_code}`, { description: "Twilio trial couldn't send to this number — use this code." });
      } else {
        toast.error("Failed to send OTP");
      }
      nav("/otp", { state: { phone: "+91" + digits, demo_code: res.demo_code || null } });
    } catch (e) {
      toast.error("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col p-6">
      <div className="pt-6">
        <div className="h-14 w-14 rounded-2xl bg-coral flex items-center justify-center shadow-floating mb-6">
          <ShieldStar size={26} weight="fill" color="#fff" />
        </div>
        <h1 className="text-4xl font-display font-extrabold text-ink leading-none">Welcome<br />back.</h1>
        <p className="mt-3 text-slate2">Sign in to book your safe ride. We'll send a 6-digit OTP.</p>
      </div>

      <div className="mt-8 space-y-3">
        <label className="overline text-slate2">Mobile number</label>
        <div className="flex items-center gap-2 rounded-2xl bg-white border border-black/5 px-4 py-3 shadow-ambient">
          <Phone size={20} weight="duotone" color="#4A5568" />
          <span className="text-ink font-semibold">+91</span>
          <input
            data-testid={TID.loginPhoneInput}
            inputMode="tel"
            placeholder="98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            className="flex-1 outline-none bg-transparent placeholder:text-ink/30 text-ink"
          />
        </div>

        <div className="pt-4">
          <PrimaryButton testId={TID.loginContinueBtn} onClick={submit} disabled={loading}>
            {loading ? "Sending…" : "Continue"}
          </PrimaryButton>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center">
        <GhostButton testId={TID.loginRegisterBtn} onClick={() => nav("/register")}>Create account</GhostButton>
      </div>

      <div className="mt-auto text-center text-xs text-slate2/70 pt-6">
        By continuing, you agree to SHAKI's <span className="text-ink underline">Terms</span> & <span className="text-ink underline">Privacy</span>.
      </div>
    </div>
  );
}