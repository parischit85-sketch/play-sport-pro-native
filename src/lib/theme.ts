// =============================================
// FILE: src/lib/theme.ts
// Sistema di Temi per React Native - Nativo
// =============================================

import { Appearance } from 'react-native';

// Colori base dell'app
export const COLORS = {
  // Brand colors
  primary: '#10b981',
  primaryDark: '#059669',
  accent: '#fbbf24',
  
  // Semantic colors
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
  
  // Light theme
  light: {
    background: '#ffffff',
    surface: '#f8fafc',
    surfaceSecondary: '#f1f5f9',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    border: '#e2e8f0',
    shadow: '#000000',
  },
  
  // Dark theme
  dark: {
    background: '#1f2937',
    surface: '#374151',
    surfaceSecondary: '#4b5563',
    text: '#ffffff',
    textSecondary: '#e5e7eb',
    textMuted: '#d1d5db',
    border: '#4b5563',
    shadow: '#000000',
  },
};

// Spacing system
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Typography
export const TYPOGRAPHY = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  weights: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

// Border radius
export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

// Shadows
export const SHADOWS = {
  small: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  medium: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  large: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
};

// Get theme colors based on system preference
export const getThemeColors = () => {
  const colorScheme = Appearance.getColorScheme();
  return colorScheme === 'dark' ? COLORS.dark : COLORS.light;
};

// Utility functions
export const createStyles = (colors: any) => ({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  surface: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  
  card: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    marginHorizontal: SPACING.md,
    ...SHADOWS.medium,
  },
  
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  
  buttonText: {
    color: '#ffffff',
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },
  
  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: colors.text,
    marginBottom: SPACING.md,
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: colors.text,
    marginBottom: SPACING.sm,
  },
  
  text: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: colors.text,
  },
  
  textSecondary: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: colors.textSecondary,
  },
  
  textMuted: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: colors.textMuted,
  },
});

export default {
  COLORS,
  SPACING,
  TYPOGRAPHY,
  BORDER_RADIUS,
  SHADOWS,
  getThemeColors,
  createStyles,
};
