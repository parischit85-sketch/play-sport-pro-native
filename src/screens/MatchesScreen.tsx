import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';
import NotificationService from '../services/NotificationService';

interface Match {
  id?: number;
  data: string;
  orario: string;
  campo: string;
  tipo: string;
  durata: number;
  prezzo: number;
  giocatore1?: string;
  giocatore2?: string;
  giocatore3?: string;
  giocatore4?: string;
  stato: string;
}

export default function MatchesScreen({ navigation }: any) {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  const [matches, setMatches] = useState<Match[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const matchesData = await DatabaseService.getMatches();
      const user = await DatabaseService.getCurrentUser();
      setMatches(matchesData);
      setCurrentUser(user);
    } catch (error) {
      console.error('Errore caricamento partite:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleJoinMatch = async (match: Match) => {
    if (!currentUser) {
      Alert.alert('Errore', 'Devi essere loggato per unirti a una partita');
      return;
    }

    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    const availableSlot = players.findIndex(player => !player);

    if (availableSlot === -1) {
      Alert.alert('Partita Completa', 'Questa partita è già al completo');
      return;
    }

    // Controlla se l'utente è già nella partita
    if (players.includes(currentUser.nome)) {
      Alert.alert('Già Iscritto', 'Sei già iscritto a questa partita');
      return;
    }

    Alert.alert(
      'Unisciti alla Partita',
      `Vuoi unirti alla partita del ${match.data} alle ${match.orario}?\nCosto: €${match.prezzo}`,
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Unisciti',
          onPress: async () => {
            try {
              const updates: any = {};
              updates[`giocatore${availableSlot + 1}`] = currentUser.nome;
              
              // Se è il quarto giocatore, chiudi la partita
              if (availableSlot === 3) {
                updates.stato = 'completa';
              }

              if (match.id) {
                await DatabaseService.updateMatch(match.id, updates);
                
                // Invia notifica
                await NotificationService.sendMatchJoinedNotification({
                  id: match.id.toString(),
                  data: match.data,
                  orario: match.orario,
                  campo: match.campo,
                  giocatori: [...players.filter(p => p), currentUser.nome]
                });

                // Programma promemoria
                await NotificationService.scheduleMatchReminder({
                  id: match.id.toString(),
                  data: match.data,
                  orario: match.orario,
                  campo: match.campo,
                  giocatori: [...players.filter(p => p), currentUser.nome]
                });
              }

              await loadData();
              Alert.alert('Successo', 'Ti sei unito alla partita!');
            } catch (error) {
              console.error('Errore unione partita:', error);
              Alert.alert('Errore', 'Impossibile unirti alla partita');
            }
          }
        }
      ]
    );
  };

  const handleDeleteMatch = async (match: Match) => {
    Alert.alert(
      'Elimina Partita',
      'Sei sicuro di voler eliminare questa partita?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
          style: 'destructive',
          onPress: async () => {
            try {
              if (match.id) {
                await DatabaseService.deleteMatch(match.id);
                await NotificationService.cancelMatchNotifications(match.id.toString());
              }
              await loadData();
              Alert.alert('Successo', 'Partita eliminata');
            } catch (error) {
              console.error('Errore eliminazione partita:', error);
              Alert.alert('Errore', 'Impossibile eliminare la partita');
            }
          }
        }
      ]
    );
  };

  const getMatchStatusColor = (match: Match) => {
    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    const playerCount = players.filter(p => p).length;
    
    if (playerCount === 4) return theme.colors.success;
    if (playerCount >= 2) return theme.colors.warning;
    return theme.colors.error;
  };

  const getMatchStatusText = (match: Match) => {
    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    const playerCount = players.filter(p => p).length;
    
    if (playerCount === 4) return 'Completa';
    return `${playerCount}/4 giocatori`;
  };

  const MatchCard = ({ match }: { match: Match }) => {
    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    const playerCount = players.filter(p => p).length;
    const isUserInMatch = currentUser && players.includes(currentUser.nome);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          isUserInMatch && { borderColor: theme.colors.brand, borderWidth: 2 }
        ]}
        onPress={() => {
          setSelectedMatch(match);
          setModalVisible(true);
        }}
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <View style={styles.row}>
              <Icon 
                name={match.tipo === 'outdoor' ? 'weather-sunny' : 'home'} 
                size={16} 
                color={match.tipo === 'outdoor' ? theme.colors.outdoor : theme.colors.indoor}
                style={{ marginRight: theme.spacing.xs }}
              />
              <Text style={[styles.text, { fontWeight: '600' }]}>
                {match.campo} • {match.data}
              </Text>
            </View>
            
            <View style={styles.row}>
              <Icon 
                name="clock-outline" 
                size={14} 
                color={theme.colors.textMuted}
                style={{ marginRight: theme.spacing.xs }}
              />
              <Text style={styles.textSecondary}>
                {match.orario} • {match.durata} min
              </Text>
            </View>

            <View style={styles.row}>
              <Icon 
                name="currency-eur" 
                size={14} 
                color={theme.colors.textMuted}
                style={{ marginRight: theme.spacing.xs }}
              />
              <Text style={styles.textSecondary}>
                €{match.prezzo}
              </Text>
            </View>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <View style={[styles.chip, { backgroundColor: getMatchStatusColor(match) }]}>
              <Text style={styles.chipText}>
                {getMatchStatusText(match)}
              </Text>
            </View>
            
            {isUserInMatch && (
              <View style={[styles.chip, { backgroundColor: theme.colors.brand, marginTop: theme.spacing.xs }]}>
                <Text style={styles.chipText}>
                  Iscritto
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const MatchModal = () => {
    if (!selectedMatch) return null;

    const players = [selectedMatch.giocatore1, selectedMatch.giocatore2, selectedMatch.giocatore3, selectedMatch.giocatore4];
    const playerCount = players.filter(p => p).length;
    const isUserInMatch = currentUser && players.includes(currentUser.nome);
    const canJoin = playerCount < 4 && !isUserInMatch;
    const canDelete = currentUser && (selectedMatch.giocatore1 === currentUser.nome || playerCount === 0);

    return (
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          padding: theme.spacing.md,
        }}>
          <View style={[
            styles.card,
            { 
              marginHorizontal: 0,
              maxHeight: '80%',
            }
          ]}>
            <ScrollView>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>Dettagli Partita</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="close" size={24} color={theme.colors.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={[styles.text, { fontWeight: '600', marginBottom: theme.spacing.xs }]}>
                  📍 {selectedMatch.campo}
                </Text>
                <Text style={styles.textSecondary}>
                  📅 {selectedMatch.data} alle {selectedMatch.orario}
                </Text>
                <Text style={styles.textSecondary}>
                  ⏱️ Durata: {selectedMatch.durata} minuti
                </Text>
                <Text style={styles.textSecondary}>
                  💰 Prezzo: €{selectedMatch.prezzo}
                </Text>
              </View>

              <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
                👥 Giocatori ({playerCount}/4)
              </Text>

              {players.map((player, index) => (
                <View key={index} style={[styles.row, { marginBottom: theme.spacing.xs }]}>
                  <Icon 
                    name={player ? 'account' : 'account-outline'} 
                    size={20} 
                    color={player ? theme.colors.success : theme.colors.textMuted}
                    style={{ marginRight: theme.spacing.sm }}
                  />
                  <Text style={player ? styles.text : styles.textMuted}>
                    {player || `Giocatore ${index + 1} (libero)`}
                  </Text>
                </View>
              ))}

              <View style={styles.divider} />

              <View style={styles.row}>
                {canJoin && (
                  <TouchableOpacity
                    style={[styles.button, { flex: 1, marginRight: theme.spacing.xs }]}
                    onPress={() => {
                      setModalVisible(false);
                      handleJoinMatch(selectedMatch);
                    }}
                  >
                    <Text style={styles.buttonText}>Unisciti</Text>
                  </TouchableOpacity>
                )}

                {canDelete && (
                  <TouchableOpacity
                    style={[styles.buttonSecondary, { flex: canJoin ? 1 : undefined, marginLeft: canJoin ? theme.spacing.xs : 0 }]}
                    onPress={() => {
                      setModalVisible(false);
                      handleDeleteMatch(selectedMatch);
                    }}
                  >
                    <Text style={[styles.buttonTextSecondary, { color: theme.colors.error }]}>
                      Elimina
                    </Text>
                  </TouchableOpacity>
                )}

                {!canJoin && !canDelete && (
                  <TouchableOpacity
                    style={[styles.buttonSecondary, { flex: 1 }]}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.buttonTextSecondary}>Chiudi</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const openMatches = matches.filter(match => {
    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    return players.filter(p => p).length < 4;
  });

  const myMatches = currentUser ? matches.filter(match => {
    const players = [match.giocatore1, match.giocatore2, match.giocatore3, match.giocatore4];
    return players.includes(currentUser.nome);
  }) : [];

  return (
    <View style={styles.safeContainer}>
      {/* Header con pulsante crea */}
      <View style={[styles.card, { flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.spacing.md }]}>
        <View>
          <Text style={styles.subtitle}>🎾 Le Tue Partite</Text>
          <Text style={styles.textMuted}>
            {matches.length} partite totali • {openMatches.length} aperte
          </Text>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('CreateMatch')}
        >
          <Icon name="plus" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Le mie partite */}
        {myMatches.length > 0 && (
          <View>
            <Text style={[styles.subtitle, { marginHorizontal: theme.spacing.md, marginTop: theme.spacing.md }]}>
              🏆 Le Mie Partite ({myMatches.length})
            </Text>
            {myMatches.map(match => (
              <MatchCard key={`my-${match.id}`} match={match} />
            ))}
          </View>
        )}

        {/* Partite aperte */}
        {openMatches.length > 0 && (
          <View>
            <Text style={[styles.subtitle, { marginHorizontal: theme.spacing.md, marginTop: theme.spacing.md }]}>
              🔓 Partite Aperte ({openMatches.length})
            </Text>
            {openMatches.map(match => (
              <MatchCard key={`open-${match.id}`} match={match} />
            ))}
          </View>
        )}

        {/* Tutte le partite */}
        {matches.length > 0 && (
          <View>
            <Text style={[styles.subtitle, { marginHorizontal: theme.spacing.md, marginTop: theme.spacing.md }]}>
              📋 Tutte le Partite ({matches.length})
            </Text>
            {matches.map(match => (
              <MatchCard key={`all-${match.id}`} match={match} />
            ))}
          </View>
        )}

        {matches.length === 0 && (
          <View style={[styles.card, styles.center, { marginTop: theme.spacing.xxl }]}>
            <Icon name="tennis" size={48} color={theme.colors.textMuted} />
            <Text style={[styles.title, { marginTop: theme.spacing.md, textAlign: 'center' }]}>
              Nessuna Partita
            </Text>
            <Text style={[styles.textMuted, { textAlign: 'center', marginBottom: theme.spacing.md }]}>
              Crea la prima partita per iniziare!
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('CreateMatch')}
            >
              <Text style={styles.buttonText}>Crea Partita</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <MatchModal />
    </View>
  );
}
