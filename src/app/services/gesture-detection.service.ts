import { Injectable } from '@angular/core';
import { Gesture, GestureType, GestureDetectionResult } from '../models/gesture.model';
import { FaceDetection } from '../models/face-detection.model';

@Injectable({
  providedIn: 'root'
})
export class GestureDetectionService {
  
  // Índices de landmarks de MediaPipe Face Mesh
  private readonly LANDMARK_INDICES = {
    // Boca
    MOUTH_LEFT: 61,        // Esquina izquierda de la boca
    MOUTH_RIGHT: 291,      // Esquina derecha de la boca
    MOUTH_TOP: 13,         // Labio superior centro
    MOUTH_BOTTOM: 14,      // Labio inferior centro
    // Ojos
    LEFT_EYE_TOP: 159,
    LEFT_EYE_BOTTOM: 145,
    LEFT_EYE_INNER: 133,
    LEFT_EYE_OUTER: 33,
    RIGHT_EYE_TOP: 386,
    RIGHT_EYE_BOTTOM: 374,
    RIGHT_EYE_INNER: 362,
    RIGHT_EYE_OUTER: 263
  };

  // Estado para detección de parpadeo
  private previousEyesState: 'open' | 'closed' = 'open';
  private blinkCount: number = 0;

  // Estado para detección de sonrisa con persistencia temporal
  private smileStartTime: number | null = null;
  private readonly SMILE_MIN_DURATION = 1500; // 1.5 segundos en milisegundos

  constructor() {}

  /**
   * Detecta gestos (sonrisa y parpadeo) basado en los landmarks faciales
   */
  detectGestures(face: FaceDetection): GestureDetectionResult {
    if (!face.landmarks || face.landmarks.length < 468) {
      return {
        gesture: {
          type: GestureType.NEUTRAL,
          confidence: 0,
          timestamp: Date.now()
        },
        blinkCount: this.blinkCount
      };
    }

    const landmarks = face.landmarks;
    
    // Detectar parpadeo
    const blinkGesture = this.detectBlink(landmarks);
    
    // Detectar sonrisa (sin persistencia temporal aún)
    const smileGesture = this.detectSmileFromLandmarks(landmarks);

    // Priorizar: si hay parpadeo con buena confianza, retornar parpadeo
    // Umbral más bajo para parpadeo para que se detecte mejor
    if (blinkGesture.type === GestureType.EYES_CLOSED && blinkGesture.confidence > 0.6) {
      // Si hay parpadeo, resetear el contador de sonrisa
      this.smileStartTime = null;
      return {
        gesture: blinkGesture,
        faceId: 0,
        blinkCount: this.blinkCount
      };
    }

    // Aplicar persistencia temporal a la sonrisa
    const validatedSmile = this.validateSmileWithDuration(smileGesture);

    return {
      gesture: validatedSmile,
      faceId: 0,
      blinkCount: this.blinkCount
    };
  }

  /**
   * Detecta sonrisa basado en los landmarks faciales (método legacy, mantenido para compatibilidad)
   */
  detectSmile(face: FaceDetection): GestureDetectionResult {
    return this.detectGestures(face);
  }

