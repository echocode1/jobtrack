'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
import { CompanyMark } from './CompanyMark';
function Tile({
  title,
  body,
  ink = false,
  children,
}: {
  title: string;
  body: string;
  ink?: boolean;
  children: ReactNode;
}) {
  const content = (
    <Box sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="h3">{title}</Typography>
        <Typography variant="body2" sx={{ mt: 0.75, opacity: 0.78, maxWidth: 420 }}>
          {body}
        </Typography>
      </Box>
      <Box sx={{ mt: 'auto' }}>{children}</Box>
    </Box>
  );
  return (
    <motion.div
      style={{ display: 'grid', minWidth: 0 }}
      initial={{ y: 22 }}
      whileInView={{ y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4 }}
    >
      <Box sx={{ display: 'grid', gridColumn: '1', minWidth: 0 }}>
        {ink ? <Paper variant="ink">{content}</Paper> : <Card>{content}</Card>}
      </Box>
    </motion.div>
  );
}
const pipeline = [
  { stage: 'Wishlist', count: 9 },
  { stage: 'Applied', count: 24 },
  { stage: 'Interview', count: 5 },
  { stage: 'Offer', count: 1 },
];
function Row({ name, detail, tag }: { name: string; detail: string; tag: string }) {
  return (
    <Paper
      variant="sunken"
      sx={{ p: 1, display: 'flex', gap: 1, alignItems: 'center', color: 'text.primary' }}
    >
      <CompanyMark name={name} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          {name}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap component="p">
          {detail}
        </Typography>
      </Box>
      <Chip size="small" label={tag} />
    </Paper>
  );
}
export function Bento() {
  const columns = (span: number) => ({
    display: 'grid',
    minWidth: 0,
    gridColumn: { md: `span ${span}` },
  });
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(6,minmax(0,1fr))' },
      }}
    >
      <Box sx={columns(4)}>
        <Tile
          ink
          title="A pipeline you can read at a glance"
          body="See how many roles sit at each stage and where your search is getting stuck."
        >
          <Stack spacing={1.25}>
            {pipeline.map((item) => (
              <Box
                key={item.stage}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '76px 1fr 24px',
                  gap: 1.5,
                  alignItems: 'center',
                }}
              >
                <Typography variant="caption">{item.stage}</Typography>
                <LinearProgress
                  variant="determinate"
                  value={(item.count / 24) * 100}
                  aria-label={`${item.stage}: ${item.count} sample roles`}
                />
                <Typography variant="subtitle2" sx={{ textAlign: 'right' }}>
                  {item.count}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Tile>
      </Box>
      <Box sx={columns(2)}>
        <Tile
          title="Follow-ups you won’t miss"
          body="Set a date, then see what is due in the notification bell or get a daily email reminder."
        >
          <Stack spacing={1}>
            <Row name="Kora Labs" detail="Email the recruiter" tag="Today" />
            <Row name="Tallis" detail="Ask for an update" tag="Tue" />
          </Stack>
        </Tile>
      </Box>
      <Box sx={columns(2)}>
        <Tile
          title="Contacts beside the role"
          body="The recruiter and hiring manager stay with the application."
        >
          <Stack spacing={1}>
            <Row name="Amara O." detail="Recruiter, Northwind" tag="Email" />
            <Row name="Daniel K." detail="Team lead, Northwind" tag="Call" />
          </Stack>
        </Tile>
      </Box>
      <Box sx={columns(2)}>
        <Tile
          title="Notes while it is fresh"
          body="Keep what was said before the next conversation."
        >
          <Paper variant="sunken" sx={{ p: 1.5, borderLeft: 3, borderColor: 'primary.main' }}>
            <Typography variant="body2">
              Asked about API design. Prepare a rate limiting example.
            </Typography>
          </Paper>
        </Tile>
      </Box>
      <Box sx={columns(2)}>
        <Tile
          title="Every detail in one record"
          body="Company, role, link, salary range and dates together."
        >
          <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
            {['Remote', 'Full-time', 'Job link', 'Salary range', 'Date applied'].map((tag) => (
              <Chip key={tag} label={tag} variant="outlined" />
            ))}
          </Stack>
        </Tile>
      </Box>
      <Box sx={columns(3)}>
        <Tile
          title="A first draft for your cover letter"
          body="Turn a few lines about your experience into a draft you can review and copy for the role."
        >
          <Paper variant="sunken" sx={{ p: 1.5 }}>
            <Typography variant="caption" color="text.secondary">
              Cover letter draft
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              I’m excited to bring my experience to this role…
            </Typography>
          </Paper>
        </Tile>
      </Box>
      <Box sx={columns(3)}>
        <Tile
          title="Take your tracker with you"
          body="Export your applications to CSV, including stages, dates, salary details and follow-ups."
        >
          <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
            {['Company', 'Role', 'Stage', 'Follow-up'].map((tag) => (
              <Chip key={tag} label={tag} variant="outlined" />
            ))}
          </Stack>
        </Tile>
      </Box>
    </Box>
  );
}
