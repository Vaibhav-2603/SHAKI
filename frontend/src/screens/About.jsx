import ScreenHeader from "../components/ScreenHeader";
import { ShieldStar, Sparkle, UsersThree } from "@phosphor-icons/react";

export default function About() {
  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="About SHAKI" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-6">
        <div className="rounded-3xl bg-ink text-white p-6 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
          <div className="h-14 w-14 rounded-2xl bg-coral flex items-center justify-center shadow-floating">
            <ShieldStar size={26} weight="fill" color="#fff" />
          </div>
          <h2 className="mt-4 text-2xl font-display font-extrabold">Rides designed<br />around her safety.</h2>
          <p className="mt-2 text-white/70 text-sm">SHAKI is a women-first ride platform. Every driver is verified. Every ride is watched over.</p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            { icon: ShieldStar, k: "24×7", v: "Safety desk" },
            { icon: UsersThree, k: "12k+", v: "Verified drivers" },
            { icon: Sparkle, k: "4.9★", v: "Avg. rating" },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-3 text-center">
              <s.icon size={18} weight="duotone" color="#E25E3E" className="mx-auto" />
              <p className="mt-1 font-display font-bold text-ink">{s.k}</p>
              <p className="text-[10px] text-slate2">{s.v}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-slate2 leading-relaxed text-sm">
          SHAKI began with a simple belief — that every woman deserves to travel without fear, at any hour of the day.
          Our verified woman drivers, silent Ride Guardian and instant SOS work together so you can move through the city with confidence.
        </p>

        <p className="mt-6 text-center text-xs text-slate2">v1.0.0 · © SHAKI Mobility</p>
      </div>
    </div>
  );
}
