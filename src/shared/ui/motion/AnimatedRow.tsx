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

interface AnimatedRowProps extends HTMLAttributes<HTMLTableRowElement> {
  index: number;
}

/**
 * Fila de tabla con animación escalonada según el índice.
 * Reemplaza <tr> en tablas de datos.
 */
export const AnimatedRow = motion.tr;

export function useRowVariants() {
  return rowVariants;
}
