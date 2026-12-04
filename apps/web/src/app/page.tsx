import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { DemoBox, PageContainer, StatCard, StatusChip, demoStages, demoStats } from '@jobtrack/ui';
import { DatabaseCard } from '@/components/DatabaseCard';
import { HealthCard } from '@/components/HealthCard';

export default function HomePage() {
  return (
    <PageContainer>
      <Typography variant="h3" component="h1">
        JobTrack
      </Typography>
      <Typography color="text.secondary">
        Foundation ready. Every layer below is wired: UI library, API client, API and database.
      </Typography>

      <DemoBox title="Testing component library">
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          }}
        >
          {demoStats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </Box>
        <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 2, flexWrap: 'wrap' }}>
          {demoStages.map((stage) => (
            <StatusChip key={stage.label} {...stage} />
          ))}
        </Stack>
      </DemoBox>

      <HealthCard />
      <DatabaseCard />
    </PageContainer>
  );
}
