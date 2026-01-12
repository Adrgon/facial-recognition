import { Injectable } from '@angular/core';
import * as tf from '@tensorflow/tfjs';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import { FaceDetection, DetectionResult } from '../models/face-detection.model';

@Injectable({
  providedIn: 'root'
})
export class FaceDetectionService {
  private model: faceLandmarksDetection.FaceLandmarksDetector | null = null;
  private isModelLoaded = false;

  constructor() {}

  /**
   * Carga el modelo de detección facial
   */
  async loadModel(): Promise<void> {
    if (this.isModelLoaded && this.model) {
      return;
    }

    try {
      await tf.ready();
      
      this.model = await faceLandmarksDetection.createDetector(
        faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
        {
          runtime: 'mediapipe',
          solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh',
          maxFaces: 1,
          refineLandmarks: true,
        }
      );

      this.isModelLoaded = true;
      console.log('Modelo de detección facial cargado correctamente');
    } catch (error) {
      console.error('Error al cargar el modelo:', error);
      throw error;
    }
  }

  /**
   * Detecta rostros en una imagen
   */
  async detectFaces(image: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement): Promise<DetectionResult> {
    if (!this.model || !this.isModelLoaded) {
      await this.loadModel();
    }

    try {
      const faces = await this.model!.estimateFaces(image, {
        flipHorizontal: false,
        staticImageMode: image instanceof HTMLVideoElement ? false : true
      });

      // Limitar a un solo rostro (el primero detectado)
      const faceDetections: FaceDetection[] = faces
        .slice(0, 1)
        .map(face => ({
          boundingBox: {
            xMin: face.box.xMin,
            yMin: face.box.yMin,
            xMax: face.box.xMax,
            yMax: face.box.yMax,
            width: face.box.width,
            height: face.box.height,
          },
          landmarks: face.keypoints?.map(kp => ({
            x: kp.x,
            y: kp.y,
            z: kp.z
          })),
          probability: 1.0
        }));

      return {
        faces: faceDetections,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Error al detectar rostros:', error);
      return {
        faces: [],
        timestamp: Date.now()
      };
    }
  }

  /**
   * Verifica si el modelo está cargado
   */
  isLoaded(): boolean {
    return this.isModelLoaded;
  }

  /**
   * Libera los recursos del modelo
   */
  dispose(): void {
    if (this.model) {
      // El modelo de MediaPipe no tiene un método dispose explícito
      this.model = null;
      this.isModelLoaded = false;
    }
  }
}
