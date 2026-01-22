/**
 * Brand Collection (Primitives Layer)
 * 
 * Contains raw, hard-coded values that serve as the foundation of the design system.
 * These are non-semantic values representing the available "palette" of brand assets.
 * 
 * Based on observed values from the Playcraft Studio Figma design.
 */

import type { BrandToken, TokenCollection } from './types';

export const brand: TokenCollection<BrandToken> = {
  color: {
    // Base colors
    white: {
      value: '#ffffff',
      type: 'color',
    },
    black: {
      value: '#000000',
      type: 'color',
    },
    // Gray scale
    gray: {
      100: {
        value: '#f2f2f2',
        type: 'color',
      },
      200: {
        value: '#e5e5e5',
        type: 'color',
      },
      300: {
        value: '#d4d4d4',
        type: 'color',
      },
      400: {
        value: '#a3a3a3',
        type: 'color',
      },
      500: {
        value: '#737373',
        type: 'color',
      },
      600: {
        value: '#525252',
        type: 'color',
      },
      700: {
        value: '#404040',
        type: 'color',
      },
      800: {
        value: '#2e2e2e',
        type: 'color',
      },
      900: {
        value: '#2f2f2f',
        type: 'color',
      },
    },
    // Brand accent
    yellow: {
      500: {
        value: '#fd0',
        type: 'color',
      },
    },
    blue: {
      500: {
        value: '#0066FF',
        type: 'color',
      },
    },
  },
  spacing: {
    // Base spacing scale (in pixels)
    0: {
      value: 0,
      type: 'spacing',
    },
    4: {
      value: 4,
      type: 'spacing',
    },
    8: {
      value: 8,
      type: 'spacing',
    },
    10: {
      value: 10,
      type: 'spacing',
    },
    12: {
      value: 12,
      type: 'spacing',
    },
    16: {
      value: 16,
      type: 'spacing',
    },
    24: {
      value: 24,
      type: 'spacing',
    },
    32: {
      value: 32,
      type: 'spacing',
    },
    40: {
      value: 40,
      type: 'spacing',
    },
    48: {
      value: 48,
      type: 'spacing',
    },
    64: {
      value: 64,
      type: 'spacing',
    },
    82: {
      value: 82,
      type: 'spacing',
    },
    1026: {
      value: 1026,
      type: 'spacing',
    },
  },
  typography: {
    fontFamily: {
      serif: {
        value: "'Instrument Serif', serif",
        type: 'typography',
      },
      sans: {
        value: "'Instrument Sans', sans-serif",
        type: 'typography',
      },
      brand: {
        value: "'DM Sans', sans-serif",
        type: 'typography',
      },
    },
    fontSize: {
      xs: {
        value: 12,
        type: 'typography',
      },
      sm: {
        value: 14,
        type: 'typography',
      },
      base: {
        value: 16,
        type: 'typography',
      },
      lg: {
        value: 18,
        type: 'typography',
      },
      xl: {
        value: 24,
        type: 'typography',
      },
      '2xl': {
        value: 40,
        type: 'typography',
      },
      '3xl': {
        value: 70,
        type: 'typography',
      },
    },
    fontWeight: {
      regular: {
        value: 400,
        type: 'typography',
      },
      bold: {
        value: 700,
        type: 'typography',
      },
    },
    lineHeight: {
      tight: {
        value: 1.2,
        type: 'typography',
      },
      normal: {
        value: 1.5,
        type: 'typography',
      },
      relaxed: {
        value: 1.75,
        type: 'typography',
      },
    },
    letterSpacing: {
      normal: {
        value: 0,
        type: 'typography',
      },
      wide: {
        value: 1.2,
        type: 'typography',
      },
    },
  },
  sizing: {
    borderRadius: {
      none: {
        value: 0,
        type: 'borderRadius',
      },
      sm: {
        value: 4,
        type: 'borderRadius',
      },
      base: {
        value: 8,
        type: 'borderRadius',
      },
      md: {
        value: 12,
        type: 'borderRadius',
      },
      lg: {
        value: 16,
        type: 'borderRadius',
      },
      full: {
        value: 9999,
        type: 'borderRadius',
      },
    },
  },
} as const;
