# Detección de Sonrisa

Aplicación web en Angular + Ionic + Capacitor con TensorFlow.js para detección de sonrisas en tiempo real usando reconocimiento facial.

## Características

- ✅ Detección de un solo rostro en tiempo real usando MediaPipe Face Mesh
- ✅ Detección precisa de sonrisas con indicador de confianza
- ✅ Arquitectura limpia y modular
- ✅ Interfaz simple y moderna con diseño en columnas
- ✅ **Vista móvil optimizada** con diseño responsive
- ✅ Compatible con dispositivos móviles mediante Capacitor
- ✅ Código optimizado y enfocado exclusivamente en detección de sonrisas
- ✅ Resolución de video optimizada para móviles (720p)

## Arquitectura del Proyecto

```
src/app/
├── models/                    # Interfaces y tipos TypeScript
│   ├── face-detection.model.ts
│   └── gesture.model.ts
├── services/                  # Servicios de lógica de negocio
│   ├── camera.service.ts      # Manejo de la cámara
│   ├── face-detection.service.ts  # Detección facial con TensorFlow
│   └── gesture-detection.service.ts  # Detección de sonrisas
└── home/                      # Componente principal
    ├── home.page.ts
    ├── home.page.html
    └── home.page.scss
```

## Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm start

# Construir para producción
npm run build
```

## Uso

1. Abre la aplicación en el navegador
2. Presiona el botón "Iniciar Detección" para activar la cámara
3. La aplicación detectará automáticamente rostros en tiempo real
4. Cuando detecte una sonrisa, mostrará un indicador con el nivel de confianza
5. Presiona "Detener Detección" para cerrar la cámara

## Detección de Sonrisa

La aplicación utiliza algoritmos avanzados para detectar sonrisas basándose en:

- **Elevación de las esquinas de la boca**: Las esquinas se elevan cuando hay una sonrisa
- **Ratio ancho/alto de la boca**: La boca se ensancha al sonreír
- **Análisis combinado**: Ambos factores se combinan para calcular un nivel de confianza preciso

La detección solo se activa cuando la confianza supera el 30%, evitando falsos positivos.

## Tecnologías

- **Angular 20**: Framework frontend
- **Ionic 8**: UI framework para aplicaciones móviles
- **Capacitor 8**: Runtime para aplicaciones nativas
- **TensorFlow.js**: Machine learning en el navegador
- **MediaPipe Face Mesh**: Modelo de detección facial

## Configuración para Dispositivos Móviles

### Primera vez - Configurar plataformas

```bash
# Añadir plataforma iOS
npx cap add ios

# Añadir plataforma Android
npx cap add android
```

### Desarrollo y construcción

```bash
# Construir y sincronizar para móviles
npm run build:mobile

# Abrir proyecto iOS en Xcode
npm run ios

# Abrir proyecto Android en Android Studio
npm run android
```

### Notas para desarrollo móvil

- **iOS**: Requiere Xcode instalado en macOS
- **Android**: Requiere Android Studio instalado
- La aplicación está optimizada para resoluciones móviles (720p en móviles, 480p en desktop)
- El diseño se adapta automáticamente a pantallas pequeñas
- Los botones y elementos de UI están optimizados para interacción táctil

## Notas Importantes

- El reconocimiento facial funciona mejor con buena iluminación
- Se requiere permiso de acceso a la cámara
- La primera carga del modelo puede tardar unos segundos
- Para mejor rendimiento, se recomienda usar dispositivos modernos
- La detección de sonrisa utiliza umbrales ajustados para evitar falsos positivos
- La interfaz está optimizada para mostrar toda la información sin necesidad de scroll
- **Optimización móvil**: 
  - Diseño responsive que se adapta a diferentes tamaños de pantalla
  - Resolución de video optimizada (720p en móviles para mejor calidad)
  - Botones y elementos UI optimizados para interacción táctil
  - Scroll suave en dispositivos móviles

## Licencia

Este proyecto es de código abierto y está disponible para uso libre.
