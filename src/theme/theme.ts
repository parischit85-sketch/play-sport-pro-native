import { useColorScheme } from 'react-native';

export interface Theme {
  isDark: boolean;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    brand: string;
    brandLight: string;
    brandDark: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    outdoor: string;
    indoor: string;
    cardBackground: string;
    cardBorder: string;
    buttonPrimary: string;
    buttonSecondary: string;
    buttonDisabled: string;
    tabActive: string;
    tabInactive: string;
    tabBackground: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  fontSize: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };
  shadows: {
    small: any;
    medium: any;
  };
}

export const useNativeTheme = (): Theme => {
  const isDark = useColorScheme() === 'dark';
  
  return {
    isDark,
    colors: {
      // Backgrounds
      primary: isDark ? '#1a1a1a' : '#ffffff',
      secondary: isDark ? '#2a2a2a' : '#f8fafc',
      accent: isDark ? '#3a3a3a' : '#e2e8f0',
      background: isDark ? '#000000' : '#f8fafc',
      
      // Text
      text: isDark ? '#ffffff' : '#1e293b',
      textSecondary: isDark ? '#d1d5db' : '#64748b',
      textMuted: isDark ? '#9ca3af' : '#94a3b8',
      
      // Brand Colors - Play-Sport.pro gradient theme
      brand: '#22c55e', // Green from logo gradient
      brandLight: '#16a34a',
      brandDark: '#0ea5e9', // Blue from logo gradient
      
      // Status Colors
      success: isDark ? '#10b981' : '#059669',
      warning: isDark ? '#f59e0b' : '#d97706',
      error: isDark ? '#ef4444' : '#dc2626',
      info: isDark ? '#3b82f6' : '#2563eb',
      
      // Padel Court Colors
      outdoor: isDark ? '#059669' : '#10b981',
      indoor: isDark ? '#3b82f6' : '#2563eb',
      
      // Card & Surface
      cardBackground: isDark ? '#262626' : '#ffffff',
      cardBorder: isDark ? '#404040' : '#e2e8f0',
      
      // Interactive
      buttonPrimary: '#22c55e',
      buttonSecondary: isDark ? '#374151' : '#f1f5f9',
      buttonDisabled: isDark ? '#4b5563' : '#cbd5e1',
      
      // Tab Bar
      tabActive: '#22c55e',
      tabInactive: isDark ? '#6b7280' : '#94a3b8',
      tabBackground: isDark ? '#1f2937' : '#ffffff',
    },
    
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    
    borderRadius: {
      sm: 8,
      md: 12,
      lg: 16,
      xl: 20,
      full: 9999,
    },
    
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    
    shadows: {
      small: isDark ? 
        {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 3,
        } : 
        {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        },
      medium: isDark ? 
        {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        } : 
        {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 6,
        },
    }
  };
};

// Hook per gli stili comuni
export const useCommonStyles = () => {
  const theme = useNativeTheme();
  
  return {
    container: {
      flex: 1,
      backgroundColor: theme.colors.primary,
    },
    
    safeContainer: {
      flex: 1,
      backgroundColor: theme.colors.primary,
    },
    
    scrollContainer: {
      flexGrow: 1,
      backgroundColor: theme.colors.primary,
    },
    
    card: {
      backgroundColor: theme.colors.cardBackground,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      marginHorizontal: theme.spacing.md,
      marginVertical: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
      ...theme.shadows.small,
    },
    
    cardHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      marginBottom: theme.spacing.md,
    },
    
    button: {
      backgroundColor: theme.colors.buttonPrimary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    
    buttonSecondary: {
      backgroundColor: theme.colors.buttonSecondary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
    },
    
    buttonText: {
      color: '#ffffff',
      fontSize: theme.fontSize.md,
      fontWeight: '600' as const,
    },
    
    buttonTextSecondary: {
      color: theme.colors.text,
      fontSize: theme.fontSize.md,
      fontWeight: '600' as const,
    },
    
    title: {
      fontSize: theme.fontSize.xxl,
      fontWeight: 'bold' as const,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    
    subtitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: '600' as const,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
    },
    
    text: {
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
    },
    
    textSecondary: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
    },
    
    textMuted: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textMuted,
    },
    
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    
    rowBetween: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
    },
    
    column: {
      flexDirection: 'column' as const,
    },
    
    center: {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    
    divider: {
      height: 1,
      backgroundColor: theme.colors.cardBorder,
      marginVertical: theme.spacing.md,
    },
    
    chip: {
      backgroundColor: theme.colors.brand,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    
    chipText: {
      color: '#ffffff',
      fontSize: theme.fontSize.xs,
      fontWeight: '600' as const,
    },
    
    // Modal styles
    modalHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.cardBorder,
    },
    
    modalTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: '600' as const,
      color: theme.colors.text,
    },
    
    modalContent: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    
    // Input styles
    input: {
      borderWidth: 1,
      borderColor: theme.colors.cardBorder,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
      backgroundColor: theme.colors.cardBackground,
    },
  };
};
