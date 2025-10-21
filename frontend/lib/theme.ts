import { extendTheme, type ThemeConfig } from '@chakra-ui/react'
import { mode } from '@chakra-ui/theme-tools'

// Color palette for StudentsMCQ
const colors = {
  brand: {
    50: '#E6F3FF',
    100: '#B3D9FF',
    200: '#80BFFF',
    300: '#4DA6FF',
    400: '#1A8CFF',
    500: '#0073E6',  // Primary brand color
    600: '#005BB3',
    700: '#004280',
    800: '#002A4D',
    900: '#00121A'
  },
  secondary: {
    50: '#F0FFF4',
    100: '#C6F6D5',
    200: '#9AE6B4',
    300: '#68D391',
    400: '#48BB78',
    500: '#38A169',  // Secondary color for success
    600: '#2F855A',
    700: '#276749',
    800: '#22543D',
    900: '#1C4532'
  },
  accent: {
    50: '#FFF5F5',
    100: '#FED7D7',
    200: '#FEB2B2',
    300: '#FC8181',
    400: '#F56565',
    500: '#E53E3E',  // Accent for warnings/errors
    600: '#C53030',
    700: '#9B2C2C',
    800: '#822727',
    900: '#63171B'
  },
  neutral: {
    50: '#F7FAFC',
    100: '#EDF2F7',
    200: '#E2E8F0',
    300: '#CBD5E0',
    400: '#A0AEC0',
    500: '#718096',
    600: '#4A5568',
    700: '#2D3748',
    800: '#1A202C',
    900: '#171923'
  },
  gradient: {
    primary: 'linear-gradient(135deg, #0073E6 0%, #005BB3 100%)',
    secondary: 'linear-gradient(135deg, #38A169 0%, #2F855A 100%)',
    success: 'linear-gradient(135deg, #48BB78 0%, #38A169 100%)',
    warning: 'linear-gradient(135deg, #ED8936 0%, #DD6B20 100%)',
    error: 'linear-gradient(135deg, #F56565 0%, #E53E3E 100%)',
  }
}

// Typography configuration
const fonts = {
  heading: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"`,
  body: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"`,
  mono: `'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Monaco', 'Consolas', 'Ubuntu Mono', monospace`
}

// Font sizes and typography scales
const fontSizes = {
  xs: '0.75rem',    // 12px
  sm: '0.875rem',   // 14px
  md: '1rem',       // 16px
  lg: '1.125rem',   // 18px
  xl: '1.25rem',    // 20px
  '2xl': '1.5rem',  // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem',  // 36px
  '5xl': '3rem',     // 48px
  '6xl': '3.75rem',  // 60px
  '7xl': '4.5rem',   // 72px
  '8xl': '6rem',     // 96px
  '9xl': '8rem',     // 128px
}

// Responsive breakpoints
const breakpoints = {
  sm: '30em',   // 480px
  md: '48em',   // 768px
  lg: '62em',   // 992px
  xl: '80em',   // 1280px
  '2xl': '96em' // 1536px
}

// Spacing configuration
const space = {
  px: '1px',
  0.5: '0.125rem',
  1: '0.25rem',
  1.5: '0.375rem',
  2: '0.5rem',
  2.5: '0.625rem',
  3: '0.75rem',
  3.5: '0.875rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  7: '1.75rem',
  8: '2rem',
  9: '2.25rem',
  10: '2.5rem',
  12: '3rem',
  14: '3.5rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  28: '7rem',
  32: '8rem',
  36: '9rem',
  40: '10rem',
  44: '11rem',
  48: '12rem',
  52: '13rem',
  56: '14rem',
  60: '15rem',
  64: '16rem',
  72: '18rem',
  80: '20rem',
  96: '24rem'
}

// Shadow configurations for depth
const shadows = {
  xs: '0 0 0 1px rgba(0, 0, 0, 0.05)',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  outline: '0 0 0 3px rgba(66, 153, 225, 0.6)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  none: 'none',
  // Custom shadows for the app
  card: '0 4px 12px rgba(0, 0, 0, 0.05), 0 2px 6px rgba(0, 0, 0, 0.08)',
  cardHover: '0 8px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.12)',
  button: '0 2px 8px rgba(0, 115, 230, 0.3)',
  buttonHover: '0 4px 12px rgba(0, 115, 230, 0.4)',
}

