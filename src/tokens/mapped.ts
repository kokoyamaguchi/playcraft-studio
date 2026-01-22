/**
 * Mapped Collection (Component Layer)
 */

import type { MappedToken, TokenCollection } from './types';

export const mapped: TokenCollection<MappedToken> = {
  button: {
    background: {
      default: { value: 'alias.color.action.primary', type: 'color' },
      hover: { value: 'alias.color.action.secondary', type: 'color' },
    },
    text: {
      default: { value: 'alias.color.text.secondary', type: 'color' },
      hover: { value: 'alias.color.text.primary', type: 'color' },
    },
    padding: { value: 'alias.spacing.button.padding', type: 'spacing' },
    borderRadius: { value: 'alias.sizing.borderRadius.base', type: 'borderRadius' },
  },
  card: {
    background: { value: 'alias.color.background.elevated', type: 'color' },
    border: { value: 'alias.color.border.subtle', type: 'color' },
    padding: { value: 'alias.spacing.card.padding', type: 'spacing' },
    borderRadius: { value: 'alias.sizing.borderRadius.base', type: 'borderRadius' },
  },
  navigation: {
    background: { value: 'alias.color.background.elevated', type: 'color' },
    text: { value: 'alias.color.text.primary', type: 'color' },
    border: { value: 'alias.color.border.subtle', type: 'color' },
    padding: {
      horizontal: { value: 'alias.spacing.2xl', type: 'spacing' },
      vertical: { value: 'alias.spacing.md', type: 'spacing' },
    },
  },
} as const;
