import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PrimaryButton, GhostButton } from "../components/PrimaryButton";
import ScreenHeader from "../components/ScreenHeader";
import { TID } from "../lib/testIds";
import { sendOtp, verifyOtp } from "../lib/api";

const OTP_LENGTH = 6;

export default function OtpVerify() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { state } = useLocation();
  const nav = useNavigate();
  const phone = state?.phone || "";
  const demoCode = state?.demo_code;

  const verify = async () => {
    if (code.length !== OTP_LENGTH) return toast.error(`Enter the ${OTP_LENGTH}-digit code`);
    if (!phone) return toast.error("Session expired, please login again");
    setLoading(true);
    try {
     const res = await verifyOtp(phone, code);
      if (res.access_token) localStorage.setItem("shaki_access_token", res.access_token);
      if (res.refresh_token) localStorage.setItem("shaki_refresh_token", res.refresh_token);
      toast.success("Verified");
      nav("/role");
    } catch (e) {
      const msg = e?.response?.data?.detail || "Invalid OTP";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!phone) return;
    try {
      const res = await sendOtp(phone);
      if (res.sms_sent) toast.success("New code sent");
      else if (res.demo_code) toast(`Demo OTP: ${res.demo_code}`);
    } catch { toast.error("Failed to resend"); }
  };

  return (
    <div className="h-full flex flex-col bg-sand">
      <ScreenHeader />
      <div className="px-6 pt-2 flex-1 flex flex-col">
        <h1 className="text-3xl font-display font-extrabold text-ink leading-tight">Enter the OTP</h1>
        <p className="mt-2 text-slate2">
          Sent to {phone || "your number"}
          {demoCode && <> · <span className="text-coral font-semibold">Demo code: {demoCode}</span></>}
        </p>

        <div className="mt-8 flex gap-2 justify-center">
          {Array.from({ length: OTP_LENGTH }, (_, idx) => idx).map((idx) => (
            <input
              key={idx}
              data-testid={idx === 0 ? TID.otpInput : `${TID.otpInput}-${idx}`}
              inputMode="numeric"
              maxLength={idx === 0 ? OTP_LENGTH : 1}
              value={code[idx] || ""}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                if (idx === 0 && v.length > 1) {
                  setCode(v.slice(0, OTP_LENGTH));
                  return;
                }
                const next = (code.slice(0, idx) + v + code.slice(idx + 1)).slice(0, OTP_LENGTH);
                setCode(next);
                if (v && idx < OTP_LENGTH - 1) {
                  const el = document.querySelectorAll("[data-otp]")[idx + 1];
                  el && el.focus();
                }
              }}
              data-otp
              className="h-16 w-12 rounded-2xl bg-white border border-black/5 text-2xl font-bold text-center shadow-ambient focus:border-coral outline-none"
            />
          ))}
        </div>

        <div className="mt-8">
          <PrimaryButton testId={TID.otpVerifyBtn} onClick={verify} disabled={loading}>
            {loading ? "Verifying…" : "Verify & continue"}
          </PrimaryButton>
        </div>
        <div className="mt-3 text-center">
          <GhostButton testId={TID.otpResendBtn} onClick={resend}>Resend code</GhostButton>
        </div>
      </div>
    </div>
  );
}