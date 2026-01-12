import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CameraService } from '../services/camera.service';
import { FaceDetectionService } from '../services/face-detection.service';
import { GestureDetectionService } from '../services/gesture-detection.service';
import { FaceDetection } from '../models/face-detection.model';
import { Gesture, GestureType } from '../models/gesture.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  @ViewChild('videoElement', { static: false }) videoElementRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: false }) canvasElementRef!: ElementRef<HTMLCanvasElement>;

  // Exponer GestureType para usar en el template
  GestureType = GestureType;

  isProcessing = false;
  isModelLoaded = false;
  isCameraActive = false;
  
  detectedFaces: FaceDetection[] = [];
  currentGesture: Gesture | null = null;
  blinkCount: number = 0;
  
  private frameSubscription?: Subscription;

  constructor(
    private cameraService: CameraService,
    private faceDetectionService: FaceDetectionService,
    private gestureDetectionService: GestureDetectionService
  ) {}

  async ngOnInit() {
    await this.initializeModel();
  }

  ngOnDestroy() {
    this.stopDetection();
    this.cameraService.stopCamera();
    if (this.frameSubscription) {
      this.frameSubscription.unsubscribe();
    }
  }

  /**
   * Inicializa el modelo de detección facial
   */
  private async initializeModel(): Promise<void> {
    try {
      await this.faceDetectionService.loadModel();
      this.isModelLoaded = true;
    } catch (error) {
      console.error('Error al inicializar el modelo:', error);
    }
  }

  /**
   * Inicia la detección de rostros y gestos
   */
  async startDetection(): Promise<void> {
    if (!this.isModelLoaded) {
      await this.initializeModel();
    }

    try {
      const videoElement = this.videoElementRef?.nativeElement;
      if (!videoElement) {
        console.error('Elemento de video no encontrado');
        return;
      }

      await this.cameraService.initializeCamera(videoElement);
      this.isCameraActive = true;
      this.isProcessing = true;

      // Suscribirse a los frames del video y procesar
      this.frameSubscription = this.cameraService.getFrames().subscribe(() => {
        if (this.isProcessing) {
          this.processFrame();
        }
      });

    } catch (error) {
      console.error('Error al iniciar la detección:', error);
      this.isProcessing = false;
      this.isCameraActive = false;
    }
  }

  /**
   * Procesa cada frame del video
   */
  private async processFrame(): Promise<void> {
    if (!this.isProcessing) return;

    const videoElement = this.videoElementRef?.nativeElement;
    if (!videoElement || videoElement.readyState !== 4) return;

    try {
      // Detectar rostros
      const detectionResult = await this.faceDetectionService.detectFaces(videoElement);
      this.detectedFaces = detectionResult.faces;

      // Detectar gestos (sonrisa y parpadeo) en el primer rostro detectado
      if (this.detectedFaces.length > 0) {
        const gestureResult = this.gestureDetectionService.detectGestures(this.detectedFaces[0]);
        this.currentGesture = gestureResult.gesture;
        this.blinkCount = gestureResult.blinkCount || 0;
      } else {
        this.currentGesture = null;
        this.blinkCount = 0;
      }

      // Dibujar los resultados en el canvas
      this.drawResults(videoElement);

    } catch (error) {
      console.error('Error al procesar el frame:', error);
    }
  }

  /**
   * Dibuja los resultados de la detección en el canvas
   */
  private drawResults(videoElement: HTMLVideoElement): void {
    const canvas = this.canvasElementRef?.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ajustar el tamaño del canvas al video
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    // Limpiar el canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar el único rostro detectado
    if (this.detectedFaces.length > 0) {
      const face = this.detectedFaces[0];
      const box = face.boundingBox;

      // Dibujar el rectángulo del rostro
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 2;
      ctx.strokeRect(box.xMin, box.yMin, box.width, box.height);

      // Mostrar información de gestos detectados
      if (this.currentGesture) {
        let text = '';
        let yOffset = box.yMin - 10;
        
        if (this.currentGesture.type === GestureType.SMILE) {
          ctx.fillStyle = '#00ff00';
          ctx.font = 'bold 18px Arial';
          text = `😊 Sonrisa ${(this.currentGesture.confidence * 100).toFixed(0)}%`;
          ctx.fillText(text, box.xMin, yOffset);
          yOffset -= 25;
        }
        
        if (this.currentGesture.type === GestureType.EYES_CLOSED) {
          ctx.fillStyle = '#ffaa00';
          ctx.font = 'bold 18px Arial';
          text = `👁️ Parpadeo`;
          ctx.fillText(text, box.xMin, yOffset);
          yOffset -= 25;
        }
        
        // Mostrar contador de parpadeos
        if (this.blinkCount > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px Arial';
          text = `Parpadeos: ${this.blinkCount}`;
          ctx.fillText(text, box.xMin, yOffset);
        }
      }
    }
  }



  /**
   * Detiene la detección
   */
  stopDetection(): void {
    this.isProcessing = false;
    this.isCameraActive = false;
    this.cameraService.stopCamera();
    this.detectedFaces = [];
    this.currentGesture = null;
    this.blinkCount = 0;
    this.gestureDetectionService.resetBlinkCount();

    if (this.frameSubscription) {
      this.frameSubscription.unsubscribe();
    }
  }

  /**
   * Alterna entre iniciar y detener la detección
   */
  toggleDetection(): void {
    if (this.isProcessing) {
      this.stopDetection();
    } else {
      this.startDetection();
    }
  }
}
