import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useNativeTheme } from '../theme/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const theme = useNativeTheme();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Animazione di entrata
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Chiudi splash dopo 2.5 secondi
    const timer = setTimeout(() => {
      onFinish();
    }, 2500);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, onFinish]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.background,
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logoIcon: {
      width: 120,
      height: 120,
      borderRadius: 28,
      backgroundColor: theme.colors.brand,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
      shadowColor: theme.colors.brand,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 12,
    },
    logoText: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    appName: {
      fontSize: 32,
      fontWeight: 'bold',
      color: theme.colors.text,
      letterSpacing: -0.5,
    },
    tagline: {
      fontSize: 16,
      color: theme.colors.textMuted,
      marginTop: 8,
      textAlign: 'center',
    },
    version: {
      position: 'absolute',
      bottom: 60,
      fontSize: 14,
      color: theme.colors.textMuted,
    },
    loadingIndicator: {
      position: 'absolute',
      bottom: 120,
      width: 120,
      height: 4,
      backgroundColor: theme.colors.cardBorder,
      borderRadius: 2,
      overflow: 'hidden',
    },
    loadingBar: {
      height: '100%',
      backgroundColor: theme.colors.brand,
      borderRadius: 2,
    },
  });

  const LoadingBar = () => {
    const widthAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(widthAnim, {
        toValue: 120,
        duration: 2000,
        useNativeDriver: false,
      }).start();
    }, [widthAnim]);

    return (
      <View style={styles.loadingIndicator}>
        <Animated.View
          style={[
            styles.loadingBar,
            {
              width: widthAnim,
            },
          ]}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo Icon - Gradient simulato con gradiente */}
        <View style={styles.logoIcon}>
          <Text style={styles.logoText}>▶</Text>
          <View
            style={{
              position: 'absolute',
              right: 20,
              top: 20,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.2)',
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>

        <Text style={styles.appName}>Play-Sport.pro</Text>
        <Text style={styles.tagline}>La tua app per il padel</Text>
      </Animated.View>

      <LoadingBar />

      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}
