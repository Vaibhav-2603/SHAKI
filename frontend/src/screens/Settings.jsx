import ScreenHeader from "../components/ScreenHeader";
import { Bell, Moon, Globe, ShieldCheck, CaretRight } from "@phosphor-icons/react";
import { useState } from "react";
import { TID } from "../lib/testIds";

export default function Settings() {
  const [notif, setNotif] = useState(true);
  const [dark, setDark] = useState(false);
  const [biometrics, setBiometrics] = useState(true);

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Settings" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-6 space-y-3">
        <Group>
          <Row icon={Bell} label="Push notifications" toggle={notif} onToggle={() => setNotif(!notif)} testId="settings-notif" />
          <Row icon={Moon} label="Dark theme" toggle={dark} onToggle={() => setDark(!dark)} testId="settings-dark" />
          <Row icon={ShieldCheck} label="Biometric unlock" toggle={biometrics} onToggle={() => setBiometrics(!biometrics)} testId="settings-biometrics" />
        </Group>

        <Group>
          <NavRow icon={Globe} label="Language" value="English (India)" />
          <NavRow icon={ShieldCheck} label="Privacy" value="Manage" />
        </Group>
      </div>
    </div>
  );
}

function Group({ children }) {
  return <div className="rounded-2xl bg-white border border-black/5 shadow-ambient overflow-hidden">{children}</div>;
}

function Row({ icon: Icon, label, toggle, onToggle, testId }) {
  return (
    <div className="flex items-center gap-3 p-4 border-b border-black/5 last:border-0">
      <div className="h-10 w-10 rounded-xl bg-sand flex items-center justify-center"><Icon size={18} weight="duotone" color="#0A1128" /></div>
      <p className="flex-1 font-semibold text-ink">{label}</p>
      <button data-testid={testId} onClick={onToggle} className={`w-12 h-7 rounded-full p-1 transition-colors ${toggle ? "bg-coral" : "bg-black/10"}`}>
        <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${toggle ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

function NavRow({ icon: Icon, label, value }) {
  return (
    <button className="w-full flex items-center gap-3 p-4 border-b border-black/5 last:border-0 text-left">
      <div className="h-10 w-10 rounded-xl bg-sand flex items-center justify-center"><Icon size={18} weight="duotone" color="#0A1128" /></div>
      <div className="flex-1">
        <p className="font-semibold text-ink">{label}</p>
        <p className="text-xs text-slate2">{value}</p>
      </div>
      <CaretRight size={16} color="#4A5568" />
    </button>
  );
}
