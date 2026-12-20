import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldStar } from "@phosphor-icons/react";
import { TID } from "../lib/testIds";

export default function Splash() {
  const nav = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => nav("/onboarding"), 1800);
    return () => clearTimeout(t);
  }, [nav]);

  return (
    <div data-testid={TID.splash} className="h-full w-full flex flex-col items-center justify-center bg-ink text-white relative overflow-hidden">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <div className="absolute inset-0 rounded-full bg-coral/40 blur-2xl animate-radar" />
        <div className="relative h-24 w-24 rounded-3xl bg-coral flex items-center justify-center shadow-floating">
          <ShieldStar size={44} weight="fill" color="#fff" />
        </div>
      </motion.div>
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-8 text-5xl font-display font-extrabold tracking-tight"
      >
        SHAKI
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 0.4 }}
        className="mt-2 text-sm tracking-[0.35em] uppercase"
      >
        ride · safe · rise
      </motion.p>
    </div>
  );
}
