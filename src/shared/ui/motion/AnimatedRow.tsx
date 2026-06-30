import { motion } from 'framer-motion';
import type { HTMLAttributes } from 'react';

const rowVariants = {
  hidden:  { opacity: 0, x: -6 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.03, duration: 0.18, ease: 'easeOut' },
  }),
};

export interface AnimatedRowProps extends HTMLAttributes<HTMLTableRowElement> {
  index: number;
}

/**
 * Fila de tabla con animacion escalonada segun el indice.
 * Reemplaza <tr> en tablas de datos.
 */
export const AnimatedRow = motion.tr;

export function useRowVariants() {
  return rowVariants;
}
