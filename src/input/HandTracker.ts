import {
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import { HAND_DETECTION_INTERVAL_MS, mediaPipeConfig } from "../app/config";
import { detectPinch } from "../gestures/PinchDetector";
import type { InputFrame, NormalizedHand, Point } from "./InputTypes";

type TrackerStatus =
  | { ok: true }
  | { ok: false; reason: "camera-denied" | "camera-unavailable" | "model-unavailable" };

const PALM_LANDMARKS = [0, 5, 9, 13, 17];
const LANDMARK_SMOOTHING = 0.42;

export class HandTracker {
  private video: HTMLVideoElement;
  private handLandmarker?: HandLandmarker;
  private stream?: MediaStream;
  private lastVideoTime = -1;
  private lastDetectionMs = 0;
  private previousPalmById = new Map<string, Point>();
  private previousLandmarksById = new Map<string, NormalizedLandmark[]>();

  constructor() {
    this.video = document.createElement("video");
    this.video.autoplay = true;
    this.video.playsInline = true;
    this.video.muted = true;
    this.video.setAttribute("aria-hidden", "true");
    this.video.style.position = "fixed";
    this.video.style.width = "1px";
    this.video.style.height = "1px";
    this.video.style.opacity = "0";
    this.video.style.pointerEvents = "none";
    this.video.style.transform = "translate(-200vw, -200vh)";
  }

  async start(): Promise<TrackerStatus> {
    if (!navigator.mediaDevices?.getUserMedia) {
      return { ok: false, reason: "camera-unavailable" };
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: mediaPipeConfig.cameraWidth },
          height: { ideal: mediaPipeConfig.cameraHeight },
          frameRate: { ideal: mediaPipeConfig.cameraMaxFrameRate, max: mediaPipeConfig.cameraMaxFrameRate },
          facingMode: "user",
        },
        audio: false,
      });
    } catch {
      return { ok: false, reason: "camera-denied" };
    }

    this.video.srcObject = this.stream;
    document.body.appendChild(this.video);

    try {
      await this.video.play();
      await waitForVideoReady(this.video);
      const vision = await FilesetResolver.forVisionTasks(mediaPipeConfig.wasmUrl);
      this.handLandmarker = await createHandLandmarker(vision, "GPU").catch(() =>
        createHandLandmarker(vision, "CPU"),
      );
    } catch {
      this.stop();
      return { ok: false, reason: "model-unavailable" };
    }

    return { ok: true };
  }

  stop(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
    this.video.remove();
    this.handLandmarker = undefined;
    this.previousPalmById.clear();
    this.previousLandmarksById.clear();
  }

  detect(timestampMs: number, width: number, height: number): InputFrame | null {
    if (!this.handLandmarker || this.video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      return null;
    }

    if (
      this.video.currentTime === this.lastVideoTime ||
      timestampMs - this.lastDetectionMs < HAND_DETECTION_INTERVAL_MS
    ) {
      return null;
    }

    this.lastVideoTime = this.video.currentTime;
    this.lastDetectionMs = timestampMs;

    let result: HandLandmarkerResult;

    try {
      result = this.handLandmarker.detectForVideo(this.video, performance.now());
    } catch {
      return null;
    }

    const hands = this.toHands(result, width, height);

    return {
      hands,
      source: "camera",
      timestampMs,
    };
  }

  private toHands(result: HandLandmarkerResult, width: number, height: number): NormalizedHand[] {
    if (result.landmarks.length === 0) {
      this.previousPalmById.clear();
      this.previousLandmarksById.clear();
      return [];
    }

    const seenIds = new Set<string>();
    const hands = result.landmarks.map((landmarks, index) => {
      const id = result.handedness[index]?.[0]?.categoryName ?? `hand-${index}`;
      const confidence = result.handedness[index]?.[0]?.score ?? 0.75;
      const screenLandmarks = mirrorLandmarks(landmarks);
      const smoothedLandmarks = this.smoothLandmarks(id, screenLandmarks);
      const palm = getPalmCenter(smoothedLandmarks, width, height);
      const previousPalm = this.previousPalmById.get(id) ?? palm;
      const velocity = {
        x: palm.x - previousPalm.x,
        y: palm.y - previousPalm.y,
      };

      seenIds.add(id);
      this.previousPalmById.set(id, palm);

      return {
        id,
        palm,
        velocity,
        isPinching: detectPinch(smoothedLandmarks),
        confidence,
        landmarks: smoothedLandmarks,
      };
    });

    for (const id of this.previousPalmById.keys()) {
      if (!seenIds.has(id)) {
        this.previousPalmById.delete(id);
        this.previousLandmarksById.delete(id);
      }
    }

    return hands.sort((a, b) => a.id.localeCompare(b.id));
  }

  private smoothLandmarks(
    id: string,
    landmarks: NormalizedLandmark[],
  ): NormalizedLandmark[] {
    const previous = this.previousLandmarksById.get(id);

    if (!previous || previous.length !== landmarks.length) {
      this.previousLandmarksById.set(id, landmarks);
      return landmarks;
    }

    const smoothed = landmarks.map((landmark, index) => {
      const last = previous[index];

      return {
        ...landmark,
        x: last.x + (landmark.x - last.x) * LANDMARK_SMOOTHING,
        y: last.y + (landmark.y - last.y) * LANDMARK_SMOOTHING,
        z: last.z + (landmark.z - last.z) * LANDMARK_SMOOTHING,
      };
    });

    this.previousLandmarksById.set(id, smoothed);
    return smoothed;
  }
}

async function createHandLandmarker(
  vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
  delegate: "GPU" | "CPU",
): Promise<HandLandmarker> {
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: mediaPipeConfig.modelUrl,
      delegate,
    },
    runningMode: "VIDEO",
    numHands: mediaPipeConfig.maxHands,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.45,
    minTrackingConfidence: 0.45,
  });
}

function mirrorLandmarks(landmarks: NormalizedLandmark[]): NormalizedLandmark[] {
  return landmarks.map((landmark) => ({
    ...landmark,
    x: 1 - landmark.x,
  }));
}

function waitForVideoReady(video: HTMLVideoElement): Promise<void> {
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("Timed out waiting for camera video metadata."));
    }, 3_000);

    const onLoadedMetadata = (): void => {
      cleanup();
      resolve();
    };

    const onError = (): void => {
      cleanup();
      reject(new Error("Camera video failed to load."));
    };

    const cleanup = (): void => {
      window.clearTimeout(timeout);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("loadeddata", onLoadedMetadata);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("loadeddata", onLoadedMetadata);
    video.addEventListener("error", onError);
  });
}

function getPalmCenter(landmarks: NormalizedLandmark[], width: number, height: number): Point {
  const points = PALM_LANDMARKS.map((index) => landmarks[index]).filter(
    (landmark): landmark is NormalizedLandmark => Boolean(landmark),
  );
  const average = points.reduce(
    (sum, landmark) => ({
      x: sum.x + landmark.x,
      y: sum.y + landmark.y,
    }),
    { x: 0, y: 0 },
  );

  return {
    x: (average.x / points.length) * width,
    y: (average.y / points.length) * height,
  };
}
