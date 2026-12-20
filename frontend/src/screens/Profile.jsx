import { useNavigate } from "react-router-dom";
import ScreenHeader from "../components/ScreenHeader";
import BottomNav from "../components/BottomNav";
import { useApp } from "../context/AppContext";
import { User, Gear, Question, Info, ShieldStar, UsersThree, CaretRight, SignOut } from "@phosphor-icons/react";
import { TID } from "../lib/testIds";
import { toast } from "sonner";

export default function Profile() {
  const nav = useNavigate();
  const { user } = useApp();

  const rows = [
    { icon: UsersThree, label: "Emergency contacts", to: "/contacts" },
    { icon: ShieldStar, label: "Safety Center", to: "/safety" },
    { icon: Gear, label: "Settings", to: "/settings" },
    { icon: Question, label: "Help & Support", to: "/help" },
    { icon: Info, label: "About SHAKI", to: "/about" },
  ];

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Profile" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-28">
        <div className="rounded-2xl bg-white border border-black/5 shadow-ambient p-5 flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-coral flex items-center justify-center text-white font-display font-black text-xl">
            {user.name[0]}
          </div>
          <div className="flex-1">
            <p className="font-display font-bold text-ink">{user.name}</p>
            <p className="text-sm text-slate2">{user.phone}</p>
            <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-widest bg-successGreen/10 text-successGreen px-2 py-0.5 rounded-full">
              {user.role === "driver" ? "Driver partner" : "Verified rider"}
            </span>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-white border border-black/5 shadow-ambient overflow-hidden">
          {rows.map((r, i) => (
            <button
              key={r.label}
              data-testid={TID.settingsRow + "-" + r.label.toLowerCase().replace(/\s+/g, "-")}
              onClick={() => nav(r.to)}
              className={`w-full flex items-center gap-3 p-4 text-left ${i > 0 ? "border-t border-black/5" : ""}`}
            >
              <div className="h-10 w-10 rounded-xl bg-sand flex items-center justify-center">
                <r.icon size={18} weight="duotone" color="#0A1128" />
              </div>
              <p className="flex-1 font-semibold text-ink">{r.label}</p>
              <CaretRight size={16} color="#4A5568" />
            </button>
          ))}
        </div>

        <button
          data-testid={TID.profileLogoutBtn}
          onClick={() => { toast("Logged out"); nav("/login"); }}
          className="mt-5 w-full rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-center gap-3 text-coral font-semibold"
        >
          <SignOut size={18} weight="duotone" /> Log out
        </button>

        <p className="text-center text-xs text-slate2 mt-6">SHAKI v1.0.0 · Made with care for safer journeys</p>
      </div>
      <BottomNav />
    </div>
  );
}
