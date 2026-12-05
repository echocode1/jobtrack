'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
export interface FeatureCardProps {
  title: string;
  body: string;
  icon?: ReactNode;
}
export function FeatureCard({ title, body, icon }: FeatureCardProps) {
  return (
    <Card>
      <CardContent>
        {icon && (
          <Box aria-hidden sx={{ display: 'flex', color: 'primary.main', mb: 1 }}>
            {icon}
          </Box>
        )}
        <Typography variant="h3" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {body}
        </Typography>
      </CardContent>
    </Card>
  );
}
