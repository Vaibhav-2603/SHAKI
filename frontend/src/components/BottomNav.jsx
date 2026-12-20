import { NavLink, useLocation } from "react-router-dom";
import { House, MapTrifold, ShieldStar, User } from "@phosphor-icons/react";
import { TID } from "../lib/testIds";

const items = [
  { to: "/home", label: "Home", icon: House, tid: TID.bottomNavHome },
  { to: "/rides", label: "Rides", icon: MapTrifold, tid: TID.bottomNavRides },
  { to: "/safety", label: "Safety", icon: ShieldStar, tid: TID.bottomNavSafety },
  { to: "/profile", label: "Profile", icon: User, tid: TID.bottomNavProfile },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-40 px-4 pb-3 pt-2 backdrop-blur-xl bg-white/85 border-t border-black/5">
      <div className="flex justify-between items-center">
        {items.map(({ to, label, icon: Icon, tid }) => {
          const active = pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              data-testid={tid}
              className="flex flex-col items-center gap-1 py-1 flex-1"
            >
              <div className={`p-2 rounded-full transition-colors ${active ? "bg-coral text-white" : "text-ink/70"}`}>
                <Icon size={20} weight={active ? "fill" : "regular"} />
              </div>
              <span className={`text-[10px] font-semibold ${active ? "text-coral" : "text-ink/60"}`}>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
