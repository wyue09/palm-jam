import { PointerFallback } from "./PointerFallback";
import type { InputFrame } from "./InputTypes";
import type { HandTracker } from "./HandTracker";
import {
  HAND_DETECTION_BACKOFF_MS,
  HAND_DETECTION_INTERVAL_MS,
  HAND_DETECTION_SLOW_FRAME_MS,
} from "../app/config";

export type InputMode = "camera" | "pointer";

const CAMERA_FRAME_HOLD_MS = 1_100;
const CAMERA_VELOCITY_DECAY_MS = 280;

export class InputController {
  private readonly pointer: PointerFallback;
  private handTracker?: HandTracker;
  private mode: InputMode = "pointer";
  private lastCameraFrame?: InputFrame;
  private lastCameraFrameMs = 0;
  private cameraReady = false;
  private latestWidth = 1;
  private latestHeight = 1;
  private detectTimeoutId = 0;
  private detectIdleId = 0;
  private detectionScheduled = false;
  private currentDetectionIntervalMs = HAND_DETECTION_INTERVAL_MS;

  constructor(target: HTMLElement) {
    this.pointer = new PointerFallback(target);
  }

  attach(): void {
    this.pointer.attach();
  }

  detach(): void {
    this.pointer.detach();
    this.handTracker?.stop();
  }

  async startCamera(): Promise<boolean> {
    const { HandTracker: LoadedHandTracker } = await import("./HandTracker");
    this.handTracker ??= new LoadedHandTracker();

    const status = await this.handTracker.start();
    this.cameraReady = status.ok;
    this.mode = status.ok ? "camera" : "pointer";
    this.lastCameraFrame = undefined;
    this.currentDetectionIntervalMs = HAND_DETECTION_INTERVAL_MS;
    if (status.ok) {
      this.scheduleCameraDetection();
    }
    return status.ok;
  }

  activatePointer(width: number, height: number): void {
    this.pointer.activate(width, height);
    if (!this.cameraReady) {
      this.mode = "pointer";
    }
  }

  getMode(): InputMode {
    return this.mode;
  }

  getFrame(timestampMs: number, width: number, height: number): InputFrame {
    this.latestWidth = width;
    this.latestHeight = height;

    if (this.cameraReady && !this.pointer.isPressed()) {
      this.mode = "camera";

      if (this.lastCameraFrame && timestampMs - this.lastCameraFrameMs < CAMERA_FRAME_HOLD_MS) {
        return holdCameraFrame(this.lastCameraFrame, timestampMs);
      }

      return {
        hands: [],
        source: "camera",
        timestampMs,
      };
    }

    return this.getPointerFrame(timestampMs);
  }

  private getPointerFrame(timestampMs: number): InputFrame {
    const pointerFrame = this.pointer.getFrame(timestampMs);
    this.mode = "pointer";
    return pointerFrame;
  }

  private updateCameraHealth(detectDurationMs: number, hadCameraFrame: boolean): void {
    if (!hadCameraFrame) {
      return;
    }

    if (detectDurationMs > HAND_DETECTION_SLOW_FRAME_MS) {
      this.currentDetectionIntervalMs = HAND_DETECTION_BACKOFF_MS;
    } else {
      this.currentDetectionIntervalMs = HAND_DETECTION_INTERVAL_MS;
    }
  }

  private scheduleCameraDetection(): void {
    if (!this.cameraReady || !this.handTracker || this.detectionScheduled) {
      return;
    }

    this.detectionScheduled = true;
    this.detectTimeoutId = window.setTimeout(() => {
      this.detectTimeoutId = 0;

      if ("requestIdleCallback" in window) {
        this.detectIdleId = window.requestIdleCallback(
          () => {
            this.detectIdleId = 0;
            this.runCameraDetection();
          },
          { timeout: this.currentDetectionIntervalMs },
        );
        return;
      }

      this.runCameraDetection();
    }, this.currentDetectionIntervalMs);
  }

  private runCameraDetection(): void {
    this.detectionScheduled = false;

    if (!this.cameraReady || !this.handTracker) {
      return;
    }

    const detectStartedMs = performance.now();
    const cameraFrame = this.handTracker.detect(detectStartedMs, this.latestWidth, this.latestHeight);
    const detectDurationMs = performance.now() - detectStartedMs;

    if (cameraFrame) {
      this.lastCameraFrame = cameraFrame;
      this.lastCameraFrameMs = cameraFrame.timestampMs;
    }

    this.updateCameraHealth(detectDurationMs, Boolean(cameraFrame));
    this.scheduleCameraDetection();
  }

  private cancelCameraDetection(): void {
    if (this.detectTimeoutId !== 0) {
      window.clearTimeout(this.detectTimeoutId);
      this.detectTimeoutId = 0;
    }

    if (this.detectIdleId !== 0 && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(this.detectIdleId);
      this.detectIdleId = 0;
    }

    this.detectionScheduled = false;
  }
}

function holdCameraFrame(frame: InputFrame, timestampMs: number): InputFrame {
  const velocityScale = Math.max(0, 1 - (timestampMs - frame.timestampMs) / CAMERA_VELOCITY_DECAY_MS);

  return {
    ...frame,
    timestampMs,
    hands: frame.hands.map((hand) => ({
      ...hand,
      velocity: {
        x: hand.velocity.x * velocityScale,
        y: hand.velocity.y * velocityScale,
      },
    })),
  };
}
