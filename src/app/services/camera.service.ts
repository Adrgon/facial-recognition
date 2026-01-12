import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CameraService {
  private videoElement: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private frameSubject = new Subject<HTMLVideoElement>();
  private animationFrameId: number | null = null;
  private isCapturing = false;

  constructor() {}

  /**
   * Inicializa la cámara y retorna un observable del elemento de video
   */
  async initializeCamera(videoElement: HTMLVideoElement): Promise<void> {
    this.videoElement = videoElement;
    
    try {
      // Optimizar resolución para móviles
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const videoConstraints = isMobile 
        ? {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          }
        : {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          };

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints
      });

      this.videoElement.srcObject = this.stream;
      await this.videoElement.play();
      
      this.startFrameCapture();
    } catch (error) {
      console.error('Error al acceder a la cámara:', error);
      throw error;
    }
  }

  /**
   * Captura frames del video
   */
  private startFrameCapture(): void {
    this.isCapturing = true;
    const captureFrame = () => {
      if (!this.isCapturing) return;
      
      if (this.videoElement && this.videoElement.readyState === 4) {
        this.frameSubject.next(this.videoElement);
      }
      this.animationFrameId = requestAnimationFrame(captureFrame);
    };
    captureFrame();
  }

  /**
   * Observable que emite cada frame del video
   */
  getFrames(): Observable<HTMLVideoElement> {
    return this.frameSubject.asObservable();
  }

  /**
   * Obtiene el canvas actual del video
   */
  getCurrentFrame(): HTMLCanvasElement | null {
    if (!this.videoElement) return null;

    const canvas = document.createElement('canvas');
    canvas.width = this.videoElement.videoWidth;
    canvas.height = this.videoElement.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(this.videoElement, 0, 0);
    }

    return canvas;
  }

  /**
   * Detiene la cámara y libera recursos
   */
  stopCamera(): void {
    this.isCapturing = false;
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }
}
