import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ScreenHeader from "../components/ScreenHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { TID } from "../lib/testIds";

export default function ForgotPassword() {
  const [phone, setPhone] = useState("");
  const nav = useNavigate();
  return (
    <div className="h-full flex flex-col bg-sand">
      <ScreenHeader />
      <div className="px-6 flex-1 flex flex-col">
        <h1 className="text-3xl font-display font-extrabold text-ink">Reset access</h1>
        <p className="mt-2 text-slate2">Enter your mobile number and we'll send a reset OTP.</p>
        <div className="mt-6">
          <label className="overline text-slate2">Mobile number</label>
          <div className="mt-1 flex items-center gap-2 rounded-2xl bg-white border border-black/5 px-4 py-3 shadow-ambient">
            <span className="text-ink font-semibold">+91</span>
            <input
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="flex-1 outline-none bg-transparent placeholder:text-ink/30 text-ink"
            />
          </div>
        </div>
        <div className="mt-auto pb-2">
          <PrimaryButton
            testId={TID.forgotSubmitBtn}
            onClick={() => {
              if (phone.length < 10) return toast.error("Enter a valid number");
              toast.success("Reset OTP sent");
              nav("/otp", { state: { phone } });
            }}
          >
            Send reset OTP
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
