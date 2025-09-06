// =============================================
// FILE: src/services/notifications.ts
// Servizio notifiche nativo per React Native
// =============================================

import PushNotification, { Importance } from 'react-native-push-notification';
import { Platform } from 'react-native';

class NativeNotificationService {
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // Configure push notifications
    PushNotification.configure({
      onRegister: (token) => {
        console.log('TOKEN:', token);
      },
      
      onNotification: (notification) => {
        console.log('NOTIFICATION:', notification);
        
        // Required on iOS only
        // notification.finish(PushNotificationIOS.FetchResult.NoData);
      },
      
      onAction: (notification) => {
        console.log('ACTION:', notification.action);
        console.log('NOTIFICATION:', notification);
      },
      
      onRegistrationError: (err) => {
        console.error(err.message, err);
      },
      
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      
      popInitialNotification: true,
      requestPermissions: true,
    });

    // Create default channel for Android
    if (Platform.OS === 'android') {
      PushNotification.createChannel(
        {
          channelId: 'marsica-padel-default',
          channelName: 'Marsica Padel League',
          channelDescription: 'Notifiche per partite e prenotazioni',
          playSound: true,
          soundName: 'default',
          importance: Importance.HIGH,
          vibrate: true,
        },
        (created) => console.log(`createChannel returned '${created}'`)
      );

      // Channel specifico per partite
      PushNotification.createChannel(
        {
          channelId: 'marsica-padel-matches',
          channelName: 'Partite',
          channelDescription: 'Notifiche per nuove partite e promemoria',
          playSound: true,
          soundName: 'default',
          importance: Importance.HIGH,
          vibrate: true,
        },
        (created) => console.log(`matches channel returned '${created}'`)
      );

      // Channel per prenotazioni
      PushNotification.createChannel(
        {
          channelId: 'marsica-padel-bookings',
          channelName: 'Prenotazioni',
          channelDescription: 'Notifiche per prenotazioni campi',
          playSound: true,
          soundName: 'default',
          importance: Importance.HIGH,
          vibrate: true,
        },
        (created) => console.log(`bookings channel returned '${created}'`)
      );
    }

    this.isInitialized = true;
    console.log('Native notification service initialized');
  }

  // Invia notifica immediata per nuova partita
  sendMatchNotification(matchData: any): void {
    const title = '🎾 Nuova Partita Creata!';
    const message = `Partita del ${matchData.date} alle ${matchData.time} - Campo ${matchData.field}`;

    PushNotification.localNotification({
      channelId: 'marsica-padel-matches',
      title,
      message,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      vibration: 300,
      actions: ['Visualizza', 'Partecipa'],
      invokeApp: true,
      userInfo: {
        type: 'match_created',
        matchId: matchData.id,
        action: 'view_match'
      }
    });
  }

  // Programma promemoria partita (2 ore prima)
  scheduleMatchReminder(matchData: any, minutesBefore: number = 120): void {
    const matchDateTime = new Date(`${matchData.date} ${matchData.time}`);
    const notificationTime = new Date(matchDateTime.getTime() - (minutesBefore * 60 * 1000));

    // Non programmare nel passato
    if (notificationTime <= new Date()) {
      console.log('Cannot schedule match reminder in the past');
      return;
    }

    const title = '⏰ Partita tra 2 ore!';
    const message = `La tua partita inizia alle ${matchData.time} al ${matchData.field}. Preparati! 🏓`;

    PushNotification.localNotificationSchedule({
      channelId: 'marsica-padel-matches',
      title,
      message,
      date: notificationTime,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      actions: ['Visualizza'],
      userInfo: {
        type: 'match_reminder',
        matchId: matchData.id,
        reminderFor: matchDateTime.toISOString()
      }
    });

    console.log(`Match reminder scheduled for ${notificationTime.toLocaleString()}`);
  }

  // Notifica conferma prenotazione
  sendBookingConfirmation(bookingData: any): void {
    const title = '✅ Prenotazione Confermata';
    const message = `Campo ${bookingData.field} prenotato per ${bookingData.date} alle ${bookingData.time}`;

    PushNotification.localNotification({
      channelId: 'marsica-padel-bookings',
      title,
      message,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      actions: ['Visualizza'],
      userInfo: {
        type: 'booking_confirmed',
        bookingId: bookingData.id
      }
    });
  }

  // Programma promemoria prenotazione (30 min prima)
  scheduleBookingReminder(bookingData: any, minutesBefore: number = 30): void {
    const bookingDateTime = new Date(`${bookingData.date} ${bookingData.time}`);
    const notificationTime = new Date(bookingDateTime.getTime() - (minutesBefore * 60 * 1000));

    if (notificationTime <= new Date()) {
      console.log('Cannot schedule booking reminder in the past');
      return;
    }

    const title = '🏓 Promemoria Prenotazione';
    const message = `La tua prenotazione per il ${bookingData.field} è tra ${minutesBefore} minuti!`;

    PushNotification.localNotificationSchedule({
      channelId: 'marsica-padel-bookings',
      title,
      message,
      date: notificationTime,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      userInfo: {
        type: 'booking_reminder',
        bookingId: bookingData.id
      }
    });
  }

  // Test methods
  sendTestNotification(): void {
    PushNotification.localNotification({
      channelId: 'marsica-padel-default',
      title: '🧪 Test Notifica',
      message: `Notifica di test inviata alle ${new Date().toLocaleTimeString('it-IT')} ✅`,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      userInfo: {
        type: 'test_notification'
      }
    });
  }

  scheduleTestNotification(): void {
    const scheduleTime = new Date(Date.now() + 10000); // 10 secondi da ora
    
    PushNotification.localNotificationSchedule({
      channelId: 'marsica-padel-default',
      title: '⏰ Test Programmazione',
      message: `Notifica programmata ricevuta! 🎯 Era per le ${scheduleTime.toLocaleTimeString('it-IT')}`,
      date: scheduleTime,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      userInfo: {
        type: 'scheduled_test'
      }
    });

    console.log(`Scheduled test notification for ${scheduleTime}`);
  }

  // Utility methods
  cancelAllNotifications(): void {
    PushNotification.cancelAllLocalNotifications();
  }

  cancelNotification(notificationId: string): void {
    PushNotification.cancelLocalNotifications({ id: notificationId });
  }

  getDeliveredNotifications(callback: (notifications: any[]) => void): void {
    PushNotification.getDeliveredNotifications(callback);
  }

  getScheduledNotifications(callback: (notifications: any[]) => void): void {
    PushNotification.getScheduledLocalNotifications(callback);
  }
}

// Export singleton instance
export const notificationService = new NativeNotificationService();
export default notificationService;
