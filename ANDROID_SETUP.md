# Guía para Generar APK Android

## ✅ Estado Actual

El proyecto Android ya está configurado y listo para abrir en Android Studio.

## 📋 Requisitos Previos

1. **Android Studio** instalado (versión más reciente recomendada)
2. **JDK 17 o superior** instalado
3. **Android SDK** configurado en Android Studio

## 🚀 Pasos para Abrir el Proyecto en Android Studio

### 1. Abrir el Proyecto

```bash
# Opción 1: Usar el script NPM (recomendado)
npm run android

# Opción 2: Abrir manualmente
npx cap open android
```

Esto abrirá Android Studio automáticamente con el proyecto.

### 2. Si Android Studio no se abre automáticamente

1. Abre **Android Studio**
2. Selecciona **File > Open**
3. Navega a la carpeta: `facial-recognition/android`
4. Selecciona la carpeta `android` y haz clic en **OK**
5. Espera a que Android Studio sincronice el proyecto (Gradle Sync)

## 🔨 Generar el APK

### Opción A: APK de Debug (para pruebas)

1. En Android Studio, ve a **Build > Build Bundle(s) / APK(s) > Build APK(s)**
2. Espera a que termine la compilación
3. Cuando termine, verás una notificación. Haz clic en **locate**
4. El APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

### Opción B: APK de Release (para distribución)

1. **Generar Keystore** (solo primera vez):
   ```bash
   keytool -genkey -v -keystore facial-recognition-release.keystore -alias facial-recognition -keyalg RSA -keysize 2048 -validity 10000
   ```
   Guarda el keystore en un lugar seguro y anota la contraseña.

2. **Configurar signing en build.gradle**:
   Edita `android/app/build.gradle` y añade:
   ```gradle
   android {
       ...
       signingConfigs {
           release {
               storeFile file('path/to/facial-recognition-release.keystore')
               storePassword 'tu-contraseña'
               keyAlias 'facial-recognition'
               keyPassword 'tu-contraseña'
           }
       }
       buildTypes {
           release {
               signingConfig signingConfigs.release
               minifyEnabled false
               proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
           }
       }
   }
   ```

3. **Generar APK de Release**:
   - En Android Studio: **Build > Generate Signed Bundle / APK**
   - Selecciona **APK**
   - Selecciona el keystore y completa los datos
   - El APK estará en: `android/app/build/outputs/apk/release/app-release.apk`

### Opción C: Desde la Terminal (más rápido)

```bash
# APK de Debug
cd android
./gradlew assembleDebug

# El APK estará en: android/app/build/outputs/apk/debug/app-debug.apk

# APK de Release (requiere keystore configurado)
./gradlew assembleRelease

# El APK estará en: android/app/build/outputs/apk/release/app-release.apk
```

## 📱 Instalar el APK en un Dispositivo

### Opción 1: Desde Android Studio
1. Conecta tu dispositivo Android por USB
2. Habilita **Opciones de desarrollador** y **Depuración USB** en tu dispositivo
3. En Android Studio, haz clic en el botón **Run** (▶️) o presiona `Shift + F10`
4. Selecciona tu dispositivo y la app se instalará automáticamente

### Opción 2: Instalar APK manualmente
1. Transfiere el APK a tu dispositivo Android
2. En tu dispositivo, ve a **Configuración > Seguridad**
3. Habilita **Orígenes desconocidos**
4. Abre el archivo APK y sigue las instrucciones para instalarlo

## 🔄 Sincronizar Cambios del Proyecto Web

Cada vez que hagas cambios en el código Angular/Ionic:

```bash
# 1. Construir el proyecto web
npm run build

# 2. Sincronizar con Android
npx cap sync android

# 3. Abrir en Android Studio (opcional)
npm run android
```

## ⚙️ Configuración Actual

- **App ID**: `com.facialrecognition.smile`
- **App Name**: "Detección de Sonrisa"
- **Min SDK**: Configurado automáticamente por Capacitor
- **Target SDK**: Configurado automáticamente por Capacitor
- **Permisos**: Cámara e Internet configurados

## 🐛 Solución de Problemas

### Error: "SDK location not found"
1. Abre Android Studio
2. Ve a **File > Project Structure > SDK Location**
3. Configura la ruta del Android SDK

### Error: "Gradle sync failed"
1. En Android Studio, ve a **File > Invalidate Caches / Restart**
2. Selecciona **Invalidate and Restart**
3. Espera a que se reinicie y sincronice

### La cámara no funciona
- Verifica que los permisos de cámara estén en `AndroidManifest.xml` (ya configurados)
- En el dispositivo, ve a **Configuración > Apps > Detección de Sonrisa > Permisos** y habilita la cámara

### El proyecto no se abre en Android Studio
```bash
# Re-sincronizar todo
npm run build
npx cap sync android
npx cap open android
```

## 📝 Notas Importantes

- El APK de debug es más grande pero más fácil de generar
- El APK de release es más pequeño y optimizado para distribución
- Para publicar en Google Play Store, necesitarás un APK de release firmado
- Cada vez que cambies código web, ejecuta `npm run build` y `npx cap sync android`

## 🎯 Comandos Rápidos

```bash
# Construir y sincronizar
npm run build:mobile

# Abrir en Android Studio
npm run android

# Solo sincronizar
npx cap sync android
```
