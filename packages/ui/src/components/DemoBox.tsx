'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export interface DemoBoxProps {
  title?: string;
  children?: ReactNode;
}

/** Proof that the shared component library is wired into the app. Delete when no longer needed. */
export function DemoBox({ title = 'Testing component library', children }: DemoBoxProps) {
  return (
    <Box
      sx={{
        p: 3,
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
      }}
    >
      <Typography variant="h6" component="p" gutterBottom>
        {title}
      </Typography>
      {children}
    </Box>
  );
}