  /**
   * Detecta sonrisa basado en la posición de los labios
   * Una sonrisa se caracteriza por:
   * - Las esquinas de la boca se elevan (y disminuye)
   * - El ancho de la boca aumenta
   * - La altura de la boca puede disminuir ligeramente
   */
  private detectSmileFromLandmarks(landmarks: Array<{ x: number; y: number; z?: number }>): Gesture {
    const mouthLeft = landmarks[this.LANDMARK_INDICES.MOUTH_LEFT];
    const mouthRight = landmarks[this.LANDMARK_INDICES.MOUTH_RIGHT];
    const mouthTop = landmarks[this.LANDMARK_INDICES.MOUTH_TOP];
    const mouthBottom = landmarks[this.LANDMARK_INDICES.MOUTH_BOTTOM];

    // Calcular el ancho y altura de la boca
    const mouthWidth = Math.abs(mouthRight.x - mouthLeft.x);
    const mouthHeight = Math.abs(mouthBottom.y - mouthTop.y);

    // Calcular la posición vertical promedio de las esquinas de la boca
    const mouthCornersY = (mouthLeft.y + mouthRight.y) / 2;
    // Calcular la posición vertical del centro de la boca
    const mouthCenterY = (mouthTop.y + mouthBottom.y) / 2;

    // En una sonrisa, las esquinas de la boca están más arriba que el centro
    // Esto significa que mouthCornersY < mouthCenterY
    const cornerElevation = mouthCenterY - mouthCornersY;

    // Ratio ancho/alto - una sonrisa tiene un ratio más alto
    const widthHeightRatio = mouthWidth / (mouthHeight || 0.001);

    // Umbrales MUY estrictos para evitar falsos positivos
    // Las esquinas deben estar MUY significativamente elevadas
    // Y el ratio ancho/alto debe ser MUY alto
    const minCornerElevation = 0.030;  // Muy estricto - solo sonrisas claras
    const minWidthHeightRatio = 4.0;   // Ratio muy alto - solo sonrisas amplias
    const maxWidthHeightRatio = 6.0;

    // Calcular confianza basada en ambos factores
    let confidence = 0;

    // Requerir que ambos factores estén presentes de manera MUY significativa
    if (cornerElevation > minCornerElevation && widthHeightRatio > minWidthHeightRatio) {
      // Normalizar la elevación de las esquinas (0 a 1)
      // Una elevación de 0.05 o más es una sonrisa muy clara
      const elevationScore = Math.min(1.0, (cornerElevation - minCornerElevation) / 0.030);
      
      // Normalizar el ratio ancho/alto (0 a 1)
      const ratioScore = Math.min(1.0, (widthHeightRatio - minWidthHeightRatio) / (maxWidthHeightRatio - minWidthHeightRatio));
      
      // La confianza es el promedio ponderado de ambos factores
      // La elevación es más importante (80%) que el ratio (20%)
      confidence = (elevationScore * 0.8 + ratioScore * 0.2);
      
      // Penalizar severamente si alguno de los factores es bajo
      if (elevationScore < 0.5 || ratioScore < 0.5) {
        confidence = confidence * 0.2; // Reducir drásticamente la confianza
      }
      
      // Requerir que ambos factores sean altos para considerar sonrisa
      if (elevationScore < 0.6 && ratioScore < 0.6) {
        confidence = 0; // Si ambos son bajos, no es sonrisa
      }
    }

    // Umbral MUY alto para evitar falsos positivos - solo sonrisas muy claras
    if (confidence < 0.65) {
      return {
        type: GestureType.NEUTRAL,
        confidence: 0,
        timestamp: Date.now()
      };
    }

    return {
      type: GestureType.SMILE,
      confidence: Math.max(0, Math.min(1.0, confidence)),
      timestamp: Date.now()
    };
  }

  /**
   * Valida que la sonrisa se mantenga por al menos 2-3 segundos antes de reportarla
   */
  private validateSmileWithDuration(smileGesture: Gesture): Gesture {
    const currentTime = Date.now();

    // Si se detecta una sonrisa
    if (smileGesture.type === GestureType.SMILE) {
      // Si es la primera vez que detectamos sonrisa, iniciar el contador
      if (this.smileStartTime === null) {
        this.smileStartTime = currentTime;
      }

      // Calcular cuánto tiempo ha pasado desde que comenzó la sonrisa
      const smileDuration = currentTime - this.smileStartTime;

      // Solo retornar sonrisa si ha persistido por al menos el tiempo mínimo
      if (smileDuration >= this.SMILE_MIN_DURATION) {
        // Sonrisa válida - retornar con confianza ajustada según duración
        const durationBonus = Math.min(0.2, (smileDuration - this.SMILE_MIN_DURATION) / 1000);
        return {
          type: GestureType.SMILE,
          confidence: Math.min(1.0, smileGesture.confidence + durationBonus),
          timestamp: currentTime
        };
      } else {
        // Sonrisa detectada pero aún no ha persistido lo suficiente
        // Retornar neutral hasta que cumpla el tiempo mínimo
        return {
          type: GestureType.NEUTRAL,
          confidence: 0,
          timestamp: currentTime
        };
      }
    } else {
      // No hay sonrisa detectada - resetear el contador
      this.smileStartTime = null;
      return smileGesture;
    }
  }

