/**
 * Alias Collection (Semantic Layer)
 */

import type { AliasToken, TokenCollection } from './types';

export const alias: TokenCollection<AliasToken> = {
  color: {
    action: {
      primary: { value: 'brand.color.white', type: 'color' },
      secondary: { value: 'brand.color.gray.100', type: 'color' },
      accent: { value: 'brand.color.yellow.500', type: 'color' },
    },
    text: {
      primary: { value: 'brand.color.black', type: 'color' },
      secondary: { value: 'brand.color.gray.900', type: 'color' },
      tertiary: { value: 'brand.color.gray.500', type: 'color' },
      inverse: { value: 'brand.color.white', type: 'color' },
    },
    background: {
      base: { value: 'brand.color.gray.100', type: 'color' },
      elevated: { value: 'brand.color.white', type: 'color' },
      overlay: { value: 'brand.color.gray.800', type: 'color' },
    },
    border: {
      default: { value: 'brand.color.gray.300', type: 'color' },
      subtle: { value: 'brand.color.gray.200', type: 'color' },
      strong: { value: 'brand.color.gray.800', type: 'color' },
    },
  },
  spacing: {
    xs: { value: 'brand.spacing.4', type: 'spacing' },
    sm: { value: 'brand.spacing.8', type: 'spacing' },
    md: { value: 'brand.spacing.16', type: 'spacing' },
    lg: { value: 'brand.spacing.24', type: 'spacing' },
    xl: { value: 'brand.spacing.32', type: 'spacing' },
    '2xl': { value: 'brand.spacing.82', type: 'spacing' },
    button: { padding: { value: 'brand.spacing.10', type: 'spacing' } },
    card: { padding: { value: 'brand.spacing.24', type: 'spacing' } },
    section: { gap: { value: 'brand.spacing.1026', type: 'spacing' } },
  },
  typography: {
    heading: {
      fontFamily: { value: 'brand.typography.fontFamily.serif', type: 'typography' },
      fontSize: {
        large: { value: 'brand.typography.fontSize.3xl', type: 'typography' },
        medium: { value: 'brand.typography.fontSize.2xl', type: 'typography' },
        small: { value: 'brand.typography.fontSize.xl', type: 'typography' },
      },
      fontWeight: { value: 'brand.typography.fontWeight.regular', type: 'typography' },
      lineHeight: { value: 'brand.typography.lineHeight.tight', type: 'typography' },
    },
    body: {
      fontFamily: { value: 'brand.typography.fontFamily.sans', type: 'typography' },
      fontSize: { value: 'brand.typography.fontSize.base', type: 'typography' },
      fontWeight: { value: 'brand.typography.fontWeight.regular', type: 'typography' },
      lineHeight: { value: 'brand.typography.lineHeight.normal', type: 'typography' },
    },
    brand: {
      fontFamily: { value: 'brand.typography.fontFamily.brand', type: 'typography' },
      fontSize: { value: 'brand.typography.fontSize.xl', type: 'typography' },
      fontWeight: { value: 'brand.typography.fontWeight.bold', type: 'typography' },
      letterSpacing: { value: 'brand.typography.letterSpacing.wide', type: 'typography' },
    },
  },
  sizing: {
    borderRadius: {
      sm: { value: 'brand.sizing.borderRadius.sm', type: 'borderRadius' },
      base: { value: 'brand.sizing.borderRadius.base', type: 'borderRadius' },
      md: { value: 'brand.sizing.borderRadius.md', type: 'borderRadius' },
    },
  },
} as const;
