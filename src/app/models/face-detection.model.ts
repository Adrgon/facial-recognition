export interface FaceDetection {
  boundingBox: {
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
    width: number;
    height: number;
  };
  landmarks?: Array<{ x: number; y: number; z?: number }>;
  probability?: number;
}

export interface DetectionResult {
  faces: FaceDetection[];
  timestamp: number;
}
