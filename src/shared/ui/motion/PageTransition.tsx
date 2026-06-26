import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

const variants = {
  hidden:  { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
};

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Envuelve el contenido de una página con una animación suave de entrada.
 * Usar en cada página: <PageTransition>...</PageTransition>
 */
export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
