'use client';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { Reveal } from '../motion/Reveal';
export interface Step {
  title: string;
  body: string;
}
export function Steps({ steps }: { steps: readonly Step[] }) {
  return (
    <Box
      component="ol"
      sx={{
        listStyle: 'none',
        p: 0,
        m: 0,
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: `repeat(${steps.length}, minmax(0, 1fr))`,
        },
      }}
    >
      {steps.map((step, index) => (
        <Box component="li" key={step.title} sx={{ display: 'grid' }}>
          <Reveal index={index}>
            <Card>
              <CardContent>
                <Typography variant="h4" component="span" color="primary" aria-hidden>
                  {index + 1}
                </Typography>
                <Typography variant="h3" sx={{ mt: 0.5, mb: 0.5 }}>
                  {step.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.body}
                </Typography>
              </CardContent>
            </Card>
          </Reveal>
        </Box>
      ))}
    </Box>
  );
}
