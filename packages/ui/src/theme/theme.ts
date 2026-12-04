import { createTheme } from '@mui/material/styles';

/**
 * Single source of truth for design tokens.
 * Edit the palette / typography here per project — every app picks it up.
 */
export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#2f5bea' },
        secondary: { main: '#0f766e' },
        background: { default: '#f7f8fa', paper: '#ffffff' },
      },
    },
    dark: {
      palette: {
        primary: { main: '#7c9cff' },
        secondary: { main: '#2dd4bf' },
        background: { default: '#0e1116', paper: '#161b22' },
      },
    },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
  },
});
