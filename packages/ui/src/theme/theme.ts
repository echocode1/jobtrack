import { createTheme } from '@mui/material/styles';
import { brand } from './tokens';
declare module '@mui/material/styles' {
  interface TypeBackground {
    sunken: string;
  }
}
declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    sunken: true;
    accent: true;
  }
}
const font = '"Plus Jakarta Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif';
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
        info: { main: '#5E5A54' },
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
          main: brand.orangeGlow,
          dark: '#FFB48A',
          light: '#47291A',
          contrastText: brand.charcoal,
        },
        secondary: { main: brand.stone, contrastText: brand.charcoal },
        info: { main: '#C5BFB5' },
        success: { main: '#8CCB98' },
        warning: { main: '#EDB45C' },
        error: { main: '#F29089' },
        text: { primary: '#F3EFE7', secondary: '#B5AFA5' },
        divider: '#3C3935',
        background: { default: brand.charcoal, paper: brand.slab, sunken: '#33302D' },
      },
    },
  },
  spacing: 8,
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: font,
    fontSize: 14,
    h1: {
      textWrap: 'balance',
      fontSize: 'clamp(2.125rem, 1.2rem + 3.6vw, 3.5rem)',
      fontWeight: 800,
      lineHeight: 1.06,
      letterSpacing: '-0.035em',
    },
    h2: {
      textWrap: 'balance',
      fontSize: 'clamp(1.5rem, 1.15rem + 1.3vw, 2rem)',
      fontWeight: 750,
      lineHeight: 1.15,
      letterSpacing: '-0.025em',
    },
    h3: { fontSize: '1.0625rem', fontWeight: 700, lineHeight: 1.3 },
    h4: { fontSize: '1.75rem', fontWeight: 800 },
    h6: { fontSize: '1rem', fontWeight: 700 },
    subtitle1: { fontSize: '1.0625rem', lineHeight: 1.6 },
    subtitle2: { fontSize: '0.875rem', fontWeight: 700 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.55 },
    overline: { fontSize: '0.8125rem', fontWeight: 600, letterSpacing: 0, textTransform: 'none' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (t) => ({
        html: { scrollBehavior: 'smooth' },
        body: { overflowX: 'clip' },
        'section[id]': { scrollMarginTop: 64 },
        '::selection': {
          background: t.vars.palette.primary.main,
          color: t.vars.palette.primary.contrastText,
        },
        ':focus-visible': { outline: `2px solid ${t.vars.palette.primary.main}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': { html: { scrollBehavior: 'auto' } },
      }),
    },
    MuiContainer: { defaultProps: { maxWidth: 'lg' } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 38, paddingInline: 16 },
        sizeLarge: { minHeight: 44 },
        sizeSmall: { minHeight: 32 },
        outlinedSecondary: ({ theme: t }) => ({ borderColor: t.vars.palette.divider }),
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
      variants: [
        {
          props: { variant: 'accent' },
          style: ({ theme: t }) => ({
            background: t.vars.palette.primary.main,
            color: t.vars.palette.primary.contrastText,
            borderRadius: 16,
          }),
        },
        {
          props: { variant: 'sunken' },
          style: ({ theme: t }) => ({ background: t.vars.palette.background.sunken }),
        },
      ],
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 16, '&:last-child': { paddingBottom: 16 } } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'default', position: 'sticky' },
      styleOverrides: {
        root: ({ theme: t }) => ({
          backgroundColor: t.vars.palette.background.default,
          backgroundImage: 'none',
          borderBottom: `1px solid ${t.vars.palette.divider}`,
        }),
      },
    },
    MuiToolbar: { styleOverrides: { dense: { minHeight: 56 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 6 } } },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({
          background: t.vars.palette.background.paper,
          border: `1px solid ${t.vars.palette.divider}`,
          borderRadius: 10,
          '&::before': { display: 'none' },
          '& + &': { marginTop: 8 },
          '&:first-of-type, &:last-of-type': { borderRadius: 10 },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 48 }, content: { margin: '10px 0' } },
    },
    MuiAccordionDetails: { styleOverrides: { root: { paddingTop: 0 } } },
    MuiDrawer: { styleOverrides: { paper: { width: 248, padding: 8 } } },
    MuiLink: { defaultProps: { underline: 'hover', color: 'inherit' } },
    MuiTypography: { styleOverrides: { gutterBottom: { marginBottom: 8 } } },
  },
});
