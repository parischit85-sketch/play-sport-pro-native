import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';
import NotificationService from '../services/NotificationService';

interface QuickStats {
  totalMatches: number;
  openMatches: number;
  myMatches: number;
  notifications: boolean;
}

export default function HomeScreen({ navigation }: any) {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  const [stats, setStats] = useState<QuickStats>({
    totalMatches: 0,
    openMatches: 0,
    myMatches: 0,
    notifications: false,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Inizializza database
      await DatabaseService.initDB();
      
      // Inizializza notifiche
      const notificationEnabled = await NotificationService.initialize();
      
      // Carica utente corrente
      const user = await DatabaseService.getCurrentUser();
      setCurrentUser(user);
      
      // Carica statistiche
      await loadStats();
      
      setStats(prev => ({ ...prev, notifications: notificationEnabled }));
    } catch (error) {
      console.error('Errore inizializzazione:', error);
      Alert.alert('Errore', 'Impossibile inizializzare l\'app');
    }
  };

  const loadStats = async () => {
    try {
      const matchStats = await DatabaseService.getMatchStats();
      const matches = await DatabaseService.getMatches();
      
      // Conta le partite dell'utente corrente
      const user = await DatabaseService.getCurrentUser();
      const myMatches = user ? matches.filter(match => 
        match.giocatore1 === user.nome || 
        match.giocatore2 === user.nome || 
        match.giocatore3 === user.nome || 
        match.giocatore4 === user.nome
      ).length : 0;

      setStats(prev => ({
        ...prev,
        totalMatches: matchStats.total,
        openMatches: matchStats.open,
        myMatches,
      }));
    } catch (error) {
      console.error('Errore caricamento stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const handleNotificationToggle = async () => {
    try {
      if (!stats.notifications) {
        const granted = await NotificationService.requestPermissions();
        if (granted) {
          await NotificationService.sendTestNotification();
          setStats(prev => ({ ...prev, notifications: true }));
          Alert.alert('Notifiche Attivate', 'Riceverai notifiche per le partite!');
        } else {
          Alert.alert('Permessi Negati', 'Non posso inviare notifiche senza i permessi');
        }
      } else {
        Alert.alert('Notifiche Attive', 'Le notifiche sono già attivate!');
      }
    } catch (error) {
      console.error('Errore gestione notifiche:', error);
    }
  };

  const QuickActionCard = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    color = theme.colors.brand 
  }: {
    icon: string;
    title: string;
    subtitle: string;
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.card,
        { 
          flex: 1,
          marginHorizontal: theme.spacing.xs,
          alignItems: 'center',
          paddingVertical: theme.spacing.lg,
        }
      ]}
      onPress={onPress}
    >
      <Icon name={icon} size={32} color={color} style={{ marginBottom: theme.spacing.sm }} />
      <Text style={[styles.text, { fontWeight: '600', textAlign: 'center' }]}>
        {title}
      </Text>
      <Text style={[styles.textMuted, { textAlign: 'center', marginTop: 4 }]}>
        {subtitle}
      </Text>
    </TouchableOpacity>
  );

  const StatsCard = ({ 
    icon, 
    value, 
    label, 
    color = theme.colors.brand 
  }: {
    icon: string;
    value: number;
    label: string;
    color?: string;
  }) => (
    <View style={[styles.card, { flex: 1, alignItems: 'center', marginHorizontal: theme.spacing.xs }]}>
      <Icon name={icon} size={24} color={color} style={{ marginBottom: theme.spacing.xs }} />
      <Text style={[styles.title, { fontSize: theme.fontSize.xl, marginBottom: 0 }]}>
        {value}
      </Text>
      <Text style={[styles.textMuted, { textAlign: 'center' }]}>
        {label}
      </Text>
    </View>
  );

  return (
    <View style={styles.safeContainer}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Benvenuto */}
        <View style={[styles.card, { marginTop: theme.spacing.md }]}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <View style={styles.row}>
                <View style={[
                  {
                    width: 50,
                    height: 50,
                    borderRadius: 12,
                    backgroundColor: theme.colors.brand,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: theme.spacing.md,
                  }
                ]}>
                  <Text style={{ fontSize: 20, color: '#ffffff' }}>▶</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: theme.colors.brand, marginBottom: 2 }]}>
                    Play-Sport.pro
                  </Text>
                  <Text style={styles.textSecondary}>
                    Ciao{currentUser ? `, ${currentUser.nome}` : ''}! 👋
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.row}>
              <Icon 
                name={stats.notifications ? 'bell' : 'bell-outline'} 
                size={24} 
                color={stats.notifications ? theme.colors.success : theme.colors.textMuted} 
              />
            </View>
          </View>
        </View>

        {/* Statistiche Rapide */}
        <View style={{ marginVertical: theme.spacing.md }}>
          <Text style={[styles.subtitle, { marginHorizontal: theme.spacing.md, marginBottom: theme.spacing.sm }]}>
            📊 Statistiche
          </Text>
          <View style={styles.row}>
            <StatsCard
              icon="tennis"
              value={stats.totalMatches}
              label="Partite Totali"
              color={theme.colors.brand}
            />
            <StatsCard
              icon="account-group"
              value={stats.openMatches}
              label="Partite Aperte"
              color={theme.colors.info}
            />
            <StatsCard
              icon="account"
              value={stats.myMatches}
              label="Mie Partite"
              color={theme.colors.success}
            />
          </View>
        </View>

        {/* Azioni Rapide */}
        <View style={{ marginVertical: theme.spacing.md }}>
          <Text style={[styles.subtitle, { marginHorizontal: theme.spacing.md, marginBottom: theme.spacing.sm }]}>
            ⚡ Azioni Rapide
          </Text>
          
          <View style={styles.row}>
            <QuickActionCard
              icon="plus-circle"
              title="Crea Partita"
              subtitle="Organizza nuova sfida"
              onPress={() => navigation.navigate('Matches', { screen: 'CreateMatch' })}
              color={theme.colors.success}
            />
            <QuickActionCard
              icon="calendar-plus"
              title="Prenota Campo"
              subtitle="Campo disponibile"
              onPress={() => navigation.navigate('Bookings')}
              color={theme.colors.info}
            />
          </View>

          <View style={styles.row}>
            <QuickActionCard
              icon="trophy"
              title="Classifica"
              subtitle="Vedi ranking RPA"
              onPress={() => navigation.navigate('Ranking')}
              color={theme.colors.warning}
            />
            <QuickActionCard
              icon={stats.notifications ? 'bell' : 'bell-plus'}
              title={stats.notifications ? 'Notifiche OK' : 'Attiva Notifiche'}
              subtitle={stats.notifications ? 'Sistema attivo' : 'Ricevi avvisi'}
              onPress={handleNotificationToggle}
              color={stats.notifications ? theme.colors.success : theme.colors.textMuted}
            />
          </View>
        </View>

        {/* Status Sistema */}
        <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
          <View style={styles.row}>
            <Icon 
              name="circle" 
              size={12} 
              color={theme.colors.success} 
              style={{ marginRight: theme.spacing.xs }}
            />
            <Text style={[styles.textSecondary, { fontSize: theme.fontSize.sm }]}>
              Sistema operativo
            </Text>
          </View>
          <Text style={[styles.textMuted, { fontSize: theme.fontSize.xs }]}>
            🏓 Padel League v2.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
