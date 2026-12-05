'use client';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
import { sampleBoard, sampleStats, sampleWeek } from '../demo/demoData';
import { CompanyMark } from './CompanyMark';
export function ProductWindow() {
  return (
    <motion.div
      initial={{ y: 40, rotateX: 7 }}
      animate={{ y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
      style={{ transformPerspective: 1400 }}
    >
      <Paper
        variant="raised"
        aria-label="Preview of the dashboard with sample data"
        sx={{ overflow: 'hidden', textAlign: 'left' }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 1.25,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          {[0, 1, 2].map((dot) => (
            <Box
              key={dot}
              sx={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                bgcolor: dot ? 'divider' : 'primary.main',
              }}
            />
          ))}
          <Typography variant="subtitle2" sx={{ ml: 1, flexGrow: 1 }}>
            My job search
          </Typography>
          <Chip size="small" label="Sample data" />
        </Stack>
        <Box sx={{ p: { xs: 1.5, md: 2 }, display: 'grid', gap: 1.5 }}>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: {
                xs: 'repeat(2,minmax(0,1fr))',
                md: 'repeat(3,minmax(0,1fr)) minmax(0,1.5fr)',
              },
            }}
          >
            {sampleStats.map((stat) => (
              <Paper key={stat.label} variant="sunken" sx={{ p: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  {stat.label}
                </Typography>
                <Typography variant="h4" component="p">
                  {stat.value}
                </Typography>
              </Paper>
            ))}
            <Paper
              variant="sunken"
              sx={{ p: 1.5, display: 'flex', alignItems: 'flex-end', gap: 0.75, height: 78 }}
            >
              {sampleWeek.map((day, index) => (
                <Box
                  key={index}
                  sx={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end' }}
                >
                  <motion.div
                    initial={{ scaleY: 0.15 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.3 + index * 0.07, duration: 0.5 }}
                    style={{ width: '100%', height: `${day}%`, transformOrigin: 'bottom' }}
                  >
                    <Box
                      sx={{
                        height: '100%',
                        borderRadius: 1,
                        bgcolor: day > 75 ? 'primary.main' : 'divider',
                      }}
                    />
                  </motion.div>
                </Box>
              ))}
            </Paper>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                sm: 'repeat(2,minmax(0,1fr))',
                md: 'repeat(4,minmax(0,1fr))',
              },
            }}
          >
            {sampleBoard.map((column, columnIndex) => (
              <Paper
                key={column.stage}
                variant="sunken"
                sx={{
                  p: 1,
                  display: { xs: columnIndex > 1 ? 'none' : 'grid', sm: 'grid' },
                  gap: 1,
                  alignContent: 'start',
                }}
              >
                <Stack direction="row" sx={{ justifyContent: 'space-between', px: 0.5 }}>
                  <Typography variant="subtitle2">{column.stage}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {column.jobs.length}
                  </Typography>
                </Stack>
                {column.jobs.map((job) => (
                  <motion.div key={job.company} whileHover={{ y: -3 }}>
                    <Card sx={{ p: 1.25, borderRadius: '12px' }}>
                      <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                        <CompanyMark name={job.company} />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap>
                            {job.role}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap component="p">
                            {job.company}
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        size="small"
                        label={job.note}
                        sx={{ mt: 1 }}
                        color={column.stage === 'Offer' ? 'primary' : 'default'}
                      />
                    </Card>
                  </motion.div>
                ))}
              </Paper>
            ))}
          </Box>
        </Box>
      </Paper>
    </motion.div>
  );
}
