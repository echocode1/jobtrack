'use client';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
export interface FaqItem {
  question: string;
  answer: string;
}
export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <Box>
      {items.map((item, index) => (
        <Accordion key={item.question} defaultExpanded={index === 0}>
          <AccordionSummary
            expandIcon={<ExpandMoreRounded />}
            id={`faq-${index}`}
            aria-controls={`faq-${index}-answer`}
          >
            <Typography variant="body1" component="span" sx={{ fontWeight: 700 }}>
              {item.question}
            </Typography>
          </AccordionSummary>
          <AccordionDetails id={`faq-${index}-answer`}>
            <Typography variant="body2" color="text.secondary">
              {item.answer}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}
