'use client';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
export interface FeatureCardProps {
  title: string;
  body: string;
}
export function FeatureCard({ title, body }: FeatureCardProps) {
  return (
    <Card>
      <CardContent>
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
