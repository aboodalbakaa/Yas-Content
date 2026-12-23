export const ease = {
  out: [0.2, 0.8, 0.2, 1] as const,
  in: [0.4, 0, 1, 1] as const,
};

export const dur = { fast: 0.16, base: 0.28, arrive: 0.86 } as const;

export const arrive = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0 },
};

export const arriveTransition = { duration: dur.arrive, ease: ease.out };
