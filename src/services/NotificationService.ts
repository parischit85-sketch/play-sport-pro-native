import PushNotification from 'react-native-push-notification';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface MatchData {
  id: string;
  data: string;
  orario: string;
  campo: string;
  giocatori: string[];
}

class NotificationService {
  private isConfigured = false;

  configure = () => {
    if (this.isConfigured) return;

    PushNotification.configure({
      // Configurazione per Android
      onRegister: (token) => {
        console.log('TOKEN:', token);
      },

      onNotification: (notification) => {
        console.log('NOTIFICATION:', notification);
      },

      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },

      popInitialNotification: true,
      requestPermissions: true,
    });

    // Crea canale notifiche per Android
    PushNotification.createChannel(
      {
        channelId: "padel-matches",
        channelName: "Partite Padel",
        channelDescription: "Notifiche per le partite di padel",
        playSound: true,
        soundName: "default",
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`Canale notifiche creato: ${created}`)
    );

    this.isConfigured = true;
  };

  // Richiedi permessi notifiche
  async requestPermissions(): Promise<boolean> {
    try {
      this.configure();
      const permissions = await PushNotification.requestPermissions();
      const granted = Boolean(permissions.alert || permissions.badge || permissions.sound);
      await AsyncStorage.setItem('notificationsEnabled', JSON.stringify(granted));
      return granted;
    } catch (error) {
      console.error('Errore richiesta permessi:', error);
      return false;
    }
  }

  // Controlla permessi esistenti
  async checkPermissions(): Promise<boolean> {
    try {
      const stored = await AsyncStorage.getItem('notificationsEnabled');
      return stored ? JSON.parse(stored) : false;
    } catch (error) {
      console.error('Errore controllo permessi:', error);
      return false;
    }
  }

  // Invia notifica immediata quando si viene aggiunti a una partita
  async sendMatchJoinedNotification(matchData: MatchData) {
    this.configure();
    
    PushNotification.localNotification({
      channelId: "padel-matches",
      title: "🎾 Aggiunto a una partita!",
      message: `Partita del ${matchData.data} alle ${matchData.orario} - Campo ${matchData.campo}`,
      playSound: true,
      soundName: "default",
      actions: ["Visualizza", "OK"],
      userInfo: {
        type: "match_joined",
        matchId: matchData.id
      }
    });
  }

  // Programma promemoria 2 ore prima
  async scheduleMatchReminder(matchData: MatchData) {
    this.configure();
    
    const matchDateTime = new Date(`${matchData.data} ${matchData.orario}`);
    const reminderTime = new Date(matchDateTime.getTime() - (2 * 60 * 60 * 1000)); // 2 ore prima

    if (reminderTime > new Date()) {
      PushNotification.localNotificationSchedule({
        channelId: "padel-matches",
        title: "⏰ Partita tra 2 ore!",
        message: `Ricordati della partita alle ${matchData.orario} - Campo ${matchData.campo}`,
        date: reminderTime,
        playSound: true,
        soundName: "default",
        userInfo: {
          type: "match_reminder",
          matchId: matchData.id
        }
      });
    }
  }

  // Cancella tutte le notifiche di una partita
  async cancelMatchNotifications(matchId: string) {
    PushNotification.cancelAllLocalNotifications();
    // In produzione, dovresti filtrare per matchId specifico
  }

  // Test notifica immediata
  async sendTestNotification() {
    this.configure();
    
    PushNotification.localNotification({
      channelId: "padel-matches",
      title: "🧪 Test Notifica",
      message: "Le notifiche funzionano correttamente!",
      playSound: true,
    });
  }
  
  // Send local notification
  async sendLocalNotification(options: { title: string; body: string }) {
    this.configure();
    
    PushNotification.localNotification({
      channelId: "padel-matches",
      title: options.title,
      message: options.body,
      playSound: true,
    });
  }

  // Inizializza il servizio
  async initialize() {
    this.configure();
    return await this.checkPermissions();
  }
}

export default new NotificationService();
