import { motion } from "framer-motion";

export function PrimaryButton({ children, onClick, className = "", disabled, testId, type = "button" }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -1 }}
      type={type}
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={`w-full rounded-full py-4 px-6 font-semibold bg-coral text-white shadow-floating disabled:opacity-40 disabled:shadow-none ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function SecondaryButton({ children, onClick, className = "", testId, type = "button" }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      type={type}
      data-testid={testId}
      onClick={onClick}
      className={`w-full rounded-full py-4 px-6 font-semibold bg-white text-ink border border-black/10 ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function GhostButton({ children, onClick, className = "", testId, type = "button" }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      type={type}
      data-testid={testId}
      onClick={onClick}
      className={`rounded-full py-2 px-4 font-semibold text-ink/70 hover:text-ink ${className}`}
    >
      {children}
    </motion.button>
  );
}
