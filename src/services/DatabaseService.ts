import SQLite from 'react-native-sqlite-storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Enable debugging
SQLite.DEBUG(true);
SQLite.enablePromise(true);

interface MatchData {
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

interface BookingData {
  id?: number;
  data: string;
  orario: string;
  campo: string;
  utente: string;
  stato: string;
}

interface UserData {
  id?: number;
  nome: string;
  email?: string;
  telefono?: string;
  password?: string;
  livello: string;
  partite_giocate: number;
  vittorie: number;
  punti_rpa: number;
}

class DatabaseService {
  private database: SQLite.SQLiteDatabase | null = null;

  async initDB() {
    try {
      this.database = await SQLite.openDatabase({
        name: 'PlaySportPro.db',
        location: 'default',
      });
      
      await this.createTables();
      console.log('Database inizializzato con successo');
    } catch (error) {
      console.error('Errore inizializzazione database:', error);
      throw error;
    }
  }

  private async createTables() {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    // Tabella partite
    await this.database.executeSql(`
      CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data TEXT NOT NULL,
        orario TEXT NOT NULL,
        campo TEXT NOT NULL,
        tipo TEXT NOT NULL,
        durata INTEGER NOT NULL,
        prezzo REAL NOT NULL,
        giocatore1 TEXT,
        giocatore2 TEXT,
        giocatore3 TEXT,
        giocatore4 TEXT,
        stato TEXT DEFAULT 'aperta',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabella utenti
    await this.database.executeSql(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        livello INTEGER DEFAULT 1,
        partite_giocate INTEGER DEFAULT 0,
        vittorie INTEGER DEFAULT 0,
        punti_rpa INTEGER DEFAULT 1000,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabella prenotazioni campi
    await this.database.executeSql(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data TEXT NOT NULL,
        orario TEXT NOT NULL,
        campo TEXT NOT NULL,
        utente TEXT NOT NULL,
        stato TEXT DEFAULT 'confermata',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  // CRUD Partite
  async createMatch(matchData: MatchData): Promise<number> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const result = await this.database.executeSql(
        `INSERT INTO matches (data, orario, campo, tipo, durata, prezzo, giocatore1, giocatore2, giocatore3, giocatore4, stato) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          matchData.data,
          matchData.orario,
          matchData.campo,
          matchData.tipo,
          matchData.durata,
          matchData.prezzo,
          matchData.giocatore1 || null,
          matchData.giocatore2 || null,
          matchData.giocatore3 || null,
          matchData.giocatore4 || null,
          matchData.stato || 'aperta'
        ]
      );
      return result[0].insertId;
    } catch (error) {
      console.error('Errore creazione partita:', error);
      throw error;
    }
  }

  async getMatches(): Promise<MatchData[]> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const results = await this.database.executeSql('SELECT * FROM matches ORDER BY data, orario');
      return results[0].rows.raw();
    } catch (error) {
      console.error('Errore recupero partite:', error);
      return [];
    }
  }

  async updateMatch(matchId: number, updates: Partial<MatchData>): Promise<void> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    try {
      await this.database.executeSql(
        `UPDATE matches SET ${setClause} WHERE id = ?`,
        [...values, matchId]
      );
    } catch (error) {
      console.error('Errore aggiornamento partita:', error);
      throw error;
    }
  }

  async deleteMatch(matchId: number): Promise<void> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      await this.database.executeSql('DELETE FROM matches WHERE id = ?', [matchId]);
    } catch (error) {
      console.error('Errore eliminazione partita:', error);
      throw error;
    }
  }

  // CRUD Prenotazioni
  async createBooking(bookingData: BookingData): Promise<number> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const result = await this.database.executeSql(
        `INSERT INTO bookings (data, orario, campo, utente, stato) VALUES (?, ?, ?, ?, ?)`,
        [bookingData.data, bookingData.orario, bookingData.campo, bookingData.utente, bookingData.stato || 'confermata']
      );
      return result[0].insertId;
    } catch (error) {
      console.error('Errore creazione prenotazione:', error);
      throw error;
    }
  }

  async getBookings(): Promise<BookingData[]> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const results = await this.database.executeSql('SELECT * FROM bookings ORDER BY data, orario');
      return results[0].rows.raw();
    } catch (error) {
      console.error('Errore recupero prenotazioni:', error);
      return [];
    }
  }

  async deleteBooking(bookingId: number): Promise<void> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      await this.database.executeSql('DELETE FROM bookings WHERE id = ?', [bookingId]);
    } catch (error) {
      console.error('Errore eliminazione prenotazione:', error);
      throw error;
    }
  }

  // CRUD Utenti
  async createUser(userData: Partial<UserData>): Promise<void> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      await this.database.executeSql(
        'INSERT INTO users (nome, email, telefono, password, livello, partite_giocate, vittorie, punti_rpa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          userData.nome || '', 
          userData.email || '', 
          userData.telefono || '',
          userData.password || '',
          userData.livello || 'Principiante', 
          userData.partite_giocate || 0, 
          userData.vittorie || 0, 
          userData.punti_rpa || 1000
        ]
      );
    } catch (error) {
      console.error('Errore creazione utente:', error);
      throw error;
    }
  }

  async getUsers(): Promise<UserData[]> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const results = await this.database.executeSql('SELECT * FROM users ORDER BY punti_rpa DESC');
      return results[0].rows.raw();
    } catch (error) {
      console.error('Errore recupero utenti:', error);
      return [];
    }
  }

  // Gestione utente corrente
  async saveCurrentUser(userData: UserData): Promise<void> {
    try {
      await AsyncStorage.setItem('currentUser', JSON.stringify(userData));
    } catch (error) {
      console.error('Errore salvataggio utente corrente:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<UserData | null> {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Errore recupero utente corrente:', error);
      return null;
    }
  }

  async clearCurrentUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Errore rimozione utente corrente:', error);
    }
  }

  // Statistiche
  async getMatchStats(): Promise<any> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      const totalMatches = await this.database.executeSql('SELECT COUNT(*) as count FROM matches');
      const openMatches = await this.database.executeSql('SELECT COUNT(*) as count FROM matches WHERE stato = "aperta"');
      const completedMatches = await this.database.executeSql('SELECT COUNT(*) as count FROM matches WHERE stato = "completata"');

      return {
        total: totalMatches[0].rows.item(0).count,
        open: openMatches[0].rows.item(0).count,
        completed: completedMatches[0].rows.item(0).count,
      };
    } catch (error) {
      console.error('Errore recupero statistiche:', error);
      return { total: 0, open: 0, completed: 0 };
    }
  }
  
  // Additional methods for compatibility
  async getAllUsers(): Promise<UserData[]> {
    return this.getUsers();
  }
  
  async setCurrentUser(user: UserData): Promise<void> {
    return this.saveCurrentUser(user);
  }
  
  async updateUser(user: UserData): Promise<void> {
    if (!this.database) {
      throw new Error('Database non inizializzato');
    }

    try {
      await this.database.executeSql(
        'UPDATE users SET nome = ?, email = ?, telefono = ? WHERE id = ?',
        [user.nome, user.email, user.telefono, user.id]
      );
    } catch (error) {
      console.error('Errore aggiornamento utente:', error);
      throw error;
    }
  }
  
  async logout(): Promise<void> {
    return this.clearCurrentUser();
  }
  
  async getUserBookings(userId: string): Promise<BookingData[]> {
    // For now return empty array - in a real app this would query bookings table
    return [];
  }
}

export default new DatabaseService();
