import ScreenHeader from "../components/ScreenHeader";
import { Question, ChatCircleDots, PhoneCall, EnvelopeSimple, CaretRight } from "@phosphor-icons/react";

const FAQS = [
  { q: "What is Ride Guardian?", a: "It silently shares your live ride with 3 trusted contacts until you reach safely." },
  { q: "Are all drivers women?", a: "SHAKI Pink and Pink Auto rides are 100% woman-driven and background-verified." },
  { q: "How does SOS work?", a: "Hold the SOS button. We alert your contacts, SHAKI safety desk and share live location." },
  { q: "Cancellation policy?", a: "Free until driver arrives. Small fee after that to compensate driver." },
];

export default function Help() {
  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Help & Support" subtitle="We're here 24×7" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-6">
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: ChatCircleDots, label: "Chat" },
            { icon: PhoneCall, label: "Call" },
            { icon: EnvelopeSimple, label: "Email" },
          ].map((x) => (
            <button key={x.label} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-xl bg-coral/10 flex items-center justify-center">
                <x.icon size={18} weight="duotone" color="#E25E3E" />
              </div>
              <p className="text-xs font-semibold text-ink">{x.label}</p>
            </button>
          ))}
        </div>

        <p className="overline text-slate2 mt-6 mb-2">FAQs</p>
        <div className="rounded-2xl bg-white border border-black/5 shadow-ambient overflow-hidden">
          {FAQS.map((f, i) => (
            <details key={i} className={`p-4 ${i > 0 ? "border-t border-black/5" : ""}`}>
              <summary className="cursor-pointer flex items-center gap-3">
                <Question size={18} weight="duotone" color="#E25E3E" />
                <p className="font-semibold text-ink flex-1">{f.q}</p>
                <CaretRight size={14} />
              </summary>
              <p className="mt-2 text-sm text-slate2 pl-6">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
