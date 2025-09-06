import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DatePicker from 'react-native-date-picker';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';

const COURTS = [
  { id: 'campo1', name: 'Campo 1 (Outdoor)', type: 'outdoor' },
  { id: 'campo2', name: 'Campo 2 (Outdoor)', type: 'outdoor' },
  { id: 'campo3', name: 'Campo 3 (Indoor)', type: 'indoor' },
  { id: 'campo4', name: 'Campo 4 (Indoor)', type: 'indoor' },
];

const DURATIONS = [60, 90, 120];
const PRICES = [15, 20, 25, 30];

export default function CreateMatchScreen({ navigation }: any) {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  
  const [formData, setFormData] = useState({
    data: new Date(),
    orario: new Date(),
    campo: '',
    tipo: '',
    durata: 90,
    prezzo: 20,
  });
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const user = await DatabaseService.getCurrentUser();
    setCurrentUser(user);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('it-IT', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCreateMatch = async () => {
    if (!formData.campo) {
      Alert.alert('Errore', 'Seleziona un campo');
      return;
    }

    if (!currentUser) {
      Alert.alert('Errore', 'Devi essere loggato per creare una partita');
      return;
    }

    try {
      const matchData = {
        data: formatDate(formData.data),
        orario: formatTime(formData.orario),
        campo: formData.campo,
        tipo: formData.tipo,
        durata: formData.durata,
        prezzo: formData.prezzo,
        giocatore1: currentUser.nome,
        stato: 'aperta',
      };

      await DatabaseService.createMatch(matchData);
      
      Alert.alert(
        'Successo!',
        'Partita creata con successo',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      console.error('Errore creazione partita:', error);
      Alert.alert('Errore', 'Impossibile creare la partita');
    }
  };

  const CourtSelector = () => (
    <View>
      <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
        🏟️ Seleziona Campo
      </Text>
      {COURTS.map(court => (
        <TouchableOpacity
          key={court.id}
          style={[
            styles.card,
            { 
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: formData.campo === court.name ? theme.colors.brand + '20' : theme.colors.cardBackground,
              borderColor: formData.campo === court.name ? theme.colors.brand : theme.colors.cardBorder,
              borderWidth: formData.campo === court.name ? 2 : 1,
            }
          ]}
          onPress={() => setFormData({ ...formData, campo: court.name, tipo: court.type })}
        >
          <Icon 
            name={court.type === 'outdoor' ? 'weather-sunny' : 'home'} 
            size={24} 
            color={court.type === 'outdoor' ? theme.colors.outdoor : theme.colors.indoor}
            style={{ marginRight: theme.spacing.md }}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.text, { fontWeight: '600' }]}>
              {court.name}
            </Text>
            <Text style={styles.textMuted}>
              {court.type === 'outdoor' ? 'All\'aperto' : 'Al coperto'}
            </Text>
          </View>
          {formData.campo === court.name && (
            <Icon name="check-circle" size={24} color={theme.colors.brand} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const DurationSelector = () => (
    <View>
      <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
        ⏱️ Durata Partita
      </Text>
      <View style={styles.row}>
        {DURATIONS.map(duration => (
          <TouchableOpacity
            key={duration}
            style={[
              styles.card,
              { 
                flex: 1,
                marginHorizontal: theme.spacing.xs,
                alignItems: 'center',
                backgroundColor: formData.durata === duration ? theme.colors.brand : theme.colors.cardBackground,
              }
            ]}
            onPress={() => setFormData({ ...formData, durata: duration })}
          >
            <Text style={[
              styles.text, 
              { 
                fontWeight: '600',
                color: formData.durata === duration ? '#ffffff' : theme.colors.text
              }
            ]}>
              {duration} min
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const PriceSelector = () => (
    <View>
      <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
        💰 Prezzo per Persona
      </Text>
      <View style={styles.row}>
        {PRICES.map(price => (
          <TouchableOpacity
            key={price}
            style={[
              styles.card,
              { 
                flex: 1,
                marginHorizontal: theme.spacing.xs,
                alignItems: 'center',
                backgroundColor: formData.prezzo === price ? theme.colors.brand : theme.colors.cardBackground,
              }
            ]}
            onPress={() => setFormData({ ...formData, prezzo: price })}
          >
            <Text style={[
              styles.text, 
              { 
                fontWeight: '600',
                color: formData.prezzo === price ? '#ffffff' : theme.colors.text
              }
            ]}>
              €{price}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.safeContainer}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
      >
        {/* Header */}
        <View style={[styles.card, { marginTop: theme.spacing.md }]}>
          <Text style={styles.title}>🎾 Crea Nuova Partita</Text>
          <Text style={styles.textMuted}>
            Organizza una partita e invita altri giocatori
          </Text>
        </View>

        {/* Data e Ora */}
        <View style={styles.card}>
          <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
            📅 Data e Ora
          </Text>
          
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.buttonSecondary, { flex: 1, marginRight: theme.spacing.sm }]}
              onPress={() => setShowDatePicker(true)}
            >
              <View style={styles.row}>
                <Icon name="calendar" size={20} color={theme.colors.text} style={{ marginRight: theme.spacing.xs }} />
                <Text style={styles.buttonTextSecondary}>
                  {formatDate(formData.data)}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.buttonSecondary, { flex: 1, marginLeft: theme.spacing.sm }]}
              onPress={() => setShowTimePicker(true)}
            >
              <View style={styles.row}>
                <Icon name="clock-outline" size={20} color={theme.colors.text} style={{ marginRight: theme.spacing.xs }} />
                <Text style={styles.buttonTextSecondary}>
                  {formatTime(formData.orario)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Selettore Campo */}
        <View style={styles.card}>
          <CourtSelector />
        </View>

        {/* Durata */}
        <View style={styles.card}>
          <DurationSelector />
        </View>

        {/* Prezzo */}
        <View style={styles.card}>
          <PriceSelector />
        </View>

        {/* Riepilogo */}
        <View style={styles.card}>
          <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
            📋 Riepilogo
          </Text>
          <View style={{ backgroundColor: theme.colors.accent, padding: theme.spacing.md, borderRadius: theme.borderRadius.md }}>
            <Text style={styles.text}>
              📍 Campo: {formData.campo || 'Non selezionato'}
            </Text>
            <Text style={styles.text}>
              📅 Data: {formatDate(formData.data)} alle {formatTime(formData.orario)}
            </Text>
            <Text style={styles.text}>
              ⏱️ Durata: {formData.durata} minuti
            </Text>
            <Text style={styles.text}>
              💰 Prezzo: €{formData.prezzo} a persona
            </Text>
            <Text style={[styles.text, { fontWeight: '600', marginTop: theme.spacing.sm }]}>
              🎯 Totale campo: €{formData.prezzo * 4}
            </Text>
          </View>
        </View>

        {/* Pulsante Crea */}
        <View style={{ paddingHorizontal: theme.spacing.md }}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleCreateMatch}
          >
            <Text style={styles.buttonText}>🚀 Crea Partita</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Picker */}
      <DatePicker
        modal
        open={showDatePicker}
        date={formData.data}
        mode="date"
        locale="it"
        title="Seleziona Data"
        confirmText="Conferma"
        cancelText="Annulla"
        onConfirm={(date) => {
          setFormData({ ...formData, data: date });
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />

      {/* Time Picker */}
      <DatePicker
        modal
        open={showTimePicker}
        date={formData.orario}
        mode="time"
        locale="it"
        title="Seleziona Orario"
        confirmText="Conferma"
        cancelText="Annulla"
        onConfirm={(time) => {
          setFormData({ ...formData, orario: time });
          setShowTimePicker(false);
        }}
        onCancel={() => setShowTimePicker(false)}
      />
    </View>
  );
}
