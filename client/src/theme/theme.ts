import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    moneyLionGreen: Palette['primary'];
    moneyLionDark: Palette['primary'];
    moneyLionPurple: Palette['primary'];
  }

  interface PaletteOptions {
    moneyLionGreen?: PaletteOptions['primary'];
    moneyLionDark?: PaletteOptions['primary'];
    moneyLionPurple?: PaletteOptions['primary'];
  }
}

const theme = createTheme({
  palette: {
    primary: {
      main: '#00B88F', // MoneyLion Green
      light: '#4CD8B5',
      dark: '#008A6C',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#6B4DE7', // MoneyLion Purple
      light: '#9977ED',
      dark: '#4A2FB8',
      contrastText: '#ffffff',
    },
    moneyLionGreen: {
      main: '#00B88F',
      light: '#4CD8B5',
      dark: '#008A6C',
      contrastText: '#ffffff',
    },
    moneyLionDark: {
      main: '#1B1F3A',
      light: '#2D3453',
      dark: '#131628',
      contrastText: '#ffffff',
    },
    moneyLionPurple: {
      main: '#6B4DE7',
      light: '#9977ED',
      dark: '#4A2FB8',
      contrastText: '#ffffff',
    },
    background: {
      default: 'transparent',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1B1F3A',
      secondary: '#6B7280',
    },
    error: {
      main: '#EF4444',
      light: '#fc8181',
      dark: '#c53030',
    },
    warning: {
      main: '#d69e2e',
      light: '#f6e05e',
      dark: '#b7791f',
    },
    success: {
      main: '#38a169',
      light: '#68d391',
      dark: '#2f855a',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 700,
      lineHeight: 1.1,
      color: '#1B1F3A',
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '2.25rem',
      fontWeight: 700,
      lineHeight: 1.2,
      color: '#1B1F3A',
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '1.875rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#1B1F3A',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#1B1F3A',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#1B1F3A',
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#1B1F3A',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#6B7280',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: '#6B7280',
    },
    button: {
      fontSize: '1rem',
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.02em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  spacing: 8,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: 'transparent',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 600,
          padding: '14px 28px',
          fontSize: '1rem',
          boxShadow: 'none',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 20px rgba(0, 184, 143, 0.3)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #00B88F 0%, #4CD8B5 100%)',
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #008A6C 0%, #00B88F 100%)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #6B4DE7 0%, #9977ED 100%)',
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #4A2FB8 0%, #6B4DE7 100%)',
          },
        },
        outlined: {
          borderColor: '#00B88F',
          color: '#00B88F',
          borderWidth: '2px',
          '&:hover': {
            borderColor: '#008A6C',
            backgroundColor: 'rgba(0, 184, 143, 0.04)',
            borderWidth: '2px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          border: 'none',
          background: '#ffffff',
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '12px',
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#00B88F',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#00B88F',
              borderWidth: '2px',
            },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          color: '#1B1F3A',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
          borderBottom: '1px solid #E5E7EB',
        },
      },
    },
  },
});

export default theme;