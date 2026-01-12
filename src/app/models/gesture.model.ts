export enum GestureType {
  SMILE = 'smile',
  FROWN = 'frown',
  EYES_CLOSED = 'eyes_closed',
  MOUTH_OPEN = 'mouth_open',
  HEAD_TILT_LEFT = 'head_tilt_left',
  HEAD_TILT_RIGHT = 'head_tilt_right',
  NOD = 'nod',
  SHAKE = 'shake',
  NEUTRAL = 'neutral'
}

export interface Gesture {
  type: GestureType;
  confidence: number;
  timestamp: number;
}

export interface GestureDetectionResult {
  gesture: Gesture;
  faceId?: number;
  blinkCount?: number;
}
