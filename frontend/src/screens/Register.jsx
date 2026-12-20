import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ScreenHeader from "../components/ScreenHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { TID } from "../lib/testIds";

export default function Register() {
  const [f, setF] = useState({ name: "", phone: "", email: "" });
  const nav = useNavigate();
  const disabled = !f.name;

  return (
    <div className="h-full flex flex-col bg-sand">
      <ScreenHeader />
      <div className="px-6 flex-1 flex flex-col">
        <h1 className="text-3xl font-display font-extrabold text-ink">Create your SHAKI account</h1>
        <p className="mt-2 text-slate2">Takes less than a minute. Only three details.</p>

        <div className="mt-6 space-y-3">
          <Field label="Full name" testId={TID.registerNameInput} value={f.name} onChange={(v) => setF({ ...f, name: v })} placeholder="Ananya Sharma" />
          <Field label="Mobile number" testId={TID.registerPhoneInput} value={f.phone} onChange={(v) => setF({ ...f, phone: v })} placeholder="98765 43210" inputMode="tel" prefix="+91" />
          <Field label="Email" testId={TID.registerEmailInput} value={f.email} onChange={(v) => setF({ ...f, email: v })} placeholder="you@example.com" inputMode="email" />
        </div>

        <div className="mt-auto pt-6 pb-2">
          <PrimaryButton testId={TID.registerSubmitBtn} disabled={disabled} onClick={() => nav("/otp", { state: { phone: f.phone } })}>
            Continue
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

function Field({ label, testId, value, onChange, placeholder, prefix, inputMode }) {
  return (
    <div>
      <label className="overline text-slate2">{label}</label>
      <div className="mt-1 flex items-center gap-2 rounded-2xl bg-white border border-black/5 px-4 py-3 shadow-ambient">
        {prefix && <span className="text-ink font-semibold">{prefix}</span>}
        <input
          data-testid={testId}
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 outline-none bg-transparent placeholder:text-ink/30 text-ink"
        />
      </div>
    </div>
  );
}
