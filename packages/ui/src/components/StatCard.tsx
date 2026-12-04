'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
}

/** A single headline number. The dashboard section builds its summary row from these. */
export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <Typography variant="overline" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" component="p" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
          {value}
        </Typography>
        {hint && (
          <Box sx={{ mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              {hint}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
