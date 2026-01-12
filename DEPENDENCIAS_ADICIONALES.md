# Dependencias Adicionales Instaladas

Este documento lista todas las dependencias y archivos que se instalaron **fuera del proyecto estándar de Angular + Ionic**.

## 📦 Dependencias de Producción Adicionales

### TensorFlow.js y Modelos de Detección Facial

Estas son las dependencias principales añadidas para la funcionalidad de reconocimiento facial y detección de sonrisas:

```json
"@tensorflow/tfjs": "^4.22.0"
```
- **Propósito**: Librería principal de TensorFlow.js para ejecutar modelos de machine learning en el navegador
- **Uso**: Base para ejecutar modelos de detección facial
- **Documentación**: https://www.tensorflow.org/js

```json
"@tensorflow-models/face-landmarks-detection": "^1.0.6"
```
- **Propósito**: Modelo de detección de landmarks faciales (468 puntos en el rostro)
- **Uso**: Detecta puntos clave del rostro usando MediaPipe Face Mesh
- **Archivo usado**: `src/app/services/face-detection.service.ts`
- **Documentación**: https://github.com/tensorflow/tfjs-models/tree/master/face-landmarks-detection

```json
"@tensorflow-models/face-detection": "^1.0.3"
```
- **Propósito**: Modelo de detección de rostros (bounding boxes)
- **Uso**: Dependencia transitiva de `face-landmarks-detection` (no se usa directamente)
- **Nota**: Se instala automáticamente como dependencia de `face-landmarks-detection`, no es necesario instalarla por separado
- **Documentación**: https://github.com/tensorflow/tfjs-models/tree/master/face-detection

~~`@tensorflow-models/blazeface`~~ **ELIMINADO**
- **Estado**: Eliminado del proyecto (no se usaba)
- **Razón**: No se utilizaba en el código y reducía el tamaño del bundle innecesariamente

### Capacitor Android

```json
"@capacitor/android": "^8.0.0"
```
- **Propósito**: Plataforma Android para Capacitor
- **Uso**: Permite generar aplicaciones Android nativas
- **Instalación**: `npm install @capacitor/android`
- **Comando**: `npx cap add android`

## 🔧 Scripts Adicionales en package.json

Estos scripts fueron añadidos para facilitar el desarrollo móvil:

```json
"build:mobile": "ng build && npx cap sync"
```
- Construye el proyecto web y sincroniza con las plataformas móviles

```json
"ios": "ng build && npx cap sync && npx cap open ios"
```
- Construye, sincroniza y abre el proyecto iOS en Xcode

```json
"android": "ng build && npx cap sync && npx cap open android"
```
- Construye, sincroniza y abre el proyecto Android en Android Studio

## 📁 Archivos y Configuraciones Adicionales

### Archivos de Configuración

1. **`capacitor.config.ts`** (modificado)
   - Configuración específica para la app móvil
   - App ID: `com.facialrecognition.smile`
   - App Name: "Detección de Sonrisa"
   - Configuración de StatusBar y SplashScreen

2. **`android/app/src/main/AndroidManifest.xml`** (modificado)
   - Permisos añadidos:
     - `android.permission.CAMERA` - Para acceso a la cámara
     - `android.hardware.camera` - Requisito de hardware de cámara
     - `android.hardware.camera.front` - Cámara frontal (opcional)

### Archivos de Servicios Creados

1. **`src/app/services/face-detection.service.ts`**
   - Servicio para detección facial usando TensorFlow.js
   - Usa `@tensorflow-models/face-landmarks-detection`
   - Carga el modelo MediaPipe Face Mesh

2. **`src/app/services/gesture-detection.service.ts`**
   - Servicio para detección de sonrisas
   - Analiza los landmarks faciales para detectar sonrisas
   - Algoritmo personalizado basado en geometría facial

3. **`src/app/services/camera.service.ts`**
   - Servicio para manejo de la cámara
   - Optimizado para móviles (720p) y desktop (480p)
   - Captura frames para procesamiento

### Archivos de Modelos

1. **`src/app/models/face-detection.model.ts`**
   - Interfaces TypeScript para detección facial
   - `FaceDetection`, `DetectionResult`

2. **`src/app/models/gesture.model.ts`**
   - Interfaces TypeScript para gestos
   - `Gesture`, `GestureType`, `GestureDetectionResult`

## 📊 Resumen de Dependencias

### Dependencias Estándar (incluidas en Angular/Ionic)
- `@angular/*` - Framework Angular
- `@ionic/angular` - Framework Ionic
- `@capacitor/core`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/keyboard`, `@capacitor/status-bar` - Plugins básicos de Capacitor
- `ionicons` - Iconos de Ionic
- `rxjs` - Programación reactiva
- `tslib`, `zone.js` - Utilidades TypeScript/JavaScript

### Dependencias Adicionales (instaladas para este proyecto)
- ✅ `@tensorflow/tfjs` - Core de TensorFlow.js
- ✅ `@tensorflow-models/face-landmarks-detection` - **USADO** - Detección de landmarks faciales
- 📦 `@tensorflow-models/face-detection` - Dependencia transitiva (instalada automáticamente por face-landmarks-detection)
- ✅ `@capacitor/android` - Plataforma Android

**Nota**: `@tensorflow-models/blazeface` fue eliminado del proyecto por no estar en uso.

## 🎯 Comandos de Instalación

Si necesitas instalar estas dependencias en un proyecto nuevo:

```bash
# TensorFlow.js y modelos (solo las necesarias)
npm install @tensorflow/tfjs @tensorflow-models/face-landmarks-detection

# Nota: @tensorflow-models/face-detection se instala automáticamente como dependencia transitiva

# Capacitor Android (solo si vas a generar APK)
npm install @capacitor/android
npx cap add android
```

## 📝 Notas Importantes

1. **MediaPipe Face Mesh**: El modelo se carga desde CDN (`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh`), no requiere instalación adicional.

2. **Tamaño del Bundle**: Las dependencias de TensorFlow.js aumentan significativamente el tamaño del bundle. El modelo principal (`home-home-module`) es de ~1.25 MB.

3. **Dependencias Eliminadas**: 
   - `@tensorflow-models/blazeface` fue eliminado del proyecto por no estar en uso.
   - `@tensorflow-models/face-detection` es una dependencia transitiva de `face-landmarks-detection`, se instala automáticamente pero no se usa directamente en el código.

4. **Permisos**: La aplicación requiere permisos de cámara tanto en web como en móviles (configurado en `AndroidManifest.xml` para Android).

## 🔍 Verificación de Uso

Para verificar qué dependencias se están usando realmente:

```bash
# Ver dependencias no usadas (requiere depcheck)
npx depcheck

# Ver tamaño de dependencias
npm run build -- --stats-json
```

## 📚 Recursos Adicionales

- [TensorFlow.js Documentation](https://www.tensorflow.org/js)
- [TensorFlow.js Models](https://github.com/tensorflow/tfjs-models)
- [MediaPipe Face Mesh](https://google.github.io/mediapipe/solutions/face_mesh.html)
- [Capacitor Android](https://capacitorjs.com/docs/android)
