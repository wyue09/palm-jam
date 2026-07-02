import type { InputFrame, NormalizedHand, Point } from "./InputTypes";

export class PointerFallback {
  private readonly target: HTMLElement;
  private pointerPosition: Point = { x: 0, y: 0 };
  private previousPosition: Point = { x: 0, y: 0 };
  private hasPointer = false;
  private isDown = false;
  private lastTimestampMs = performance.now();
  private lastInteractionWallTimeMs = 0;

  constructor(target: HTMLElement) {
    this.target = target;
  }

  attach(): void {
    this.target.addEventListener("pointermove", this.onPointerMove);
    this.target.addEventListener("mousemove", this.onMouseMove);
    this.target.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
  }

  detach(): void {
    this.target.removeEventListener("pointermove", this.onPointerMove);
    this.target.removeEventListener("mousemove", this.onMouseMove);
    this.target.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
  }

  activate(width: number, height: number): void {
    if (!this.hasPointer) {
      this.pointerPosition = { x: width / 2, y: height * 0.58 };
      this.previousPosition = this.pointerPosition;
      this.hasPointer = true;
    }
  }

  getFrame(timestampMs: number): InputFrame {
    const deltaMs = Math.max(16, timestampMs - this.lastTimestampMs);
    const velocity = {
      x: ((this.pointerPosition.x - this.previousPosition.x) / deltaMs) * 16.67,
      y: ((this.pointerPosition.y - this.previousPosition.y) / deltaMs) * 16.67,
    };
    const hand: NormalizedHand = {
      id: "pointer",
      palm: this.pointerPosition,
      velocity,
      isPinching: this.isDown,
      confidence: this.hasPointer ? 0.85 : 0,
    };

    this.previousPosition = this.pointerPosition;
    this.lastTimestampMs = timestampMs;

    return {
      hands: this.hasPointer ? [hand] : [],
      source: "pointer",
      timestampMs,
    };
  }

  wasRecentlyActive(thresholdMs = 900): boolean {
    return this.isDown || performance.now() - this.lastInteractionWallTimeMs < thresholdMs;
  }

  isPressed(): boolean {
    return this.isDown;
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    this.updatePointerPosition(event);
  };

  private readonly onMouseMove = (event: MouseEvent): void => {
    this.updatePointerPosition(event);
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (isInteractiveTarget(event.target)) {
      return;
    }

    this.pointerPosition = { x: event.clientX, y: event.clientY };
    this.previousPosition = this.pointerPosition;
    this.hasPointer = true;
    this.isDown = true;
    this.lastInteractionWallTimeMs = performance.now();
    this.target.setPointerCapture?.(event.pointerId);
  };

  private readonly onPointerUp = (): void => {
    this.isDown = false;
    this.lastInteractionWallTimeMs = performance.now();
  };

  private updatePointerPosition(event: Pick<MouseEvent, "clientX" | "clientY">): void {
    this.pointerPosition = { x: event.clientX, y: event.clientY };
    this.hasPointer = true;
    this.lastInteractionWallTimeMs = performance.now();
  }
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("button, a, input, select, textarea"));
}
