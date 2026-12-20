import ScreenHeader from "../components/ScreenHeader";
import BottomNav from "../components/BottomNav";
import { NOTIFICATIONS } from "../data/mock";
import { Bell, ShieldStar, Wallet, CarSimple, Sparkle } from "@phosphor-icons/react";
import { TID } from "../lib/testIds";

const iconFor = (t) => ({ safety: ShieldStar, wallet: Wallet, ride: CarSimple, promo: Sparkle }[t] || Bell);

export default function Notifications() {
  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Notifications" subtitle="Ride alerts & safety updates" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-28 space-y-2">
        {NOTIFICATIONS.map((n) => {
          const Icon = iconFor(n.type);
          return (
            <div key={n.id} data-testid={TID.notifItem + "-" + n.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-coral/10 flex items-center justify-center flex-shrink-0">
                <Icon size={18} weight="duotone" color="#E25E3E" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink truncate">{n.title}</p>
                  <span className="text-[10px] text-slate2 flex-shrink-0">{n.time}</span>
                </div>
                <p className="text-sm text-slate2 mt-1">{n.body}</p>
              </div>
            </div>
          );
        })}
      </div>
      <BottomNav />
    </div>
  );
}
