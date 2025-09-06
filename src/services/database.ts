// =============================================
// FILE: src/services/database.ts
// Database Service nativo con SQLite
// =============================================

import SQLite from 'react-native-sqlite-storage';

// Enable debug mode
SQLite.DEBUG(true);
SQLite.enablePromise(true);

export interface Player {
  id: string;
  name: string;
  rating: number;
  matches: number;
  wins: number;
  losses: number;
  createdAt: string;
}

export interface Match {
  id: string;
  date: string;
  time: string;
  field: string;
  players: string[];
  score: string;
  winner?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  date: string;
  time: string;
  field: string;
  playerName: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt: string;
}

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabase({
        name: 'MarsicaPadelLeague.db',
        location: 'default',
      });

      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const createPlayersTable = `
      CREATE TABLE IF NOT EXISTS players (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        rating REAL DEFAULT 1000,
        matches INTEGER DEFAULT 0,
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createMatchesTable = `
      CREATE TABLE IF NOT EXISTS matches (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        field TEXT NOT NULL,
        players TEXT NOT NULL,
        score TEXT,
        winner TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createBookingsTable = `
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        field TEXT NOT NULL,
        playerName TEXT NOT NULL,
        status TEXT DEFAULT 'confirmed',
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await this.db.executeSql(createPlayersTable);
    await this.db.executeSql(createMatchesTable);
    await this.db.executeSql(createBookingsTable);
  }

  // Players methods
  async getPlayers(): Promise<Player[]> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM players ORDER BY rating DESC');
    const players: Player[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      players.push(results.rows.item(i));
    }

    return players;
  }

  async createPlayer(player: Omit<Player, 'id' | 'createdAt'>): Promise<Player> {
    if (!this.db) throw new Error('Database not initialized');

    const id = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const createdAt = new Date().toISOString();
    
    const newPlayer: Player = {
      id,
      createdAt,
      ...player,
    };

    await this.db.executeSql(
      'INSERT INTO players (id, name, rating, matches, wins, losses, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newPlayer.id, newPlayer.name, newPlayer.rating, newPlayer.matches, newPlayer.wins, newPlayer.losses, newPlayer.createdAt]
    );

    return newPlayer;
  }

  async updatePlayer(playerId: string, updates: Partial<Player>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates);
    
    await this.db.executeSql(
      `UPDATE players SET ${setClause} WHERE id = ?`,
      [...values, playerId]
    );
  }

  // Matches methods
  async getMatches(): Promise<Match[]> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM matches ORDER BY date DESC, time DESC');
    const matches: Match[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const match = results.rows.item(i);
      matches.push({
        ...match,
        players: JSON.parse(match.players), // Parse JSON string back to array
      });
    }

    return matches;
  }

  async createMatch(match: Omit<Match, 'id' | 'createdAt'>): Promise<Match> {
    if (!this.db) throw new Error('Database not initialized');

    const id = `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const createdAt = new Date().toISOString();
    
    const newMatch: Match = {
      id,
      createdAt,
      ...match,
    };

    await this.db.executeSql(
      'INSERT INTO matches (id, date, time, field, players, score, winner, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        newMatch.id,
        newMatch.date,
        newMatch.time,
        newMatch.field,
        JSON.stringify(newMatch.players), // Store array as JSON string
        newMatch.score,
        newMatch.winner,
        newMatch.createdAt
      ]
    );

    return newMatch;
  }

  // Bookings methods
  async getBookings(): Promise<Booking[]> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM bookings ORDER BY date DESC, time DESC');
    const bookings: Booking[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      bookings.push(results.rows.item(i));
    }

    return bookings;
  }

  async createBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Promise<Booking> {
    if (!this.db) throw new Error('Database not initialized');

    const id = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const createdAt = new Date().toISOString();
    
    const newBooking: Booking = {
      id,
      createdAt,
      ...booking,
    };

    await this.db.executeSql(
      'INSERT INTO bookings (id, date, time, field, playerName, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newBooking.id, newBooking.date, newBooking.time, newBooking.field, newBooking.playerName, newBooking.status, newBooking.createdAt]
    );

    return newBooking;
  }

  async updateBookingStatus(bookingId: string, status: 'confirmed' | 'pending' | 'cancelled'): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, bookingId]
    );
  }

  // Utility methods
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql('DELETE FROM players');
    await this.db.executeSql('DELETE FROM matches');
    await this.db.executeSql('DELETE FROM bookings');
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
    }
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();
export default databaseService;
