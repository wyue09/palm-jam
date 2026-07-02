export const INACTIVITY_LIMIT_MS = 10_000;
export const HAND_DETECTION_INTERVAL_MS = 66;
export const HAND_DETECTION_BACKOFF_MS = 180;
export const HAND_DETECTION_SLOW_FRAME_MS = 80;
export const SETTLED_SPEED_THRESHOLD = 0.22;
export const SETTLED_DELAY_MS = 1_200;
export const BUCKET_HOVER_RELEASE_MS = 700;

export const mediaPipeConfig = {
  wasmUrl: "./mediapipe/wasm",
  modelUrl: "./mediapipe/hand_landmarker.task",
  maxHands: 2,
  cameraWidth: 960,
  cameraHeight: 540,
  cameraMaxFrameRate: 30,
};

export const stageConfig = {
  gravityNormal: 0.9,
  gravitySettling: 1.45,
  bodyLimit: 180,
};
