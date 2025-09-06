import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNativeTheme, useCommonStyles } from '../theme/theme';
import DatabaseService from '../services/DatabaseService';

interface Player {
  id: string;
  nome: string;
  rpa: number;
  partiteGiocate: number;
  vittorie: number;
  sconfitte: number;
  percentualeVittorie: number;
  streak: number;
  lastMatch: string;
  position?: number;
  positionChange?: number;
}

const CATEGORIES = [
  { id: 'all', name: 'Tutti', icon: 'account-group' },
  { id: 'top10', name: 'Top 10', icon: 'trophy' },
  { id: 'rising', name: 'In Crescita', icon: 'trending-up' },
  { id: 'active', name: 'Attivi', icon: 'clock-fast' },
];

export default function RankingScreen() {
  const theme = useNativeTheme();
  const styles = useCommonStyles();
  
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterPlayers();
  }, [selectedCategory, players]);

  const loadData = async () => {
    try {
      // Load current user
      const user = await DatabaseService.getCurrentUser();
      setCurrentUser(user);

      // Load all players - in a real app this would be from a rankings service
      const allUsers = await DatabaseService.getAllUsers();
      const playersWithStats = await Promise.all(
        allUsers.map(async (user, index) => {
          // Simulate RPA calculation and match stats
          const partiteGiocate = Math.floor(Math.random() * 50) + 5;
          const vittorie = Math.floor(Math.random() * partiteGiocate);
          const sconfitte = partiteGiocate - vittorie;
          const percentualeVittorie = partiteGiocate > 0 ? (vittorie / partiteGiocate) * 100 : 0;
          
          // Simple RPA calculation: base 1000 + wins bonus - losses penalty + percentage bonus
          const rpa = Math.max(100, 
            1000 + (vittorie * 15) - (sconfitte * 10) + Math.floor(percentualeVittorie * 2) + (Math.random() * 200 - 100)
          );

          return {
            id: user.id?.toString() || Math.random().toString(),
            nome: user.nome,
            rpa: Math.floor(rpa),
            partiteGiocate,
            vittorie,
            sconfitte,
            percentualeVittorie,
            streak: Math.floor(Math.random() * 10) - 5, // Random streak between -5 and +5
            lastMatch: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('it-IT'),
            positionChange: Math.floor(Math.random() * 6) - 3, // Random change between -3 and +3
          };
        })
      );

      // Sort by RPA and add positions
      const sortedPlayers = playersWithStats
        .sort((a, b) => b.rpa - a.rpa)
        .map((player, index) => ({
          ...player,
          position: index + 1,
        }));

      setPlayers(sortedPlayers);
    } catch (error) {
      console.error('Errore caricamento classifica:', error);
    }
  };

  const filterPlayers = () => {
    switch (selectedCategory) {
      case 'top10':
        setFilteredPlayers(players.slice(0, 10));
        break;
      case 'rising':
        setFilteredPlayers(players.filter(p => p.positionChange && p.positionChange > 0).slice(0, 20));
        break;
      case 'active':
        setFilteredPlayers(players.filter(p => p.partiteGiocate > 10).slice(0, 20));
        break;
      default:
        setFilteredPlayers(players);
    }
  };

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${position}`;
    }
  };

  const getPositionChangeIcon = (change: number | undefined) => {
    if (!change || change === 0) return null;
    return change > 0 ? '📈' : '📉';
  };

  const getRPAColor = (rpa: number) => {
    if (rpa >= 1400) return theme.colors.brand;
    if (rpa >= 1200) return '#4CAF50';
    if (rpa >= 1000) return '#FF9800';
    return theme.colors.textMuted;
  };

  const getStreakColor = (streak: number) => {
    if (streak > 2) return '#4CAF50';
    if (streak < -2) return theme.colors.error;
    return theme.colors.textMuted;
  };

  const PlayerCard = ({ player, index }: { player: Player; index: number }) => {
    const isCurrentUser = currentUser?.id === player.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.card,
          { 
            marginVertical: theme.spacing.xs,
            backgroundColor: isCurrentUser ? theme.colors.brand + '10' : theme.colors.cardBackground,
            borderColor: isCurrentUser ? theme.colors.brand : theme.colors.cardBorder,
            borderWidth: isCurrentUser ? 2 : 1,
          }
        ]}
      >
        <View style={styles.row}>
          {/* Position and Icon */}
          <View style={{ width: 60, alignItems: 'center' }}>
            <Text style={[styles.text, { fontSize: 18, fontWeight: 'bold' }]}>
              {typeof getRankIcon(player.position || index + 1) === 'string' && getRankIcon(player.position || index + 1).includes('#') 
                ? getRankIcon(player.position || index + 1) 
                : getRankIcon(player.position || index + 1)}
            </Text>
            {getPositionChangeIcon(player.positionChange) && (
              <Text style={{ fontSize: 12 }}>
                {getPositionChangeIcon(player.positionChange)}
              </Text>
            )}
          </View>

          {/* Player Info */}
          <View style={{ flex: 1, marginLeft: theme.spacing.sm }}>
            <View style={styles.row}>
              <Text style={[styles.text, { fontWeight: '600', flex: 1 }]}>
                {player.nome}
                {isCurrentUser && <Text style={{ color: theme.colors.brand }}> (Tu)</Text>}
              </Text>
              <Text style={[styles.text, { fontWeight: 'bold', color: getRPAColor(player.rpa) }]}>
                {player.rpa} RPA
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text style={[styles.textMuted, { flex: 1 }]}>
                {player.partiteGiocate} partite • {player.vittorie}V {player.sconfitte}S
              </Text>
              <Text style={[styles.textMuted, { marginLeft: theme.spacing.md }]}>
                {player.percentualeVittorie.toFixed(0)}%
              </Text>
            </View>

            {/* Streak and Last Match */}
            <View style={styles.row}>
              <Text style={[styles.textMuted, { flex: 1 }]}>
                Ultimo: {player.lastMatch}
              </Text>
              {player.streak !== 0 && (
                <Text style={[styles.textMuted, { color: getStreakColor(player.streak) }]}>
                  {player.streak > 0 ? '+' : ''}{player.streak} streak
                </Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const CategoryTabs = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: theme.spacing.md }}
    >
      {CATEGORIES.map(category => (
        <TouchableOpacity
          key={category.id}
          style={[
            {
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              marginRight: theme.spacing.sm,
              borderRadius: theme.borderRadius.full,
              backgroundColor: selectedCategory === category.id ? theme.colors.brand : theme.colors.cardBackground,
              borderWidth: 1,
              borderColor: selectedCategory === category.id ? theme.colors.brand : theme.colors.cardBorder,
            }
          ]}
          onPress={() => setSelectedCategory(category.id)}
        >
          <View style={styles.row}>
            <Icon 
              name={category.icon} 
              size={16} 
              color={selectedCategory === category.id ? '#ffffff' : theme.colors.text}
              style={{ marginRight: theme.spacing.xs }}
            />
            <Text style={[
              styles.text,
              { 
                color: selectedCategory === category.id ? '#ffffff' : theme.colors.text,
                fontWeight: selectedCategory === category.id ? '600' : '400',
              }
            ]}>
              {category.name}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const StatsHeader = () => {
    const currentUserRank = players.findIndex(p => p.id === currentUser?.id) + 1;
    const currentUserData = players.find(p => p.id === currentUser?.id);
    
    return (
      <View style={styles.card}>
        <Text style={[styles.title, { textAlign: 'center', marginBottom: theme.spacing.lg }]}>
          🏆 Classifica RPA
        </Text>
        
        {currentUserData && (
          <View style={{ backgroundColor: theme.colors.accent, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, marginBottom: theme.spacing.md }}>
            <Text style={[styles.text, { fontWeight: '600', textAlign: 'center' }]}>
              La Tua Posizione
            </Text>
            <Text style={[styles.text, { textAlign: 'center', fontSize: 24, fontWeight: 'bold', marginVertical: theme.spacing.sm }]}>
              {getRankIcon(currentUserRank)} • {currentUserData.rpa} RPA
            </Text>
            <View style={styles.row}>
              <Text style={[styles.textMuted, { flex: 1, textAlign: 'center' }]}>
                {currentUserData.partiteGiocate} partite
              </Text>
              <Text style={[styles.textMuted, { flex: 1, textAlign: 'center' }]}>
                {currentUserData.percentualeVittorie.toFixed(0)}% vittorie
              </Text>
            </View>
          </View>
        )}

        <View style={styles.row}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[styles.text, { fontSize: 24, fontWeight: 'bold' }]}>
              {players.length}
            </Text>
            <Text style={styles.textMuted}>Giocatori</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[styles.text, { fontSize: 24, fontWeight: 'bold' }]}>
              {players.reduce((sum, p) => sum + p.partiteGiocate, 0)}
            </Text>
            <Text style={styles.textMuted}>Partite</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[styles.text, { fontSize: 24, fontWeight: 'bold', color: theme.colors.brand }]}>
              {players.length > 0 ? Math.floor(players.reduce((sum, p) => sum + p.rpa, 0) / players.length) : 0}
            </Text>
            <Text style={styles.textMuted}>RPA Medio</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.safeContainer}>
      {/* Stats Header */}
      <ScrollView style={styles.scrollContainer}>
        <View style={{ paddingTop: theme.spacing.md }}>
          <StatsHeader />
        </View>
        
        {/* Category Tabs */}
        <View style={{ marginVertical: theme.spacing.lg }}>
          <CategoryTabs />
        </View>

        {/* Players List */}
        <View style={{ paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.xxl }}>
          {filteredPlayers.length === 0 ? (
            <View style={[styles.card, { alignItems: 'center' }]}>
              <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>🎾</Text>
              <Text style={[styles.subtitle, { marginBottom: theme.spacing.sm }]}>
                Nessun giocatore
              </Text>
              <Text style={[styles.textMuted, { textAlign: 'center' }]}>
                Non ci sono giocatori in questa categoria
              </Text>
            </View>
          ) : (
            filteredPlayers.map((player, index) => (
              <PlayerCard key={player.id} player={player} index={index} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
