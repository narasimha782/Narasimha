import { createTheme, alpha } from '@mui/material/styles';

export const BRAND = {
  navy: '#1F2A44',
  navy2: '#34425F',
  blue: '#1F2A44',
  blueDark: '#1F2A44',
  blue50: '#E8F0FE',
  blue100: '#E8F0FE',
};

const font = "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const theme = createTheme({
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  palette: {
    mode: 'light',
    primary: { main: '#F59E0B', dark: '#D97706', light: '#FEF3C7', contrastText: '#1F2A44' },
    secondary: { main: '#34425F', light: '#E8F0FE' },
    success: { main: '#15803d', light: '#dcfce7' },
    error: { main: '#b91c1c', light: '#fee2e2' },
    warning: { main: '#b45309', light: '#ffedd5' },
    info: { main: BRAND.blueDark, light: BRAND.blue100 },
    text: { primary: '#1F2A44', secondary: '#64748b' },
    divider: '#E2E8F0',
    background: { default: '#FFFFFF', paper: '#ffffff' },
    navy: { main: BRAND.navy },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: font,
    fontSize: 14,
    h1: { fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
    h2: { fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
    h3: { fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { WebkitFontSmoothing: 'antialiased' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 6, minHeight: 40, paddingInline: 16, whiteSpace: 'normal', '@media (max-width: 767px)': { minHeight: 44 } } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 6, backgroundColor: '#fff' },
        notchedOutline: { borderWidth: 1, borderColor: '#E2E8F0' },
      },
    },
    MuiDialog: { styleOverrides: { paper: { backgroundImage: 'none', borderRadius: 12 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 4 } } },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiTableCell: { styleOverrides: { head: { backgroundColor: '#F8FAFC', fontWeight: 600 }, root: { borderColor: '#E2E8F0' } } },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});

export const soft = (c, a = 0.12) => alpha(c, a);
export default theme;
