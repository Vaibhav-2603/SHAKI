import { CaretLeft } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { TID } from "../lib/testIds";

export default function ScreenHeader({ title, subtitle, right, backTo, transparent = false }) {
  const nav = useNavigate();
  return (
    <div className={`px-5 pt-6 pb-3 flex items-center gap-3 ${transparent ? "" : "bg-sand"}`}>
      <button
        data-testid={TID.backBtn}
        onClick={() => (backTo ? nav(backTo) : nav(-1))}
        className="h-10 w-10 rounded-full bg-white border border-black/5 flex items-center justify-center shadow-ambient"
      >
        <CaretLeft size={18} weight="bold" />
      </button>
      <div className="flex-1 min-w-0">
        {title && <h1 className="text-xl font-display font-bold text-ink truncate">{title}</h1>}
        {subtitle && <p className="text-sm text-slate2 truncate">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
