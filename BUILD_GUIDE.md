# 🚀 Play-Sport.pro - Guida Build & Deploy

## 📋 Checklist Pre-Build

### ✅ **Verifica Codice**
- [ ] Tutti i file TypeScript compilano senza errori
- [ ] Logo component funziona correttamente
- [ ] SplashScreen animazioni smooth
- [ ] Navigazione funziona su tutte le schermate
- [ ] Database SQLite inizializza correttamente

### ✅ **Branding Completo**
- [ ] App name: **Play-Sport.pro**
- [ ] Package name: `com.playsportpro.app`  
- [ ] Logo component con gradient effects
- [ ] Colori brand (#22c55e, #0ea5e9)
- [ ] SplashScreen con animazioni

## 🔧 **Setup Environment**

### Android Development
```bash
# Verifica Java JDK
java -version
# Richiede JDK 17-20

# Verifica Android SDK
echo $ANDROID_HOME
# Deve puntare all'SDK di Android Studio

# Verifica adb
adb version
```

### React Native Check
```bash
# Naviga nella directory app
cd "c:\Users\paris\Downloads\paris-league-backup-gestione-campi-2025-09-03-1611\MarsicaPadelLeagueNative"

# Controlla ambiente
npx react-native doctor

# Installa dipendenze (se necessario)
npm install
```

## 📱 **Build Android APK**

### Debug Build (Testing)
```bash
# Avvia Metro bundler
npm start

# In un nuovo terminale - Build debug
npx react-native run-android
```

### Release Build (Production)
```bash
# Genera Release APK
cd android
./gradlew assembleRelease

# APK sarà in: android/app/build/outputs/apk/release/app-release.apk
```

### APK Ottimizzato (AAB - Play Store)
```bash
# Bundle per Play Store
cd android
./gradlew bundleRelease

# AAB sarà in: android/app/build/outputs/bundle/release/app-release.aab
```

## 🔐 **Signing dell'APK**

### Genera Keystore
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore play-sport-pro.keystore -alias play-sport-pro -keyalg RSA -keysize 2048 -validity 10000
```

### Configura Signing in android/gradle.properties
```properties
MYAPP_UPLOAD_STORE_FILE=play-sport-pro.keystore
MYAPP_UPLOAD_KEY_ALIAS=play-sport-pro  
MYAPP_UPLOAD_STORE_PASSWORD=your_keystore_password
MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
```

## 📦 **Assets & Icone**

### Icone Android (res/mipmap)
Serve logo in queste dimensioni:
- **mdpi**: 48x48px  
- **hdpi**: 72x72px
- **xhdpi**: 96x96px  
- **xxhdpi**: 144x144px
- **xxxhdpi**: 192x192px

### Feature Graphic (Play Store)
- **Dimensioni**: 1024x500px
- **Formato**: PNG senza trasparenza
- **Contenuto**: Logo + "Play-Sport.pro" text

## 🏪 **Google Play Store Setup**

### App Information
- **Nome App**: Play-Sport.pro
- **Descrizione Breve**: La tua app definitiva per il padel
- **Categoria**: Sport
- **Rating**: Everyone (E)

### Screenshots Richieste
- **Telefono**: Almeno 2 screenshot (320-3840px)
- **Tablet 7"**: Opzionale ma consigliato
- **Tablet 10"**: Opzionale ma consigliato

### Privacy Policy
Obbligatoria - Crea su: https://app-privacy-policy-generator.nisrulz.com/

### Release Notes v1.0.0
```
🎾 Prima versione di Play-Sport.pro!

✨ Nuove Funzionalità:
• Crea e partecipa a partite di padel
• Prenota campi indoor/outdoor  
• Classifica RPA in tempo reale
• Notifiche push intelligenti
• Statistiche personali dettagliate
• Modalità offline completa
• Tema scuro/chiaro

🚀 App nativa per performance ottimali
📱 Design moderno e intuitivo
🏆 Sistema ranking professionale RPA
```

## 🧪 **Testing Prima della Release**

### Test Funzionalità Core
```bash
# Test su device fisico
adb devices
npx react-native run-android --device

# Test performance
npx react-native run-android --variant=release
```

### Checklist Test Manuale
- [ ] **Splash Screen** animazione smooth
- [ ] **Home Dashboard** carica statistiche
- [ ] **Crea Partita** form validation
- [ ] **Join Partita** funziona correttamente  
- [ ] **Prenotazioni** calendario nativo
- [ ] **Classifica RPA** calcoli corretti
- [ ] **Profilo** salvataggio dati
- [ ] **Notifiche** permessi richiesti
- [ ] **Navigazione** fluida tra tab
- [ ] **Temi** switch chiaro/scuro

## 🚀 **Deployment Steps**

### 1. Final Code Review
```bash
# Controlla errori TypeScript
npx tsc --noEmit

# Build test
npx react-native run-android --variant=release
```

### 2. Build Production APK
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

### 3. Test APK su Device
```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

### 4. Upload su Play Store
1. Vai su Google Play Console
2. Crea nuova applicazione "Play-Sport.pro"
3. Upload AAB file
4. Compila store listing
5. Invia per review

## ⚡ **Performance Tips**

### Bundle Size Optimization
```bash
# Analizza bundle size  
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android-bundle.js --analyze
```

### Memory Optimization
- Usa React.memo() per componenti pesanti
- Lazy load screens non critiche  
- Ottimizza immagini (WebP format)
- Usa FlatList invece di ScrollView per liste lunghe

## 🔄 **Update Future**

### OTA Updates (opzionale)
Setup CodePush per aggiornamenti istantanei:
```bash
npm install --save react-native-code-push
# Configura Microsoft AppCenter
```

### Version Management
```json
// android/app/build.gradle
android {
    defaultConfig {
        versionCode 1      // Incrementa per ogni release
        versionName "1.0.0" // Semantic versioning
    }
}
```

---

## 🎯 **Prossimi Passi**

1. **Compila e testa APK** con i comandi sopra
2. **Verifica tutte le funzionalità** sulla checklist  
3. **Genera assets grafici** per Play Store
4. **Crea account Google Play Console** (€25 una tantum)
5. **Upload e pubblica** l'app

**La tua app Play-Sport.pro è pronta per il mondo! 🚀**