  /**
   * Detecta parpadeo basado en la altura de los ojos
   * Un parpadeo se detecta cuando los ojos se cierran y luego se abren
   */
  private detectBlink(landmarks: Array<{ x: number; y: number; z?: number }>): Gesture {
    const leftEyeTop = landmarks[this.LANDMARK_INDICES.LEFT_EYE_TOP];
    const leftEyeBottom = landmarks[this.LANDMARK_INDICES.LEFT_EYE_BOTTOM];
    const leftEyeInner = landmarks[this.LANDMARK_INDICES.LEFT_EYE_INNER];
    const leftEyeOuter = landmarks[this.LANDMARK_INDICES.LEFT_EYE_OUTER];
    
    const rightEyeTop = landmarks[this.LANDMARK_INDICES.RIGHT_EYE_TOP];
    const rightEyeBottom = landmarks[this.LANDMARK_INDICES.RIGHT_EYE_BOTTOM];
    const rightEyeInner = landmarks[this.LANDMARK_INDICES.RIGHT_EYE_INNER];
    const rightEyeOuter = landmarks[this.LANDMARK_INDICES.RIGHT_EYE_OUTER];

    // Calcular la altura de cada ojo
    const leftEyeHeight = Math.abs(leftEyeBottom.y - leftEyeTop.y);
    const rightEyeHeight = Math.abs(rightEyeBottom.y - rightEyeTop.y);

    // Calcular el ancho de cada ojo (para normalizar)
    const leftEyeWidth = Math.abs(leftEyeOuter.x - leftEyeInner.x);
    const rightEyeWidth = Math.abs(rightEyeOuter.x - rightEyeInner.x);

    // Ratio altura/ancho para normalizar (más robusto que solo altura)
    const leftEyeRatio = leftEyeHeight / (leftEyeWidth || 0.001);
    const rightEyeRatio = rightEyeHeight / (rightEyeWidth || 0.001);
    const avgEyeRatio = (leftEyeRatio + rightEyeRatio) / 2;

    // Umbrales ajustados: un ojo abierto tiene ratio ~0.3-0.5, cerrado < 0.15
    const eyeClosedThreshold = 0.15;  // Ratio más bajo = ojos más cerrados
    const eyeOpenThreshold = 0.25;   // Ratio más alto = ojos abiertos

    const currentEyesState: 'open' | 'closed' = avgEyeRatio < eyeClosedThreshold ? 'closed' : 'open';

    // Detectar transición de abierto a cerrado (inicio de parpadeo)
    if (this.previousEyesState === 'open' && currentEyesState === 'closed') {
      // Ojos acaban de cerrarse - inicio de parpadeo
      this.previousEyesState = 'closed';
      const confidence = Math.min(1.0, (eyeClosedThreshold - avgEyeRatio) / eyeClosedThreshold);
      return {
        type: GestureType.EYES_CLOSED,
        confidence: Math.max(0.6, confidence), // Mínimo 60% de confianza para parpadeo
        timestamp: Date.now()
      };
    }

    // Detectar transición de cerrado a abierto (fin de parpadeo)
    if (this.previousEyesState === 'closed' && currentEyesState === 'open') {
      // Ojos acaban de abrirse - parpadeo completado
      this.blinkCount++;
      this.previousEyesState = 'open';
      // Retornar un gesto de parpadeo completado (momentáneamente)
      return {
        type: GestureType.EYES_CLOSED,
        confidence: 0.9, // Alta confianza cuando se completa el parpadeo
        timestamp: Date.now()
      };
    }

    // Actualizar estado
    this.previousEyesState = currentEyesState;

    // Si los ojos están cerrados, retornar ojos cerrados
    if (currentEyesState === 'closed') {
      const confidence = Math.min(1.0, (eyeClosedThreshold - avgEyeRatio) / eyeClosedThreshold);
      return {
        type: GestureType.EYES_CLOSED,
        confidence: Math.max(0.6, confidence),
        timestamp: Date.now()
      };
    }

    // Ojos abiertos - retornar neutral
    return {
      type: GestureType.NEUTRAL,
      confidence: 0,
      timestamp: Date.now()
    };
  }

  /**
   * Obtiene el contador de parpadeos
   */
  getBlinkCount(): number {
    return this.blinkCount;
  }

  /**
   * Reinicia el contador de parpadeos
   */
  resetBlinkCount(): void {
    this.blinkCount = 0;
    this.previousEyesState = 'open';
    this.smileStartTime = null;
  }
}
