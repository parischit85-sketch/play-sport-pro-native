import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
  TextInput,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';
import NotificationService from '../services/NotificationService';

interface UserStats {
  partiteGiocate: number;
  vittorie: number;
  sconfitte: number;
  percentualeVittorie: number;
  rpa: number;
  posizione: number;
  streak: number;
  ultimaPartita: string;
}

interface Settings {
  notifiche: boolean;
  notifichePartite: boolean;
  notificheTornei: boolean;
  temaScuro: boolean;
  suoniAttivi: boolean;
}

export default function ProfileScreen() {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [settings, setSettings] = useState<Settings>({
    notifiche: true,
    notifichePartite: true,
    notificheTornei: true,
    temaScuro: false,
    suoniAttivi: true,
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    nome: '',
    email: '',
    telefono: '',
  });

  useEffect(() => {
    loadUserData();
    loadSettings();
  }, []);

  const loadUserData = async () => {
    try {
      const user = await DatabaseService.getCurrentUser();
      setCurrentUser(user);
      
      if (user) {
        setEditForm({
          nome: user.nome || '',
          email: user.email || '',
          telefono: user.telefono || '',
        });

        // Load user stats - simulate for now
        const stats: UserStats = {
          partiteGiocate: Math.floor(Math.random() * 50) + 10,
          vittorie: 0,
          sconfitte: 0,
          percentualeVittorie: 0,
          rpa: 1000 + Math.floor(Math.random() * 400),
          posizione: Math.floor(Math.random() * 20) + 1,
          streak: Math.floor(Math.random() * 10) - 5,
          ultimaPartita: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toLocaleDateString('it-IT'),
        };
        
        stats.vittorie = Math.floor(stats.partiteGiocate * (0.3 + Math.random() * 0.4));
        stats.sconfitte = stats.partiteGiocate - stats.vittorie;
        stats.percentualeVittorie = (stats.vittorie / stats.partiteGiocate) * 100;
        
        setUserStats(stats);
      }
    } catch (error) {
      console.error('Errore caricamento dati utente:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('userSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Errore caricamento impostazioni:', error);
    }
  };

  const saveSettings = async (newSettings: Settings) => {
    try {
      await AsyncStorage.setItem('userSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
      
      // Update notification permissions if needed
      if (newSettings.notifiche) {
        await NotificationService.requestPermissions();
      }
    } catch (error) {
      console.error('Errore salvataggio impostazioni:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!editForm.nome.trim()) {
      Alert.alert('Errore', 'Il nome è obbligatorio');
      return;
    }

    try {
      // Update user in database
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          nome: editForm.nome,
          email: editForm.email,
          telefono: editForm.telefono,
        };
        
        await DatabaseService.updateUser(updatedUser);
        setCurrentUser(updatedUser);
      }
      
      Alert.alert('Successo', 'Profilo aggiornato con successo');
      setShowEditModal(false);
    } catch (error) {
      console.error('Errore aggiornamento profilo:', error);
      Alert.alert('Errore', 'Impossibile aggiornare il profilo');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Conferma Logout',
      'Sei sicuro di voler uscire?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Esci',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.logout();
              // In a real app, navigate to login screen
              Alert.alert('Logout', 'Logout eseguito con successo');
            } catch (error) {
              console.error('Errore logout:', error);
            }
          }
        }
      ]
    );
  };

  const StatsCard = () => (
    <View style={styles.card}>
      <Text style={[styles.subtitle, { marginBottom: theme.spacing.lg, textAlign: 'center' }]}>
        📊 Le Tue Statistiche
      </Text>
      
      {userStats && (
        <>
          <View style={styles.row}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.text, { fontSize: 32, fontWeight: 'bold', color: theme.colors.brand }]}>
                {userStats.rpa}
              </Text>
              <Text style={styles.textMuted}>RPA</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.text, { fontSize: 32, fontWeight: 'bold' }]}>
                #{userStats.posizione}
              </Text>
              <Text style={styles.textMuted}>Posizione</Text>
            </View>
          </View>
          
          <View style={styles.row}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.text, { fontSize: 20, fontWeight: '600' }]}>
                {userStats.partiteGiocate}
              </Text>
              <Text style={styles.textMuted}>Partite</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.text, { fontSize: 20, fontWeight: '600', color: '#4CAF50' }]}>
                {userStats.vittorie}
              </Text>
              <Text style={styles.textMuted}>Vittorie</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.text, { fontSize: 20, fontWeight: '600', color: theme.colors.error }]}>
                {userStats.sconfitte}
              </Text>
              <Text style={styles.textMuted}>Sconfitte</Text>
            </View>
          </View>

          <View style={{ backgroundColor: theme.colors.accent, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, marginTop: theme.spacing.lg }}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.textMuted}>Percentuale Vittorie</Text>
                <Text style={[styles.text, { fontWeight: '600' }]}>
                  {userStats.percentualeVittorie.toFixed(1)}%
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.textMuted}>Streak</Text>
                <Text style={[styles.text, { fontWeight: '600', color: userStats.streak > 0 ? '#4CAF50' : theme.colors.error }]}>
                  {userStats.streak > 0 ? '+' : ''}{userStats.streak}
                </Text>
              </View>
            </View>
            <Text style={[styles.textMuted, { marginTop: theme.spacing.sm }]}>
              Ultima partita: {userStats.ultimaPartita}
            </Text>
          </View>
        </>
      )}
    </View>
  );

  const SettingsCard = () => (
    <View style={styles.card}>
      <Text style={[styles.subtitle, { marginBottom: theme.spacing.lg }]}>
        ⚙️ Impostazioni
      </Text>
      
      {/* Notifications */}
      <View style={[styles.row, { marginBottom: theme.spacing.md }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.text}>🔔 Notifiche</Text>
          <Text style={styles.textMuted}>Ricevi notifiche generali</Text>
        </View>
        <Switch
          value={settings.notifiche}
          onValueChange={(value) => saveSettings({ ...settings, notifiche: value })}
          trackColor={{ false: theme.colors.cardBorder, true: theme.colors.brand }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Match Notifications */}
      <View style={[styles.row, { marginBottom: theme.spacing.md, opacity: settings.notifiche ? 1 : 0.5 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.text}>🎾 Notifiche Partite</Text>
          <Text style={styles.textMuted}>Avvisi per le tue partite</Text>
        </View>
        <Switch
          value={settings.notifichePartite && settings.notifiche}
          onValueChange={(value) => saveSettings({ ...settings, notifichePartite: value })}
          disabled={!settings.notifiche}
          trackColor={{ false: theme.colors.cardBorder, true: theme.colors.brand }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Tournament Notifications */}
      <View style={[styles.row, { marginBottom: theme.spacing.md, opacity: settings.notifiche ? 1 : 0.5 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.text}>🏆 Notifiche Tornei</Text>
          <Text style={styles.textMuted}>Avvisi sui tornei</Text>
        </View>
        <Switch
          value={settings.notificheTornei && settings.notifiche}
          onValueChange={(value) => saveSettings({ ...settings, notificheTornei: value })}
          disabled={!settings.notifiche}
          trackColor={{ false: theme.colors.cardBorder, true: theme.colors.brand }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Sound */}
      <View style={[styles.row, { marginBottom: theme.spacing.md }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.text}>🔊 Suoni</Text>
          <Text style={styles.textMuted}>Effetti sonori dell'app</Text>
        </View>
        <Switch
          value={settings.suoniAttivi}
          onValueChange={(value) => saveSettings({ ...settings, suoniAttivi: value })}
          trackColor={{ false: theme.colors.cardBorder, true: theme.colors.brand }}
          thumbColor="#ffffff"
        />
      </View>
    </View>
  );

  const EditProfileModal = () => (
    <Modal
      visible={showEditModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.safeContainer}>
        <View style={[styles.modalHeader, { backgroundColor: theme.colors.cardBackground }]}>
          <TouchableOpacity onPress={() => setShowEditModal(false)}>
            <Icon name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Modifica Profilo</Text>
          <TouchableOpacity onPress={handleSaveProfile}>
            <Text style={[styles.text, { color: theme.colors.brand, fontWeight: '600' }]}>
              Salva
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.card}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.lg }]}>
              👤 Informazioni Personali
            </Text>

            <View style={{ marginBottom: theme.spacing.lg }}>
              <Text style={[styles.text, { marginBottom: theme.spacing.sm, fontWeight: '600' }]}>
                Nome *
              </Text>
              <TextInput
                style={styles.input}
                value={editForm.nome}
                onChangeText={(text) => setEditForm({ ...editForm, nome: text })}
                placeholder="Il tuo nome"
                placeholderTextColor={theme.colors.textMuted}
              />
            </View>

            <View style={{ marginBottom: theme.spacing.lg }}>
              <Text style={[styles.text, { marginBottom: theme.spacing.sm, fontWeight: '600' }]}>
                Email
              </Text>
              <TextInput
                style={styles.input}
                value={editForm.email}
                onChangeText={(text) => setEditForm({ ...editForm, email: text })}
                placeholder="La tua email"
                placeholderTextColor={theme.colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={{ marginBottom: theme.spacing.lg }}>
              <Text style={[styles.text, { marginBottom: theme.spacing.sm, fontWeight: '600' }]}>
                Telefono
              </Text>
              <TextInput
                style={styles.input}
                value={editForm.telefono}
                onChangeText={(text) => setEditForm({ ...editForm, telefono: text })}
                placeholder="Il tuo numero di telefono"
                placeholderTextColor={theme.colors.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={styles.safeContainer}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
      >
        {/* Header */}
        <View style={[styles.card, { marginTop: theme.spacing.md }]}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                👋 Ciao {currentUser?.nome || 'Giocatore'}!
              </Text>
              <Text style={styles.textMuted}>
                Gestisci il tuo profilo e le impostazioni
              </Text>
            </View>
            <TouchableOpacity
              style={styles.buttonSecondary}
              onPress={() => setShowEditModal(true)}
            >
              <Icon name="pencil" size={20} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* User Info */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[
              { 
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: theme.colors.brand,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: theme.spacing.lg
              }
            ]}>
              <Text style={{ fontSize: 32, color: '#ffffff' }}>
                {currentUser?.nome?.charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.text, { fontSize: 20, fontWeight: '600', marginBottom: theme.spacing.xs }]}>
                {currentUser?.nome || 'Nome non disponibile'}
              </Text>
              {currentUser?.email && (
                <Text style={[styles.textMuted, { marginBottom: theme.spacing.xs }]}>
                  📧 {currentUser.email}
                </Text>
              )}
              {currentUser?.telefono && (
                <Text style={styles.textMuted}>
                  📞 {currentUser.telefono}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Stats */}
        <StatsCard />

        {/* Settings */}
        <SettingsCard />

        {/* Actions */}
        <View style={styles.card}>
          <Text style={[styles.subtitle, { marginBottom: theme.spacing.lg }]}>
            🔧 Azioni
          </Text>
          
          <TouchableOpacity
            style={[styles.buttonSecondary, { marginBottom: theme.spacing.md }]}
            onPress={() => {
              Alert.alert(
                'Test Notifica',
                'Invio notifica di test...',
                [{ text: 'OK' }]
              );
              NotificationService.sendLocalNotification({
                title: '🎾 Test Notifica',
                body: 'Le notifiche funzionano correttamente!',
              });
            }}
          >
            <View style={styles.row}>
              <Icon name="bell-ring" size={20} color={theme.colors.text} style={{ marginRight: theme.spacing.sm }} />
              <Text style={styles.buttonTextSecondary}>Test Notifiche</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonSecondary, { marginBottom: theme.spacing.md }]}
            onPress={() => {
              Alert.alert(
                'Supporto',
                'Per supporto contatta:\n📧 support@play-sport.pro\n📞 +39 123 456 7890\n\n🌐 www.play-sport.pro',
                [{ text: 'OK' }]
              );
            }}
          >
            <View style={styles.row}>
              <Icon name="help-circle" size={20} color={theme.colors.text} style={{ marginRight: theme.spacing.sm }} />
              <Text style={styles.buttonTextSecondary}>Supporto</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonSecondary, { borderColor: theme.colors.error }]}
            onPress={handleLogout}
          >
            <View style={styles.row}>
              <Icon name="logout" size={20} color={theme.colors.error} style={{ marginRight: theme.spacing.sm }} />
              <Text style={[styles.buttonTextSecondary, { color: theme.colors.error }]}>
                Logout
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <EditProfileModal />
    </View>
  );
}
