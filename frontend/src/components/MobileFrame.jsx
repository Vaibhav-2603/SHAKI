import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

export default function MobileFrame() {
  const location = useLocation();
  return (
    <div className="shaki-desktop-bg min-h-screen w-full flex items-center justify-center md:p-6">
      <div className="relative w-full md:max-w-[420px] md:h-[880px] md:rounded-[36px] md:shadow-frame md:border md:border-black/5 bg-sand overflow-hidden h-[100svh]">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
