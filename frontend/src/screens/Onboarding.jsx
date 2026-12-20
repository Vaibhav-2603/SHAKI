import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, MapPinLine, UsersThree } from "@phosphor-icons/react";
import { PrimaryButton, GhostButton } from "../components/PrimaryButton";
import { TID } from "../lib/testIds";

const slides = [
  {
    icon: ShieldCheck,
    title: "Every ride, watched over.",
    body: "Ride Guardian shares your live trip with trusted contacts, silently and automatically.",
    img: "https://images.unsplash.com/photo-1760275496440-fe0d42bfcd49?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjd8MHwxfHNlYXJjaHw0fHx3b21lbiUyMHdhbGtpbmclMjBzYWZlJTIwY2l0eXxlbnwwfHx8fDE3ODUzMjc3NjZ8MA&ixlib=rb-4.1.0&q=85",
  },
  {
    icon: UsersThree,
    title: "Verified woman drivers.",
    body: "Every SHAKI Pink driver is background-checked and trained for safe, respectful journeys.",
    img: "https://images.unsplash.com/photo-1527593167147-e9c94a5883e6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODF8MHwxfHNlYXJjaHwyfHx3b21hbiUyMGRyaXZpbmclMjBjYXIlMjBjb25maWRlbnR8ZW58MHx8fHwxNzg1MzI3NzY2fDA&ixlib=rb-4.1.0&q=85",
  },
  {
    icon: MapPinLine,
    title: "One tap for help.",
    body: "SOS reaches emergency services, family and the SHAKI safety desk in under 3 seconds.",
    img: "https://images.pexels.com/photos/37323513/pexels-photo-37323513.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const S = slides[i];
  const last = i === slides.length - 1;

  const next = () => (last ? nav("/login") : setI(i + 1));

  return (
    <div className="h-full w-full flex flex-col">
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={S.img}
            src={S.img}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 h-full w-full object-cover"
            alt=""
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/10 via-transparent to-sand" />
        <div className="absolute top-5 right-5">
          <GhostButton testId={TID.onboardingSkip} onClick={() => nav("/login")} className="text-white/90">Skip</GhostButton>
        </div>
      </div>

      <div className="bg-sand -mt-6 rounded-t-3xl p-6 pb-8">
        <div className="flex items-center gap-1.5 mb-5">
          {slides.map((_, idx) => (
            <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-coral" : "w-4 bg-black/10"}`} />
          ))}
        </div>
        <div className="h-11 w-11 rounded-2xl bg-white flex items-center justify-center shadow-ambient mb-4">
          <S.icon size={22} weight="duotone" color="#E25E3E" />
        </div>
        <h1 className="text-3xl font-display font-extrabold text-ink leading-tight">{S.title}</h1>
        <p className="mt-3 text-slate2 text-[15px] leading-relaxed">{S.body}</p>
        <div className="mt-6">
          <PrimaryButton testId={last ? TID.onboardingStart : TID.onboardingNext} onClick={next}>
            {last ? "Get started" : "Next"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
