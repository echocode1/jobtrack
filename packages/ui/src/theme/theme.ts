import { alpha, createTheme } from '@mui/material/styles';
import { brand } from './tokens';

declare module '@mui/material/styles' {
  interface TypeBackground {
    sunken: string;
  }
}
declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    sunken: true;
    raised: true;
    ink: true;
    accent: true;
  }
}

const body = '"Plus Jakarta Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif';
const display = `"Bricolage Grotesque Variable", ${body}`;
const lift = `0 1px 2px ${alpha(brand.graphite, 0.06)}, 0 12px 32px -12px ${alpha(brand.graphite, 0.18)}`;
const float = `0 2px 6px ${alpha(brand.graphite, 0.08)}, 0 40px 80px -28px ${alpha(brand.graphite, 0.4)}`;
const orangeFill = `linear-gradient(180deg, ${brand.orangeBright}, ${brand.orange})`;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-mui-color-scheme' },
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: brand.orange,
          dark: brand.orangeDeep,
          light: brand.orangeSoft,
          contrastText: brand.graphite,
        },
        secondary: { main: brand.graphite, contrastText: brand.cream },
        info: { main: '#6D675E' },
        success: { main: '#2F6B3C' },
        warning: { main: '#9A5800' },
        error: { main: '#B3302A' },
        text: { primary: brand.graphite, secondary: brand.grey },
        divider: brand.line,
        background: { default: brand.milk, paper: brand.cream, sunken: brand.stone },
      },
    },
    dark: {
      palette: {
        primary: {
          main: brand.orangeBright,
          dark: '#FFB68C',
          light: '#432716',
          contrastText: brand.charcoal,
        },
        secondary: { main: brand.stone, contrastText: brand.charcoal },
        info: { main: '#C5BFB5' },
        success: { main: '#8CCB98' },
        warning: { main: '#EDB45C' },
        error: { main: '#F29089' },
        text: { primary: '#F5F1E9', secondary: '#B7B1A6' },
        divider: '#37332E',
        background: { default: brand.charcoal, paper: brand.slab, sunken: '#2B2824' },
      },
    },
  },
  spacing: 8,
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: body,
    fontSize: 14,
    h1: {
      fontFamily: display,
      fontSize: 'clamp(2.5rem, 1.1rem + 5.6vw, 4.75rem)',
      fontWeight: 800,
      lineHeight: 1,
      letterSpacing: '-0.04em',
      textWrap: 'balance',
    },
    h2: {
      fontFamily: display,
      fontSize: 'clamp(1.875rem, 1.2rem + 2.4vw, 3rem)',
      fontWeight: 750,
      lineHeight: 1.06,
      letterSpacing: '-0.03em',
      textWrap: 'balance',
    },
    h3: {
      fontFamily: display,
      fontSize: '1.3125rem',
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: '-0.015em',
    },
    h4: { fontFamily: display, fontSize: '1.75rem', fontWeight: 750, lineHeight: 1.1 },
    h6: { fontFamily: display, fontSize: '1.1875rem', fontWeight: 750 },
    subtitle1: { fontSize: '1.0625rem', lineHeight: 1.6 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 700, lineHeight: 1.35 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.55 },
    caption: { fontSize: '0.75rem', lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (t) => ({
        html: { scrollBehavior: 'smooth' },
        body: { overflowX: 'clip' },
        '[id]': { scrollMarginTop: 80 },
        '::selection': { background: brand.orange, color: brand.graphite },
        ':focus-visible': { outline: `2px solid ${t.vars.palette.primary.main}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': { html: { scrollBehavior: 'auto' } },
      }),
    },
    MuiContainer: { defaultProps: { maxWidth: 'lg' } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 40,
          paddingInline: 18,
          transition: 'transform .18s ease, box-shadow .18s ease, background-color .18s ease',
          '&:hover': { transform: 'translateY(-1px)' },
        },
        sizeLarge: { minHeight: 48, paddingInline: 24, fontSize: '0.9375rem' },
        sizeSmall: { minHeight: 32, paddingInline: 12 },
        containedPrimary: {
          backgroundImage: orangeFill,
          boxShadow: `inset 0 1px 0 ${alpha('#fff', 0.35)}, 0 10px 22px -10px ${brand.orange}`,
        },
        outlinedSecondary: ({ theme: t }) => ({
          borderColor: t.vars.palette.divider,
          backgroundColor: t.vars.palette.background.paper,
        }),
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
      variants: [
        {
          props: { variant: 'sunken' },
          style: ({ theme: t }) => ({ background: t.vars.palette.background.sunken }),
        },
        {
          props: { variant: 'raised' },
          style: ({ theme: t }) => ({
            background: t.vars.palette.background.paper,
            border: `1px solid ${t.vars.palette.divider}`,
            boxShadow: float,
            borderRadius: 18,
          }),
        },
        {
          props: { variant: 'ink' },
          style: {
            background: `radial-gradient(90% 120% at 100% 0%, ${alpha(brand.orange, 0.28)}, transparent 55%), ${brand.graphite}`,
            color: brand.milk,
            border: `1px solid ${brand.graphiteSoft}`,
            borderRadius: 20,
            '& .MuiLinearProgress-root': { backgroundColor: alpha(brand.milk, 0.12) },
          },
        },
        {
          props: { variant: 'accent' },
          style: {
            background: `radial-gradient(80% 140% at 0% 0%, ${brand.orangeBright}, transparent 70%), ${brand.orange}`,
            color: brand.graphite,
            borderRadius: 20,
          },
        },
      ],
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 18,
          borderColor: t.vars.palette.divider,
          boxShadow: lift,
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 20, '&:last-child': { paddingBottom: 20 } } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'transparent', position: 'sticky' },
      styleOverrides: { root: { top: 0, paddingTop: 10, backgroundImage: 'none' } },
    },
    MuiToolbar: { styleOverrides: { dense: { minHeight: 56 } } },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 700, borderRadius: 6 }, sizeSmall: { height: 22 } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          height: 8,
          borderRadius: 8,
          backgroundColor: t.vars.palette.background.sunken,
        }),
        bar: { borderRadius: 8, backgroundImage: orangeFill },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 44,
          padding: 4,
          borderRadius: 12,
          background: t.vars.palette.background.sunken,
        }),
        indicator: { display: 'none' },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 36,
          minWidth: 96,
          borderRadius: 9,
          textTransform: 'none',
          fontWeight: 700,
          '&.Mui-selected': {
            background: t.vars.palette.background.paper,
            color: t.vars.palette.text.primary,
            boxShadow: lift,
          },
        }),
      },
    },
    MuiLink: { defaultProps: { underline: 'hover', color: 'inherit' } },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({
          background: t.vars.palette.background.paper,
          border: `1px solid ${t.vars.palette.divider}`,
          borderRadius: 14,
          '&::before': { display: 'none' },
          '& + &': { marginTop: 8 },
          '&:first-of-type, &:last-of-type': { borderRadius: 14 },
          '&.Mui-expanded': { boxShadow: lift },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 56 }, content: { margin: '14px 0' } },
    },
    MuiAccordionDetails: { styleOverrides: { root: { paddingTop: 0 } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({ backgroundColor: t.vars.palette.background.paper }),
        // Browsers paint autofilled and suggested values blue. An inset shadow covers that
        // with the normal field colour; error borders are not affected.
        input: ({ theme: t }) => ({
          '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:autofill': {
            WebkitBoxShadow: `0 0 0 100px ${t.vars.palette.background.paper} inset`,
            WebkitTextFillColor: t.vars.palette.text.primary,
            caretColor: t.vars.palette.text.primary,
            borderRadius: 'inherit',
            transition: 'background-color 999999s ease-out',
          },
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 10,
          paddingBlock: 6,
          marginBottom: 2,
          '&.Mui-selected, &.Mui-selected:hover': {
            backgroundColor: t.vars.palette.primary.light,
            color: t.vars.palette.text.primary,
          },
        }),
      },
    },
    MuiListItemIcon: { styleOverrides: { root: { minWidth: 34, color: 'inherit' } } },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 16, margin: 16, width: 'calc(100% - 32px)' } },
    },
    MuiDialogActions: { styleOverrides: { root: { padding: '8px 24px 20px' } } },
    MuiDrawer: { styleOverrides: { paper: { width: 264, padding: 12 } } },
  },
});
