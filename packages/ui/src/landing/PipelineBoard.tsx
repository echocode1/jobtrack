'use client';
import { useEffect, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
const columns = ['Applied', 'Interview', 'Offer'] as const;
const fixed = [
  { role: 'Frontend engineer', company: 'Kora Labs', column: 0 },
  { role: 'API developer', company: 'Northwind', column: 1 },
];
function Job({
  role,
  company,
  active = false,
}: {
  role: string;
  company: string;
  active?: boolean;
}) {
  return (
    <Card sx={active ? { borderColor: 'primary.main', borderWidth: 2 } : undefined}>
      <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
        <Typography variant="subtitle2" sx={{ lineHeight: 1.3 }}>
          {role}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {company}
        </Typography>
      </CardContent>
    </Card>
  );
}
export function PipelineBoard() {
  const [stage, setStage] = useState(0),
    reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setStage((s) => (s + 1) % columns.length), 2200);
    return () => window.clearInterval(timer);
  }, [reduced]);
  return (
    <Paper
      variant="sunken"
      sx={{ p: 1, borderRadius: 4, minWidth: 0 }}
      aria-label="Sample pipeline"
    >
      <LayoutGroup>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 1 }}>
          {columns.map((name, column) => (
            <Box key={name} sx={{ display: 'grid', gap: 1, alignContent: 'start', minHeight: 208 }}>
              <Typography variant="overline" color="text.secondary" sx={{ px: 0.5 }}>
                {name}
              </Typography>
              {stage === column && (
                <motion.div
                  layoutId="moving-job"
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                >
                  <Job role="Full-stack developer" company="Brightpath" active />
                </motion.div>
              )}
              {fixed
                .filter((job) => job.column === column)
                .map((job) => (
                  <motion.div key={job.company} layout="position">
                    <Job role={job.role} company={job.company} />
                  </motion.div>
                ))}
            </Box>
          ))}
        </Box>
      </LayoutGroup>
    </Paper>
  );
}
