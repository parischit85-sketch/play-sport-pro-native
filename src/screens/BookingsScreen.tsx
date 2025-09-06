import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DatePicker from 'react-native-date-picker';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';
import NotificationService from '../services/NotificationService';

interface Booking {
  id?: number | string;
  campo: string;
  data: string;
  orario: string;
  durata: number;
  utente: string;
  telefono?: string;
  note?: string;
  prezzo: number;
  pagato: boolean;
  createdAt?: string;
}

const COURTS = [
  { id: 'campo1', name: 'Campo 1 (Outdoor)', type: 'outdoor', hourlyRate: 15 },
  { id: 'campo2', name: 'Campo 2 (Outdoor)', type: 'outdoor', hourlyRate: 15 },
  { id: 'campo3', name: 'Campo 3 (Indoor)', type: 'indoor', hourlyRate: 25 },
  { id: 'campo4', name: 'Campo 4 (Indoor)', type: 'indoor', hourlyRate: 25 },
];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '14:00', '15:00', '16:00', '17:00', '18:00',
  '19:00', '20:00', '21:00', '22:00'
];

export default function BookingsScreen() {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [filterDate, setFilterDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Form data for new booking
  const [formData, setFormData] = useState({
    campo: '',
    data: new Date(),
    orario: '18:00',
    durata: 60,
    telefono: '',
    note: '',
  });

  useEffect(() => {
    loadData();
  }, [filterDate]);

  const loadData = async () => {
    const user = await DatabaseService.getCurrentUser();
    setCurrentUser(user);
    
    // For now, load all bookings - in a real app you'd have a bookings table
    const allBookings = await DatabaseService.getUserBookings(user?.id?.toString() || '');
    // Convert BookingData to Booking format
    const bookingsWithExtras = allBookings.map(booking => ({
      ...booking,
      durata: 60,
      prezzo: 20,
      pagato: false,
      telefono: '',
      note: '',
    }));
    setBookings(bookingsWithExtras);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getCourtInfo = (courtName: string) => {
    return COURTS.find(court => court.name === courtName) || COURTS[0];
  };

  const calculatePrice = (court: string, duration: number) => {
    const courtInfo = getCourtInfo(court);
    return (courtInfo.hourlyRate * duration) / 60;
  };

  const handleCreateBooking = async () => {
    if (!formData.campo) {
      Alert.alert('Errore', 'Seleziona un campo');
      return;
    }

    if (!currentUser) {
      Alert.alert('Errore', 'Devi essere loggato per prenotare');
      return;
    }

    try {
      const bookingData: Booking = {
        campo: formData.campo,
        data: formatDate(formData.data),
        orario: formData.orario,
        durata: formData.durata,
        utente: currentUser.nome,
        telefono: formData.telefono,
        note: formData.note,
        prezzo: calculatePrice(formData.campo, formData.durata),
        pagato: false,
        createdAt: new Date().toISOString(),
      };

      // In a real app, you'd have a bookings service
      // For now, we'll simulate saving to database
      console.log('Creating booking:', bookingData);
      
      // Send confirmation notification
      await NotificationService.sendLocalNotification({
        title: '✅ Prenotazione Confermata',
        body: `Campo prenotato per ${bookingData.data} alle ${bookingData.orario}`,
      });

      Alert.alert(
        'Successo!',
        'Prenotazione creata con successo',
        [{ text: 'OK', onPress: () => setShowCreateModal(false) }]
      );
      
      // Reset form
      setFormData({
        campo: '',
        data: new Date(),
        orario: '18:00',
        durata: 60,
        telefono: '',
        note: '',
      });
      
      loadData();
    } catch (error) {
      console.error('Errore creazione prenotazione:', error);
      Alert.alert('Errore', 'Impossibile creare la prenotazione');
    }
  };

  const handleDeleteBooking = async (booking: Booking) => {
    Alert.alert(
      'Conferma Cancellazione',
      'Sei sicuro di voler cancellare questa prenotazione?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Cancella',
          style: 'destructive',
          onPress: async () => {
            // In a real app, delete from database
            console.log('Deleting booking:', booking.id);
            setBookings(prev => prev.filter(b => b.id !== booking.id));
            setShowDetailModal(false);
          }
        }
      ]
    );
  };

  const BookingCard = ({ booking }: { booking: Booking }) => {
    const courtInfo = getCourtInfo(booking.campo);
    
    return (
      <TouchableOpacity
        style={[styles.card, { marginVertical: theme.spacing.xs }]}
        onPress={() => {
          setSelectedBooking(booking);
          setShowDetailModal(true);
        }}
      >
        <View style={styles.row}>
          <Icon 
            name={courtInfo.type === 'outdoor' ? 'weather-sunny' : 'home'} 
            size={28} 
            color={courtInfo.type === 'outdoor' ? theme.colors.outdoor : theme.colors.indoor}
          />
          <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
            <Text style={[styles.text, { fontWeight: '600' }]}>
              {booking.campo}
            </Text>
            <Text style={styles.textMuted}>
              {booking.data} • {booking.orario} • {booking.durata}min
            </Text>
            <Text style={[styles.text, { fontSize: 14, marginTop: theme.spacing.xs }]}>
              💰 €{booking.prezzo.toFixed(2)}
              {booking.pagato ? ' ✅' : ' ⏳'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Icon name="chevron-right" size={24} color={theme.colors.textMuted} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const CreateBookingModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.safeContainer}>
        <View style={[styles.modalHeader, { backgroundColor: theme.colors.cardBackground }]}>
          <TouchableOpacity onPress={() => setShowCreateModal(false)}>
            <Icon name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Nuova Prenotazione</Text>
          <TouchableOpacity onPress={handleCreateBooking}>
            <Text style={[styles.text, { color: theme.colors.brand, fontWeight: '600' }]}>
              Prenota
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {/* Campo Selection */}
          <View style={{ marginBottom: theme.spacing.lg }}>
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
                onPress={() => setFormData({ ...formData, campo: court.name })}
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
                    €{court.hourlyRate}/ora • {court.type === 'outdoor' ? 'All\'aperto' : 'Al coperto'}
                  </Text>
                </View>
                {formData.campo === court.name && (
                  <Icon name="check-circle" size={24} color={theme.colors.brand} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Data */}
          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              📅 Data
            </Text>
            <TouchableOpacity
              style={styles.buttonSecondary}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.buttonTextSecondary}>
                {formatDate(formData.data)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Orario */}
          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              🕐 Orario
            </Text>
            <FlatList
              data={TIME_SLOTS}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.card,
                    { 
                      marginRight: theme.spacing.sm,
                      minWidth: 80,
                      alignItems: 'center',
                      backgroundColor: formData.orario === item ? theme.colors.brand : theme.colors.cardBackground,
                    }
                  ]}
                  onPress={() => setFormData({ ...formData, orario: item })}
                >
                  <Text style={[
                    styles.text,
                    { 
                      color: formData.orario === item ? '#ffffff' : theme.colors.text,
                      fontWeight: '600'
                    }
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* Durata */}
          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              ⏱️ Durata
            </Text>
            <View style={styles.row}>
              {[60, 90, 120].map(duration => (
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
                    {duration}min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Telefono */}
          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              📞 Telefono (opzionale)
            </Text>
            <TextInput
              style={styles.input}
              value={formData.telefono}
              onChangeText={(text) => setFormData({ ...formData, telefono: text })}
              placeholder="Numero di telefono"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>

          {/* Note */}
          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              📝 Note (opzionale)
            </Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={formData.note}
              onChangeText={(text) => setFormData({ ...formData, note: text })}
              placeholder="Note aggiuntive..."
              placeholderTextColor={theme.colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Prezzo */}
          {formData.campo && (
            <View style={styles.card}>
              <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
                💰 Riepilogo Prezzo
              </Text>
              <Text style={styles.text}>
                Prezzo totale: €{calculatePrice(formData.campo, formData.durata).toFixed(2)}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Date Picker */}
      <DatePicker
        modal
        open={showDatePicker}
        date={formData.data}
        mode="date"
        locale="it"
        minimumDate={new Date()}
        title="Seleziona Data"
        confirmText="Conferma"
        cancelText="Annulla"
        onConfirm={(date) => {
          setFormData({ ...formData, data: date });
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />
    </Modal>
  );

  const BookingDetailModal = () => (
    <Modal
      visible={showDetailModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.safeContainer}>
        <View style={[styles.modalHeader, { backgroundColor: theme.colors.cardBackground }]}>
          <TouchableOpacity onPress={() => setShowDetailModal(false)}>
            <Icon name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Dettagli Prenotazione</Text>
          <TouchableOpacity onPress={() => selectedBooking && handleDeleteBooking(selectedBooking)}>
            <Icon name="delete" size={24} color={theme.colors.error} />
          </TouchableOpacity>
        </View>

        {selectedBooking && (
          <ScrollView style={styles.modalContent}>
            <View style={styles.card}>
              <Text style={[styles.title, { textAlign: 'center', marginBottom: theme.spacing.lg }]}>
                🏟️ {selectedBooking.campo}
              </Text>
              
              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={[styles.text, { fontWeight: '600' }]}>📅 Data e Ora</Text>
                <Text style={styles.text}>
                  {selectedBooking.data} alle {selectedBooking.orario}
                </Text>
              </View>

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={[styles.text, { fontWeight: '600' }]}>⏱️ Durata</Text>
                <Text style={styles.text}>{selectedBooking.durata} minuti</Text>
              </View>

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={[styles.text, { fontWeight: '600' }]}>👤 Utente</Text>
                <Text style={styles.text}>{selectedBooking.utente}</Text>
              </View>

              {selectedBooking.telefono && (
                <View style={{ marginBottom: theme.spacing.md }}>
                  <Text style={[styles.text, { fontWeight: '600' }]}>📞 Telefono</Text>
                  <Text style={styles.text}>{selectedBooking.telefono}</Text>
                </View>
              )}

              {selectedBooking.note && (
                <View style={{ marginBottom: theme.spacing.md }}>
                  <Text style={[styles.text, { fontWeight: '600' }]}>📝 Note</Text>
                  <Text style={styles.text}>{selectedBooking.note}</Text>
                </View>
              )}

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={[styles.text, { fontWeight: '600' }]}>💰 Prezzo</Text>
                <Text style={[styles.text, { fontSize: 18 }]}>
                  €{selectedBooking.prezzo.toFixed(2)}
                  {selectedBooking.pagato ? ' ✅ Pagato' : ' ⏳ Da pagare'}
                </Text>
              </View>
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );

  return (
    <View style={styles.safeContainer}>
      {/* Header */}
      <View style={[styles.card, { marginTop: theme.spacing.md }]}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>📅 Le Mie Prenotazioni</Text>
            <Text style={styles.textMuted}>
              {bookings.length} prenotazioni attive
            </Text>
          </View>
          <TouchableOpacity
            style={styles.button}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.buttonText}>+ Prenota</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bookings List */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
      >
        {bookings.length === 0 ? (
          <View style={[styles.card, { alignItems: 'center', marginTop: theme.spacing.xl }]}>
            <Text style={[styles.text, { fontSize: 48, marginBottom: theme.spacing.md }]}>
              📅
            </Text>
            <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
              Nessuna prenotazione
            </Text>
            <Text style={[styles.textMuted, { textAlign: 'center' }]}>
              Non hai ancora prenotazioni attive.{'\n'}
              Crea la tua prima prenotazione!
            </Text>
            <TouchableOpacity
              style={[styles.button, { marginTop: theme.spacing.lg }]}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.buttonText}>🎾 Prenota un Campo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          bookings.map((booking, index) => (
            <BookingCard key={index} booking={booking} />
          ))
        )}
      </ScrollView>

      {/* Modals */}
      <CreateBookingModal />
      <BookingDetailModal />
    </View>
  );
}
