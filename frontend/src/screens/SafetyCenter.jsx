import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldStar, PhoneCall, UsersThree, Timer, PhoneOutgoing, ArrowRight, CaretRight, Plus } from "@phosphor-icons/react";
import BottomNav from "../components/BottomNav";
import { useApp } from "../context/AppContext";
import { CONTACTS, HELPLINES } from "../data/mock";
import { TID } from "../lib/testIds";
import { toast } from "sonner";

export default function SafetyCenter() {
  const nav = useNavigate();
  const { guardian, setGuardian } = useApp();

  return (
    <div data-testid={TID.safetyCenter} className="h-full bg-ink text-white relative flex flex-col overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-24 -left-16 h-64 w-64 rounded-full bg-coral/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-guardian/50 blur-3xl pointer-events-none" />

      <div className="relative flex-1 overflow-y-auto no-scrollbar pb-28">
        {/* Header */}
        <div className="px-5 pt-8">
          <p className="overline text-coral">Safety Center</p>
          <h1 className="text-3xl font-display font-extrabold mt-2 leading-tight">You are never<br />riding alone.</h1>
          <p className="text-white/60 mt-2 text-sm">Silent monitoring. Trusted contacts. One-tap emergency help.</p>
        </div>

        {/* Massive SOS */}
        <div className="mt-8 flex justify-center">
          <motion.button
            data-testid={TID.sosBigBtn}
            onClick={() => nav("/sos")}
            whileTap={{ scale: 0.92 }}
            className="relative"
          >
            <span className="absolute inset-0 rounded-full bg-coral/40 blur-2xl animate-radar" />
            <span className="absolute inset-4 rounded-full bg-coral/40 animate-radar" style={{ animationDelay: "0.6s" }} />
            <div className="relative h-40 w-40 rounded-full bg-coral flex flex-col items-center justify-center shadow-floating">
              <ShieldStar size={28} weight="fill" color="#fff" />
              <span className="mt-1 text-3xl font-display font-black text-white">SOS</span>
              <span className="text-[10px] uppercase tracking-widest text-white/80">Hold to activate</span>
            </div>
          </motion.button>
        </div>

        {/* Ride Guardian */}
        <div className="px-5 mt-8">
          <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl p-4 flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-coral/20 flex items-center justify-center">
              <ShieldStar size={20} weight="fill" color="#E25E3E" />
            </div>
            <div className="flex-1">
              <p className="font-display font-bold">Ride Guardian</p>
              <p className="text-xs text-white/60">Silently shares live ride with your trusted contacts.</p>
            </div>
            <button
              data-testid={TID.guardianToggle}
              onClick={() => { setGuardian(!guardian); toast(guardian ? "Guardian off" : "Guardian on"); }}
              className={`w-12 h-7 rounded-full p-1 transition-colors ${guardian ? "bg-coral" : "bg-white/20"}`}
            >
              <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${guardian ? "translate-x-5" : ""}`} />
            </button>
          </div>
        </div>

        {/* Quick safety tools */}
        <div className="px-5 mt-4 grid grid-cols-2 gap-2">
          <ToolCard testId={TID.safetyTimerBtn} onClick={() => toast.success("Safety timer set for 15 min")} icon={Timer} title="Safety Timer" body="Get pinged if we don't hear from you." />
          <ToolCard testId={TID.fakeCallBtn} onClick={() => toast("Fake call incoming in 5s…")} icon={PhoneOutgoing} title="Fake Call" body="Trigger a simulated call to escape." />
        </div>

        {/* Helplines */}
        <div className="px-5 mt-6">
          <p className="overline text-white/60 mb-2">Emergency Helplines</p>
          <div className="grid grid-cols-2 gap-2">
            {HELPLINES.map((h) => (
              <a key={h.id} href={`tel:${h.number.replace(/[^\d]/g, "")}`} className="rounded-2xl bg-white/10 border border-white/10 p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-coral/20 flex items-center justify-center">
                  <PhoneCall size={18} weight="duotone" color="#E25E3E" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-white/60 truncate">{h.label}</p>
                  <p className="font-display font-bold">{h.number}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Trusted contacts */}
        <div className="px-5 mt-6">
          <div className="flex items-center justify-between mb-2">
            <p className="overline text-white/60">Trusted Contacts</p>
            <button data-testid={TID.addContactBtn} onClick={() => nav("/contacts")} className="text-xs font-semibold text-coral inline-flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {CONTACTS.map((c) => (
              <div key={c.id} className="min-w-[130px] rounded-2xl bg-white/10 border border-white/10 p-3">
                <div className="h-9 w-9 rounded-full bg-coral/20 flex items-center justify-center text-coral font-display font-bold">
                  {c.name[0]}
                </div>
                <p className="mt-2 font-bold text-sm truncate">{c.name}</p>
                <p className="text-[10px] text-white/50 truncate">{c.relation}</p>
              </div>
            ))}
            <button onClick={() => nav("/contacts")} className="min-w-[130px] rounded-2xl border-2 border-dashed border-white/20 p-3 flex flex-col items-center justify-center text-white/70">
              <Plus size={20} />
              <p className="text-xs font-semibold mt-1">Add</p>
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function ToolCard({ icon: Icon, title, body, onClick, testId }) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} data-testid={testId} onClick={onClick} className="rounded-2xl bg-white/10 border border-white/10 p-4 text-left">
      <div className="h-10 w-10 rounded-xl bg-coral/20 flex items-center justify-center mb-2">
        <Icon size={20} weight="duotone" color="#E25E3E" />
      </div>
      <p className="font-display font-bold">{title}</p>
      <p className="text-xs text-white/60 mt-1">{body}</p>
    </motion.button>
  );
}
