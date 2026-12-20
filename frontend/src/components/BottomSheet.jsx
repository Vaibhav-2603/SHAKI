import { motion } from "framer-motion";

export default function BottomSheet({ children, className = "" }) {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 26, stiffness: 220 }}
      className={`absolute left-0 right-0 bottom-0 rounded-t-3xl bg-white shadow-sheet z-30 ${className}`}
    >
      <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto my-3" />
      <div className="px-5 pb-6">{children}</div>
    </motion.div>
  );
}
