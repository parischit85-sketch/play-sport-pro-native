# 🎾 Play-Sport.pro - App Nativa per Padel

**La tua app completa per gestire partite di padel, prenotazioni campi e classifiche RPA**

![Play-Sport.pro Logo](./docs/logo-horizontal.png)

## 📱 Caratteristiche Principali

### 🏠 **Dashboard Intelligente**
- Statistiche personali in tempo reale
- Azioni rapide per partite e prenotazioni
- Notifiche smart per promemoria

### 🎯 **Gestione Partite**
- Crea e partecipa a partite di padel
- Sistema di join automatico con 4 giocatori
- Filtri avanzati (le mie partite, aperte, completate)
- Notifiche push per nuove partite

### 📅 **Prenotazione Campi**
- Prenotazione campi indoor/outdoor
- Calendario nativo integrato
- Gestione prezzi dinamici per durata
- Storico prenotazioni personali

### 🏆 **Sistema RPA & Classifiche**
- Calcolo automatico RPA (Ranking Padel Amatoriale)
- Classifiche live con posizioni
- Statistiche dettagliate (vittorie, sconfitte, streak)
- Filtri per categoria giocatori

### 👤 **Profilo Utente**
- Gestione dati personali
- Impostazioni notifiche personalizzabili
- Statistiche personali avanzate
- Sistema logout sicuro

## 🚀 **Tecnologie Native**

- **React Native 0.81** - Framework nativo cross-platform
- **TypeScript** - Type safety e miglior sviluppo
- **SQLite** - Database locale per performance offline
- **React Navigation** - Navigazione nativa fluida
- **Push Notifications** - Notifiche native Android/iOS
- **AsyncStorage** - Storage persistente sicuro
- **Material Community Icons** - Icone consistent

## 📦 **Architettura App**

```
src/
├── components/          # Componenti UI riutilizzabili
│   ├── Logo.tsx        # Logo brand Play-Sport.pro
│   └── SplashScreen.tsx # Schermata caricamento
├── navigation/          # Sistema navigazione
│   └── AppNavigator.tsx # Tab e Stack navigation
├── screens/            # Schermate principali
│   ├── HomeScreen.tsx         # Dashboard
│   ├── MatchesScreen.tsx      # Gestione partite
│   ├── BookingsScreen.tsx     # Prenotazioni
│   ├── RankingScreen.tsx      # Classifiche
│   ├── ProfileScreen.tsx      # Profilo utente
│   └── CreateMatchScreen.tsx  # Crea partita
├── services/           # Servizi core
│   ├── DatabaseService.ts     # SQLite manager
│   └── NotificationService.ts # Push notifications
├── theme/              # Sistema temi
│   └── theme.ts        # Temi scuro/chiaro
└── config/             # Configurazioni
    └── branding.js     # Brand Play-Sport.pro
```

## 🛠️ **Setup Sviluppo**

### Prerequisiti
- Node.js >= 16
- React Native CLI
- Android Studio / Xcode
- JDK 17-20

### Installazione
```bash
# Clone repository
git clone [repository-url]
cd PlaySportPro

# Install dependencies
npm install

# iOS setup (solo macOS)
cd ios && pod install && cd ..

# Run on Android
npx react-native run-android

# Run on iOS
npx react-native run-ios
```

### Verifica Ambiente
```bash
npx react-native doctor
```

## 📱 **Build Produzione**

### Android APK
```bash
cd android
./gradlew assembleRelease
```

### iOS App Store
```bash
npx react-native run-ios --configuration Release
```

## 🎨 **Design System**

### Colori Brand
- **Primary**: `#22c55e` (Verde Play-Sport)  
- **Secondary**: `#0ea5e9` (Blu Play-Sport)
- **Accent**: Adattivo chiaro/scuro

### Typography
- **Titoli**: System Bold
- **Testo**: System Regular  
- **Caption**: System Medium

## 🔔 **Sistema Notifiche**

### Tipi Notifiche
- **Match Join**: Quando qualcuno si unisce alla tua partita
- **Match Reminder**: 2 ore prima della partita
- **Booking Confirmed**: Conferma prenotazione campo
- **Ranking Update**: Aggiornamenti posizione classifica

### Configurazione
```typescript
// Richiesta permessi
await NotificationService.requestPermissions();

// Invio notifica
await NotificationService.sendMatchJoinedNotification(matchData);

// Scheduling promemoria
await NotificationService.scheduleMatchReminder(matchData);
```

## 💾 **Database Schema**

### Tabelle Principali
```sql
-- Utenti
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT,
  telefono TEXT,
  livello TEXT DEFAULT 'Principiante',
  partite_giocate INTEGER DEFAULT 0,
  vittorie INTEGER DEFAULT 0,
  punti_rpa INTEGER DEFAULT 1000
);

-- Partite  
CREATE TABLE matches (
  id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  orario TEXT NOT NULL,
  campo TEXT NOT NULL,
  tipo TEXT NOT NULL,
  durata INTEGER DEFAULT 90,
  prezzo REAL NOT NULL,
  giocatore1 TEXT,
  giocatore2 TEXT,
  giocatore3 TEXT,
  giocatore4 TEXT,
  stato TEXT DEFAULT 'aperta'
);

-- Prenotazioni
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  orario TEXT NOT NULL,
  campo TEXT NOT NULL,
  utente TEXT NOT NULL,
  stato TEXT DEFAULT 'attiva'
);
```

## 🧪 **Testing**

### Unit Tests
```bash
npm test
```

### E2E Testing
```bash
# Android
npm run test:e2e:android

# iOS  
npm run test:e2e:ios
```

## 📈 **Performance**

### Metriche Target
- **Time to Interactive**: < 2s
- **Bundle Size**: < 50MB
- **Memory Usage**: < 100MB
- **Battery Impact**: Minimal

### Ottimizzazioni
- SQLite per storage veloce
- Lazy loading componenti
- Immagini ottimizzate
- Offline-first architecture

## 🔐 **Sicurezza**

### Implementate
- ✅ Input validation
- ✅ SQL injection protection  
- ✅ Secure storage (AsyncStorage)
- ✅ Push notification security

### Da Implementare
- 🔄 Authentication JWT
- 🔄 API rate limiting
- 🔄 Data encryption
- 🔄 Biometric auth

## 📝 **Changelog**

### v1.0.0 (Current)
- 🎉 Prima release completa
- ✨ Sistema partite completo
- ✨ Prenotazioni campi
- ✨ Classifiche RPA
- ✨ Notifiche push
- ✨ Offline mode
- ✨ Temi scuro/chiaro

### Prossime Features (v1.1.0)
- 🔄 Chat di squadra
- 🔄 Tornei automatici  
- 🔄 Integrazione meteo
- 🔄 Social sharing
- 🔄 Statistiche avanzate
- 🔄 Backup cloud

## 🤝 **Contributi**

### Come Contribuire
1. Fork del repository
2. Crea feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push branch (`git push origin feature/amazing-feature`)
5. Apri Pull Request

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Conventional commits
- Component-first architecture

## 📄 **Licenza**

Copyright © 2025 Play-Sport.pro Team
All rights reserved.

## 📞 **Supporto**

- 📧 **Email**: support@play-sport.pro
- 🌐 **Website**: www.play-sport.pro  
- 📞 **Telefono**: +39 123 456 7890
- 💬 **Chat**: App integrata

---

**Play-Sport.pro** - *La tua app definitiva per il padel* 🎾
