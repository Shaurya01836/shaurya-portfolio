import { motion, useReducedMotion } from "framer-motion";

export function NameUnderline() {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 12"
      preserveAspectRatio="none"
      className="pointer-events-none block h-1.5 w-full text-[#9474d1] dark:text-[#CDBDFF] sm:h-2"
    >
      <motion.path
        d="M3 8 C58 2 118 3 168 6 S253 10 316 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        initial={reduceMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: "easeOut" }}
      />
    </svg>
  );
}