// Global styles
const styles = {
  global: (props: any) => ({
    body: {
      fontFamily: 'body',
      color: mode('neutral.800', 'white')(props),
      bg: mode('neutral.50', 'neutral.900')(props),
      lineHeight: 'base',
    },
    '*::placeholder': {
      color: mode('neutral.400', 'neutral.400')(props),
    },
    '*, *::before, &::after': {
      borderColor: mode('neutral.200', 'neutral.600')(props),
      wordWrap: 'break-word',
    },
    // Custom scrollbar
    '::-webkit-scrollbar': {
      width: '8px',
    },
    '::-webkit-scrollbar-track': {
      bg: mode('neutral.100', 'neutral.700')(props),
    },
    '::-webkit-scrollbar-thumb': {
      bg: mode('neutral.300', 'neutral.600')(props),
      borderRadius: 'full',
    },
    '::-webkit-scrollbar-thumb:hover': {
      bg: mode('neutral.400', 'neutral.500')(props),
    },
  })
}

// Component style overrides
const components = {
  Button: {
    baseStyle: {
      fontWeight: 'semibold',
      borderRadius: 'lg',
      _focus: {
        boxShadow: 'outline',
      },
    },
    variants: {
      solid: (props: any) => ({
        bg: mode('brand.500', 'brand.600')(props),
        color: 'white',
        _hover: {
          bg: mode('brand.600', 'brand.700')(props),
          transform: 'translateY(-2px)',
          boxShadow: 'buttonHover',
          _disabled: {
            bg: mode('brand.500', 'brand.600')(props),
            transform: 'none',
            boxShadow: 'none',
          },
        },
        _active: {
          bg: mode('brand.700', 'brand.800')(props),
          transform: 'translateY(0)',
        },
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      }),
      ghost: (props: any) => ({
        color: mode('brand.600', 'brand.300')(props),
        _hover: {
          bg: mode('brand.50', 'brand.900')(props),
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: mode('brand.100', 'brand.800')(props),
          transform: 'translateY(0)',
        },
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      }),
      outline: (props: any) => ({
        borderColor: mode('brand.500', 'brand.400')(props),
        color: mode('brand.600', 'brand.300')(props),
        _hover: {
          bg: mode('brand.50', 'brand.900')(props),
          borderColor: mode('brand.600', 'brand.300')(props),
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: mode('brand.100', 'brand.800')(props),
          transform: 'translateY(0)',
        },
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      }),
    },
    sizes: {
      sm: {
        h: 8,
        minW: 8,
        fontSize: 'sm',
        px: 3,
      },
      md: {
        h: 10,
        minW: 10,
        fontSize: 'md',
        px: 4,
      },
      lg: {
        h: 12,
        minW: 12,
        fontSize: 'lg',
        px: 6,
      },
    },
  },
  Card: {
    baseStyle: (props: any) => ({
      container: {
        bg: mode('white', 'neutral.800')(props),
        borderRadius: 'xl',
        boxShadow: 'card',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        _hover: {
          boxShadow: 'cardHover',
          transform: 'translateY(-2px)',
        },
      },
      header: {
        pb: 2,
      },
      body: {
        py: 4,
      },
      footer: {
        pt: 2,
      },
    }),
  },
  Input: {
    variants: {
      filled: (props: any) => ({
        field: {
          bg: mode('neutral.50', 'neutral.700')(props),
          borderRadius: 'lg',
          border: '2px solid',
          borderColor: 'transparent',
          _hover: {
            bg: mode('neutral.100', 'neutral.600')(props),
          },
          _focus: {
            bg: mode('white', 'neutral.600')(props),
            borderColor: 'brand.500',
            boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)',
          },
          _invalid: {
            borderColor: 'accent.500',
            boxShadow: '0 0 0 1px var(--chakra-colors-accent-500)',
          },
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      }),
      outline: (props: any) => ({
        field: {
          borderRadius: 'lg',
          borderColor: mode('neutral.300', 'neutral.600')(props),
          _hover: {
            borderColor: mode('neutral.400', 'neutral.500')(props),
          },
          _focus: {
            borderColor: 'brand.500',
            boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)',
          },
          _invalid: {
            borderColor: 'accent.500',
            boxShadow: '0 0 0 1px var(--chakra-colors-accent-500)',
          },
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      }),
    },
    defaultProps: {
      variant: 'filled',
    },
  },
  Progress: {
    baseStyle: {
      track: {
        borderRadius: 'full',
      },
      filledTrack: {
        borderRadius: 'full',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
    variants: {
      solid: (props: any) => ({
        track: {
          bg: mode('neutral.200', 'neutral.600')(props),
        },
        filledTrack: {
          bg: 'brand.500',
        },
      }),
      gradient: (props: any) => ({
        track: {
          bg: mode('neutral.200', 'neutral.600')(props),
        },
        filledTrack: {
          bgGradient: colors.gradient.primary,
        },
      }),
    },
    defaultProps: {
      variant: 'gradient',
    },
  },
  Badge: {
    variants: {
      solid: () => ({
        bg: 'brand.500',
        color: 'white',
      }),
      outline: (props: any) => ({
        borderColor: 'brand.500',
        color: mode('brand.600', 'brand.300')(props),
      }),
      subtle: (props: any) => ({
        bg: mode('brand.50', 'brand.900')(props),
        color: mode('brand.600', 'brand.300')(props),
      }),
    },
  },
  Alert: {
    variants: {
      solid: (props: any) => {
        const { status } = props
        const statusColor = status === 'error' ? 'accent' : 
                           status === 'warning' ? 'orange' : 
                           status === 'success' ? 'secondary' : 'brand'
        return {
          container: {
            bg: `${statusColor}.500`,
            color: 'white',
            borderRadius: 'lg',
          },
        }
      },
      'left-accent': (props: any) => {
        const { status } = props
        const statusColor = status === 'error' ? 'accent' : 
                           status === 'warning' ? 'orange' : 
                           status === 'success' ? 'secondary' : 'brand'
        return {
          container: {
            bg: mode('white', 'neutral.800')(props),
            borderLeft: '4px solid',
            borderLeftColor: `${statusColor}.500`,
            borderRadius: 'lg',
            boxShadow: 'card',
          },
        }
      },
    },
    defaultProps: {
      variant: 'left-accent',
    },
  },
  Menu: {
    baseStyle: (props: any) => ({
      list: {
        bg: mode('white', 'neutral.800')(props),
        borderRadius: 'xl',
        boxShadow: 'xl',
        border: '1px solid',
        borderColor: mode('neutral.200', 'neutral.600')(props),
        py: 2,
      },
      item: {
        borderRadius: 'md',
        mx: 2,
        _hover: {
          bg: mode('brand.50', 'brand.900')(props),
          color: mode('brand.600', 'brand.300')(props),
        },
        _focus: {
          bg: mode('brand.50', 'brand.900')(props),
          color: mode('brand.600', 'brand.300')(props),
        },
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    }),
  },
}

// Theme configuration
const config: ThemeConfig = {
  initialColorMode: 'light',
  useSystemColorMode: true,
}

// Final theme object
const theme = extendTheme({
  config,
  colors,
  fonts,
  fontSizes,
  breakpoints,
  space,
  shadows,
  styles,
  components,
  // Animation and transition utilities
  transitions: {
    property: {
      common: 'color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter',
      colors: 'color, background-color, border-color, text-decoration-color, fill, stroke',
      dimensions: 'width, height',
      position: 'left, right, top, bottom',
      background: 'background-color, background-image, background-position',
    },
    easing: {
      'ease-in': 'cubic-bezier(0.4, 0, 1, 1)',
      'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
      'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
    duration: {
      'ultra-fast': '50ms',
      faster: '100ms',
      fast: '150ms',
      normal: '200ms',
      slow: '300ms',
      slower: '500ms',
      'ultra-slow': '1000ms',
    },
  },
  // Custom semantic tokens for context-aware styling
  semanticTokens: {
    colors: {
      'chakra-body-text': {
        _light: 'neutral.800',
        _dark: 'neutral.100',
      },
      'chakra-body-bg': {
        _light: 'neutral.50',
        _dark: 'neutral.900',
      },
      'chakra-border-color': {
        _light: 'neutral.200',
        _dark: 'neutral.600',
      },
      'chakra-subtle-bg': {
        _light: 'neutral.100',
        _dark: 'neutral.700',
      },
      'chakra-subtle-text': {
        _light: 'neutral.600',
        _dark: 'neutral.300',
      },
    },
  },
})

export default theme

// Export color utilities for use in components
export { colors }