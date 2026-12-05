'use client';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
export interface AutoSliderProps {
  children: ReactNode;
  label: string;
  interval?: number;
  slideWidth?: number;
}
const GAP = 12;
export function AutoSlider({
  children,
  label,
  interval = 3200,
  slideWidth = 264,
}: AutoSliderProps) {
  const slides = Children.toArray(children),
    viewport = useRef<HTMLDivElement>(null),
    x = useMotionValue(0),
    reduced = useReducedMotion();
  const [width, setWidth] = useState(0),
    [index, setIndex] = useState(0),
    [hovered, setHovered] = useState(false),
    [focused, setFocused] = useState(false),
    [dragging, setDragging] = useState(false),
    [stopped, setStopped] = useState(false);
  const step = slideWidth + GAP,
    maxOffset = Math.max(0, slides.length * step - GAP - width),
    last = Math.ceil(maxOffset / step),
    paused = hovered || focused || dragging || stopped || Boolean(reduced);
  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (dragging) return;
    const controls = animate(x, -Math.min(index * step, maxOffset), {
      type: 'spring',
      stiffness: 220,
      damping: 32,
    });
    return () => controls.stop();
  }, [index, step, maxOffset, dragging, x]);
  useEffect(() => {
    if (paused || last === 0) return;
    const timer = window.setInterval(() => setIndex((i) => (i >= last ? 0 : i + 1)), interval);
    return () => window.clearInterval(timer);
  }, [paused, last, interval]);
  const go = (next: number) => setIndex(Math.max(0, Math.min(last, next)));
  return (
    <Box
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      sx={{ minWidth: 0 }}
    >
      <Box
        ref={viewport}
        sx={{ overflow: 'hidden', py: 0.5, cursor: 'grab', touchAction: 'pan-y' }}
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -maxOffset, right: 0 }}
          dragElastic={0.08}
          dragMomentum={false}
          style={{ x, display: 'flex', gap: GAP, width: 'max-content' }}
          onDragStart={() => setDragging(true)}
          onDragEnd={() => {
            go(Math.round(-x.get() / step));
            setDragging(false);
          }}
        >
          {slides.map((slide, i) => (
            <Box key={i} sx={{ width: slideWidth, display: 'grid', userSelect: 'none' }}>
              {slide}
            </Box>
          ))}
        </motion.div>
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 1, justifyContent: 'flex-end' }}>
        <Button size="small" color="secondary" onClick={() => setStopped((s) => !s)}>
          {stopped ? 'Play' : 'Pause'}
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="secondary"
          onClick={() => go(index - 1)}
          disabled={index === 0}
        >
          Previous
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="secondary"
          onClick={() => go(index + 1)}
          disabled={index >= last}
        >
          Next
        </Button>
      </Stack>
    </Box>
  );
}
