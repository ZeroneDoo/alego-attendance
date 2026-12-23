import { useReducedMotion, type Variants } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;
export const enter = { duration: 0.25, ease };
export const leave = { duration: 0.17, ease };

export function usePatterns() {
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : enter;
  const exit = reduced ? { duration: 0 } : leave;
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: exit }, transition };
  const fadeUp = { ...fade, initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };
  const item: Variants = {
    hidden: fadeUp.initial,
    visible: (index = 0) => ({
      ...fadeUp.animate,
      transition: { ...transition, delay: reduced ? 0 : Math.min(index, 5) * 0.05 },
    }),
  };
  return {
    fade, fadeUp,
    stagger: { initial: "hidden", animate: "visible" },
    item,
    press: reduced ? {} : {
      whileTap: { scale: 0.96 },
      transition: { type: "spring" as const, stiffness: 400, damping: 26, mass: 0.8 },
    },
    dropdown: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.95, transition: exit },
      transition,
    },
    collapse: {
      initial: { height: 0, opacity: 0 },
      animate: { height: "auto", opacity: 1 },
      exit: { height: 0, opacity: 0, transition: exit },
      transition,
    },
  };
}
