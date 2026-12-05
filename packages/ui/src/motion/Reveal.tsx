'use client';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
export function Reveal({ children, index = 0 }: { children: ReactNode; index?: number }) {
  return (
    <motion.div
      style={{ display: 'grid', minWidth: 0 }}
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      whileHover={{ y: -3 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
