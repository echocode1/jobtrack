'use client';
import { motion } from 'framer-motion';
import Typography, { type TypographyProps } from '@mui/material/Typography';
export interface AnimatedTitleProps {
  text: string;
  variant?: TypographyProps['variant'];
  as?: 'h1' | 'h2' | 'h3';
}
export function AnimatedTitle({ text, variant = 'h2', as = 'h2' }: AnimatedTitleProps) {
  return (
    <Typography variant={variant} component={as}>
      {text.split(' ').map((word, index) => (
        <span key={`${word}-${index}`}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: '0.45em' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {word}
          </motion.span>{' '}
        </span>
      ))}
    </Typography>
  );
}
