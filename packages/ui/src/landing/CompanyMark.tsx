'use client';
import Avatar from '@mui/material/Avatar';
export function CompanyMark({ name }: { name: string }) {
  return (
    <Avatar
      variant="rounded"
      aria-hidden
      sx={{
        width: 32,
        height: 32,
        fontSize: 14,
        fontWeight: 800,
        bgcolor: 'primary.light',
        color: 'text.primary',
      }}
    >
      {name.charAt(0)}
    </Avatar>
  );
}
