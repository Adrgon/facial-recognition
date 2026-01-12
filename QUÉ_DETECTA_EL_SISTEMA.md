# ¿Qué Detecta el Sistema?

## 📋 Resumen General

El sistema detecta **únicamente sonrisas** en tiempo real usando reconocimiento facial avanzado. La aplicación está optimizada y enfocada exclusivamente en esta funcionalidad.

## 🔍 Detección en Dos Niveles

### 1. Detección de Rostros (Nivel Base)

**Tecnología**: MediaPipe Face Mesh (TensorFlow.js)

**Qué detecta**:
- ✅ **Presencia de UN SOLO rostro** en el video de la cámara
- ✅ **Ubicación del rostro** (bounding box - rectángulo que encierra el rostro)
- ✅ **468 puntos de landmarks faciales** (puntos clave del rostro)
  - Ojos, cejas, nariz, boca, contorno facial
  - Coordenadas X, Y, Z de cada punto
- ⚠️ Si hay múltiples rostros, solo procesa el primero detectado

**Modelo usado**: `MediaPipeFaceMesh` con `refineLandmarks: true`
- Máximo de rostros detectados: **1 rostro únicamente**
- Runtime: MediaPipe (ejecuta en el navegador)
- Carga desde CDN: `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh`

**Salida**:
```typescript
{
  boundingBox: {
    xMin, yMin, xMax, yMax, width, height
  },
  landmarks: [
    { x, y, z }, // 468 puntos
    ...
  ]
}
```

### 2. Detección de Sonrisas (Nivel Superior)

**Tecnología**: Algoritmo personalizado basado en geometría facial

**Qué detecta**:
- ✅ **Sonrisa** con nivel de confianza (0% a 100%)
- ✅ **Estado neutral** cuando no hay sonrisa detectada

**Cómo funciona**:

El algoritmo analiza **4 puntos clave de la boca**:
- Esquina izquierda de la boca (landmark 61)
- Esquina derecha de la boca (landmark 291)
- Labio superior centro (landmark 13)
- Labio inferior centro (landmark 14)

**Factores de detección**:

1. **Elevación de las esquinas de la boca** (70% del peso)
   - En una sonrisa, las esquinas se elevan
   - Umbral mínimo: `0.015` (normalizado)
   - Factor más importante para detectar sonrisa

2. **Ratio ancho/alto de la boca** (30% del peso)
   - En una sonrisa, la boca se ensancha
   - Ratio mínimo: `3.0` (ancho es 3x la altura)
   - Ratio máximo: `6.0`

**Umbrales de confianza**:
- **Mínimo para detectar sonrisa**: 30% de confianza
- Si la confianza es menor, retorna estado "Neutral"
- La confianza se calcula combinando ambos factores

**Salida**:
```typescript
{
  type: 'smile' | 'neutral',
  confidence: 0.0 - 1.0,  // 0% a 100%
  timestamp: number
}
```

## 🎯 Flujo de Detección

```
1. Cámara captura frame de video
   ↓
2. MediaPipe Face Mesh detecta rostros
   ↓
3. Extrae 468 landmarks faciales
   ↓
4. Algoritmo analiza 4 puntos de la boca
   ↓
5. Calcula elevación de esquinas + ratio ancho/alto
   ↓
6. Calcula confianza de sonrisa (0-100%)
   ↓
7. Si confianza > 30% → Sonrisa detectada
   Si confianza < 30% → Estado Neutral
```

## 📊 Parámetros de Detección

### Umbrales Configurados

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| `minCornerElevation` | 0.015 | Elevación mínima de esquinas de boca |
| `minWidthHeightRatio` | 3.0 | Ratio ancho/alto mínimo para sonrisa |
| `maxWidthHeightRatio` | 6.0 | Ratio ancho/alto máximo |
| `minConfidence` | 0.3 (30%) | Confianza mínima para considerar sonrisa |
| `elevationWeight` | 70% | Peso de la elevación en el cálculo |
| `ratioWeight` | 30% | Peso del ratio en el cálculo |

### Validaciones

- ✅ Requiere al menos 468 landmarks (rostro completo detectado)
- ✅ Ambos factores (elevación y ratio) deben estar presentes
- ✅ Si alguno de los factores es muy bajo (< 30%), reduce la confianza a la mitad

## 🚫 Lo que NO Detecta

El sistema **NO detecta**:
- ❌ Cejas fruncidas
- ❌ Ojos cerrados
- ❌ Boca abierta
- ❌ Inclinación de cabeza
- ❌ Otros gestos faciales

**Razón**: El código fue simplificado para enfocarse exclusivamente en detección de sonrisas.

## 📱 Visualización

### En la Interfaz

1. **Rectángulo verde** alrededor del rostro detectado
2. **Texto "😊 Sonrisa X%"** cuando se detecta una sonrisa (solo si confianza > 30%)
3. **Tarjeta de información** con:
   - Estado del sistema (Modelo, Cámara)
   - Sonrisa detectada con barra de progreso y porcentaje

### En el Canvas

- Rectángulo del bounding box del rostro
- Texto con el gesto detectado (solo si es sonrisa)

## 🔧 Configuración Técnica

### Modelo de Detección Facial
- **Modelo**: MediaPipe Face Mesh
- **Landmarks**: 468 puntos (con `refineLandmarks: true`)
- **Máximo de rostros**: 5
- **Modo**: Tiempo real (no estático)

### Procesamiento
- **Frecuencia**: Cada frame del video (usando `requestAnimationFrame`)
- **Resolución de video**:
  - Móviles: 1280x720 (720p)
  - Desktop: 640x480 (480p)

## 📈 Precisión

El sistema está optimizado para:
- ✅ **Evitar falsos positivos**: Umbrales estrictos (30% mínimo)
- ✅ **Detectar sonrisas reales**: Requiere ambos factores (elevación + ratio)
- ✅ **Mejor rendimiento**: Solo procesa el primer rostro detectado

## 🎓 Referencias Técnicas

- **MediaPipe Face Mesh**: https://google.github.io/mediapipe/solutions/face_mesh.html
- **TensorFlow.js Models**: https://github.com/tensorflow/tfjs-models
- **Landmarks de la boca**:
  - Esquina izquierda: 61
  - Esquina derecha: 291
  - Labio superior: 13
  - Labio inferior: 14
