import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Handbag, SteeringWheel, CheckCircle } from "@phosphor-icons/react";
import { PrimaryButton } from "../components/PrimaryButton";
import { useApp } from "../context/AppContext";
import { TID } from "../lib/testIds";
import { enablePush } from "../lib/push";
import { toast } from "sonner";

export default function RoleSelection() {
  const [role, setRole] = useState("passenger");
  const nav = useNavigate();
  const { setUser, user } = useApp();

  const proceed = async () => {
    setUser({ ...user, role });
    enablePush(user.name).then((r) => {
      if (r.ok) toast.success("Push notifications on");
    });
    if (role === "driver") {
      const kycId = localStorage.getItem("shaki_driver_kyc_id");
      // If no prior KYC, route through onboarding first
      if (!kycId) return nav("/driver/onboarding");
    }
    nav(role === "driver" ? "/driver" : "/home");
  };

  return (
    <div className="h-full flex flex-col bg-sand p-6">
      <div className="pt-8">
        <p className="overline text-coral">Step 03</p>
        <h1 className="mt-2 text-3xl font-display font-extrabold text-ink leading-tight">How are you<br />riding with us?</h1>
        <p className="mt-2 text-slate2">You can switch anytime from Profile.</p>
      </div>

      <div className="mt-6 space-y-3">
        <RoleCard
          testId={TID.rolePassenger}
          active={role === "passenger"}
          onClick={() => setRole("passenger")}
          icon={Handbag}
          title="I'm a passenger"
          body="Book safe rides with verified woman drivers."
        />
        <RoleCard
          testId={TID.roleDriver}
          active={role === "driver"}
          onClick={() => setRole("driver")}
          icon={SteeringWheel}
          title="I'm a driver partner"
          body="Earn on your terms with SHAKI's woman-first driver network."
        />
      </div>

      <div className="mt-auto pt-6 pb-2">
        <PrimaryButton testId={TID.roleContinueBtn} onClick={proceed}>
          Continue as {role === "driver" ? "Driver" : "Passenger"}
        </PrimaryButton>
      </div>
    </div>
  );
}

function RoleCard({ active, onClick, icon: Icon, title, body, testId }) {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      className={`w-full text-left rounded-2xl p-5 border transition-all ${
        active ? "bg-ink text-white border-ink shadow-floating" : "bg-white border-black/5 shadow-ambient"
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${active ? "bg-coral" : "bg-sand"}`}>
          <Icon size={22} weight="duotone" color={active ? "#fff" : "#0A1128"} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-display font-bold text-lg">{title}</p>
            {active && <CheckCircle size={18} weight="fill" color="#E25E3E" />}
          </div>
          <p className={`text-sm mt-1 ${active ? "text-white/70" : "text-slate2"}`}>{body}</p>
        </div>
      </div>
    </button>
  );
}
