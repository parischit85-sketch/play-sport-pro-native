import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { useNativeTheme } from '../theme/theme';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'icon' | 'horizontal' | 'vertical';
  style?: ViewStyle;
}

export default function Logo({ 
  size = 'medium', 
  variant = 'icon',
  style 
}: LogoProps) {
  const theme = useNativeTheme();
  
  const dimensions = {
    small: { width: 32, height: 32, fontSize: 14 },
    medium: { width: 48, height: 48, fontSize: 18 },
    large: { width: 80, height: 80, fontSize: 28 },
  };

  const LogoIcon = () => (
    <View style={[
      {
        width: dimensions[size].width,
        height: dimensions[size].height,
        borderRadius: dimensions[size].width * 0.22,
        backgroundColor: theme.colors.brand,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      },
      style
    ]}>
      {/* Gradient effect simulation with multiple Views */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: '50%',
        bottom: 0,
        backgroundColor: '#0ea5e9',
      }} />
      <View style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        right: 0,
        bottom: 0,
        backgroundColor: '#22c55e',
      }} />
      
      {/* Play icon */}
      <Text style={{ 
        fontSize: dimensions[size].fontSize, 
        color: '#ffffff',
        fontWeight: 'bold',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
      }}>
        ▶
      </Text>
      
      {/* Padel ball effect */}
      <View style={{
        position: 'absolute',
        right: dimensions[size].width * 0.15,
        top: dimensions[size].height * 0.15,
        width: dimensions[size].width * 0.35,
        height: dimensions[size].height * 0.35,
        borderRadius: dimensions[size].width * 0.175,
        backgroundColor: 'rgba(255,255,255,0.25)',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
      }} />
    </View>
  );

  const LogoHorizontal = () => (
    <View style={[
      {
        flexDirection: 'row',
        alignItems: 'center',
      },
      style
    ]}>
      <LogoIcon />
      <View style={{ marginLeft: theme.spacing.sm }}>
        <Text style={{
          fontSize: dimensions[size].fontSize,
          fontWeight: 'bold',
          color: theme.colors.text,
          letterSpacing: -0.5,
        }}>
          Play-Sport.pro
        </Text>
        {size === 'large' && (
          <Text style={{
            fontSize: dimensions[size].fontSize * 0.5,
            color: theme.colors.textMuted,
            marginTop: -2,
          }}>
            La tua app per il padel
          </Text>
        )}
      </View>
    </View>
  );

  const LogoVertical = () => (
    <View style={[
      {
        alignItems: 'center',
      },
      style
    ]}>
      <LogoIcon />
      <View style={{ alignItems: 'center', marginTop: theme.spacing.sm }}>
        <Text style={{
          fontSize: dimensions[size].fontSize,
          fontWeight: 'bold',
          color: theme.colors.text,
          letterSpacing: -0.5,
          textAlign: 'center',
        }}>
          Play-Sport.pro
        </Text>
        {size === 'large' && (
          <Text style={{
            fontSize: dimensions[size].fontSize * 0.5,
            color: theme.colors.textMuted,
            marginTop: theme.spacing.xs,
            textAlign: 'center',
          }}>
            La tua app per il padel
          </Text>
        )}
      </View>
    </View>
  );

  switch (variant) {
    case 'horizontal':
      return <LogoHorizontal />;
    case 'vertical':
      return <LogoVertical />;
    default:
      return <LogoIcon />;
  }
}
