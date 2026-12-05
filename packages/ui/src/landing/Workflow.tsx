'use client';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
export interface Step {
  tab: string;
  title: string;
  body: string;
  fields: readonly { label: string; value: string }[];
}
export function Workflow({ steps }: { steps: readonly Step[] }) {
  const [active, setActive] = useState(0);
  return (
    <Box>
      <Tabs
        value={active}
        onChange={(_, value: number) => setActive(value)}
        variant="fullWidth"
        aria-label="Steps"
        sx={{ maxWidth: 520 }}
      >
        {steps.map((step, index) => (
          <Tab
            key={step.tab}
            label={step.tab}
            id={`step-${index}`}
            aria-controls={`step-panel-${index}`}
          />
        ))}
      </Tabs>
      {steps.map((step, index) => (
        <Box
          key={step.tab}
          role="tabpanel"
          id={`step-panel-${index}`}
          aria-labelledby={`step-${index}`}
          hidden={active !== index}
          sx={{ mt: 2 }}
        >
          {active === index && (
            <Paper
              variant="raised"
              sx={{
                p: { xs: 2, md: 3 },
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '1fr 1fr' },
                alignItems: 'center',
              }}
            >
              <Box>
                <Typography variant="h3">{step.title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 440 }}>
                  {step.body}
                </Typography>
              </Box>
              <Stack spacing={1}>
                {step.fields.map((field, i) => (
                  <motion.div
                    key={field.label}
                    initial={{ x: 24 }}
                    animate={{ x: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Paper
                      variant="sunken"
                      sx={{
                        px: 1.5,
                        py: 1.25,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 2,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {field.label}
                      </Typography>
                      <Typography variant="subtitle2" sx={{ textAlign: 'right' }}>
                        {field.value}
                      </Typography>
                    </Paper>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          )}
        </Box>
      ))}
    </Box>
  );
}
