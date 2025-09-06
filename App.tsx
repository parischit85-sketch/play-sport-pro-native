import React, { useEffect, useState } from 'react';
import { StatusBar, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';
import DatabaseService from './src/services/DatabaseService';
import NotificationService from './src/services/NotificationService';
import SplashScreen from './src/components/SplashScreen';
import { useNativeTheme } from './src/theme/theme';

export default function App() {
  const theme = useNativeTheme();
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      console.log('🚀 Inizializzazione app...');

      // Initialize database
      console.log('📦 Inizializzazione database...');
      await DatabaseService.initDB();
      
      // Initialize notifications
      console.log('🔔 Inizializzazione notifiche...');
      await NotificationService.configure();
      
      // Request notification permissions
      const hasPermissions = await NotificationService.requestPermissions();
      if (hasPermissions) {
        console.log('✅ Permessi notifiche concessi');
      } else {
        console.log('⚠️ Permessi notifiche negati');
      }

      // Seed database if needed (development only)
      if (__DEV__) {
        await seedDatabaseIfNeeded();
      }

      console.log('✅ App inizializzata con successo');
      setIsReady(true);
      
      // Non nascondiamo più lo splash screen qui - lo gestiamo internamente
    } catch (error) {
      console.error('❌ Errore inizializzazione app:', error);
      setHasError(true);
      Alert.alert(
        'Errore di Inizializzazione',
        'Si è verificato un errore durante l\'avvio dell\'app. Riprova.',
        [
          {
            text: 'Riprova',
            onPress: () => {
              setHasError(false);
              initializeApp();
            }
          }
        ]
      );
    }
  };

  const seedDatabaseIfNeeded = async () => {
    try {
      // Check if we already have users
      const users = await DatabaseService.getAllUsers();
      
      if (users.length === 0) {
        console.log('🌱 Seeding database with sample data...');
        
        // Create sample users
        const sampleUsers = [
          {
            nome: 'Marco Rossi',
            email: 'marco.rossi@email.com',
            telefono: '+39 123 456 7890',
            password: 'password123', // In production, this would be hashed
            livello: 'Intermedio',
            partite_giocate: 15,
            vittorie: 9,
            punti_rpa: 1200,
          },
          {
            nome: 'Luca Bianchi',
            email: 'luca.bianchi@email.com',
            telefono: '+39 098 765 4321',
            password: 'password123',
            livello: 'Avanzato',
            partite_giocate: 25,
            vittorie: 18,
            punti_rpa: 1400,
          },
          {
            nome: 'Andrea Verdi',
            email: 'andrea.verdi@email.com',
            telefono: '+39 555 123 4567',
            password: 'password123',
            livello: 'Principiante',
            partite_giocate: 8,
            vittorie: 3,
            punti_rpa: 950,
          },
          {
            nome: 'Francesco Neri',
            email: 'francesco.neri@email.com',
            telefono: '+39 333 987 6543',
            password: 'password123',
            livello: 'Intermedio',
            partite_giocate: 20,
            vittorie: 12,
            punti_rpa: 1150,
          },
          {
            nome: 'Giuseppe Gialli',
            email: 'giuseppe.gialli@email.com',
            telefono: '+39 777 456 1230',
            password: 'password123',
            livello: 'Avanzato',
            partite_giocate: 30,
            vittorie: 22,
            punti_rpa: 1500,
          },
        ];

        // Insert sample users
        for (const user of sampleUsers) {
          await DatabaseService.createUser(user);
        }

        // Set first user as current user for development
        await DatabaseService.setCurrentUser(sampleUsers[0]);

        // Create some sample matches
        const sampleMatches = [
          {
            data: new Date().toLocaleDateString('it-IT'),
            orario: '18:00',
            campo: 'Campo 1 (Outdoor)',
            tipo: 'outdoor',
            durata: 90,
            prezzo: 20,
            giocatore1: 'Marco Rossi',
            giocatore2: '',
            giocatore3: '',
            giocatore4: '',
            stato: 'aperta',
          },
          {
            data: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('it-IT'),
            orario: '19:30',
            campo: 'Campo 3 (Indoor)',
            tipo: 'indoor',
            durata: 60,
            prezzo: 25,
            giocatore1: 'Luca Bianchi',
            giocatore2: 'Andrea Verdi',
            giocatore3: '',
            giocatore4: '',
            stato: 'aperta',
          },
          {
            data: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('it-IT'),
            orario: '20:00',
            campo: 'Campo 2 (Outdoor)',
            tipo: 'outdoor',
            durata: 120,
            prezzo: 15,
            giocatore1: 'Francesco Neri',
            giocatore2: 'Giuseppe Gialli',
            giocatore3: 'Marco Rossi',
            giocatore4: 'Luca Bianchi',
            stato: 'completa',
          },
        ];

        for (const match of sampleMatches) {
          await DatabaseService.createMatch(match);
        }

        console.log('✅ Database seeded successfully');
      }
    } catch (error) {
      console.error('❌ Errore seeding database:', error);
      // Don't throw error, just log it - seeding is not critical
    }
  };

  if (hasError) {
    return null; // Error alert is already shown
  }

  if (!isReady || showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
        translucent={false}
      />
      <AppNavigator />
    </NavigationContainer>
  );
}
