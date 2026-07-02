import {
  BUCKET_HOVER_RELEASE_MS,
  INACTIVITY_LIMIT_MS,
  SETTLED_DELAY_MS,
} from "./config";
import type { GameState } from "./GameState";
import { shouldShowEndPanel } from "./GameState";
import { AudioEngine } from "../audio/AudioEngine";
import type { BucketDefinition } from "../content/buckets";
import { mapGestures, type GestureFrame } from "../gestures/GestureMapper";
import type { InputFrame, InputSource, NormalizedHand, Point } from "../input/InputTypes";
import { InputController } from "../input/InputController";
import { PhysicsWorld } from "../physics/PhysicsWorld";
import { HandOverlay } from "../rendering/HandOverlay";
import { BucketRenderer } from "../rendering/BucketRenderer";
import { PixiStage } from "../rendering/PixiStage";
import { ShapeRenderer } from "../rendering/ShapeRenderer";

export class PalmJamApp {
  private readonly root: HTMLElement;
  private shell!: HTMLDivElement;
  private stageHost!: HTMLDivElement;
  private landing!: HTMLDivElement;
  private status!: HTMLDivElement;
  private handButton!: HTMLButtonElement;
  private muteButton!: HTMLButtonElement;
  private endPanel!: HTMLDivElement;
  private restartButton!: HTMLButtonElement;
  private stage?: PixiStage;
  private physics?: PhysicsWorld;
  private input?: InputController;
  private handOverlay?: HandOverlay;
  private bucketRenderer?: BucketRenderer;
  private shapeRenderer?: ShapeRenderer;
  private readonly audio = new AudioEngine();
  private readonly openedBuckets = new Set<string>();
  private state: GameState = "landing";
  private muted = false;
  private hoveredBucketId?: string;
  private hoverStartedMs = 0;
  private hoverProgress = 0;
  private currentElapsedMs = 0;
  private lastActiveInputMs = 0;
  private settlingStartedMs = 0;
  private lastInputStatusKey = "";
  private lastInputStatusMs = 0;
  private statusHoldUntilMs = 0;
  private lastBucketRenderMs = -Infinity;
  private lastBucketRenderKey = "";

  constructor(root: HTMLElement) {
    this.root = root;
  }

  async init(): Promise<void> {
    this.buildDom();
    this.stage = new PixiStage(this.stageHost, (deltaMs, elapsedMs) => {
      this.tick(deltaMs, elapsedMs);
    });
    await this.stage.init();
    this.physics = new PhysicsWorld((speed) => this.audio.triggerCollision(speed));
    this.shapeRenderer = new ShapeRenderer(this.stage.shapeLayer);
    this.handOverlay = new HandOverlay(this.stage.handLayer);
    this.bucketRenderer = new BucketRenderer(this.stage.bucketLayer);
    this.input = new InputController(this.shell);
    this.input.attach();
    this.updateStatus("Open Palm Jam, then start with camera or pointer.");
    this.renderStaticStage(0);
  }

  private buildDom(): void {
    this.shell = document.createElement("div");
    this.shell.className = "palm-jam is-landing";

    this.stageHost = document.createElement("div");
    this.stageHost.className = "stage-host";

    this.landing = document.createElement("div");
    this.landing.className = "landing";
    this.landing.appendChild(this.buildLandingContent());

    const hud = document.createElement("div");
    hud.className = "hud";
    this.status = document.createElement("div");
    this.status.className = "status-pill";
    this.handButton = document.createElement("button");
    this.handButton.className = "control-button hand-button";
    this.handButton.type = "button";
    this.handButton.textContent = "Hands";
    this.handButton.disabled = true;
    this.handButton.setAttribute("aria-label", "Enable hand tracking");
    this.handButton.title = "Enable hand tracking";
    this.handButton.addEventListener("click", () => {
      void this.enableCameraFromUserAction();
    });
    this.muteButton = document.createElement("button");
    this.muteButton.className = "control-button mute-button";
    this.muteButton.type = "button";
    this.muteButton.setAttribute("aria-label", "Mute sound");
    this.muteButton.title = "Mute sound";
    this.muteButton.addEventListener("click", () => this.toggleMute());
    hud.append(this.status, this.handButton, this.muteButton);
    this.shell.addEventListener("pointerdown", this.onStagePointerDown);

    this.endPanel = document.createElement("div");
    this.endPanel.className = "end-panel";
    const endedText = document.createElement("p");
    endedText.textContent = "The jam settled.";
    this.restartButton = document.createElement("button");
    this.restartButton.className = "start-button";
    this.restartButton.type = "button";
    this.restartButton.textContent = "Restart";
    this.restartButton.addEventListener("click", () => {
      void this.restart();
    });
    this.endPanel.append(endedText, this.restartButton);

    this.shell.append(this.stageHost, this.landing, hud, this.endPanel);
    this.root.replaceChildren(this.shell);
  }

  private buildLandingContent(): HTMLElement {
    const content = document.createElement("div");
    content.className = "landing-content";

    const brand = document.createElement("header");
    brand.className = "landing-brand";

    const brandTitle = document.createElement("h1");
    brandTitle.className = "brand-title";
    brandTitle.setAttribute("aria-label", "Palm Jam");

    const brandImage = document.createElement("img");
    brandImage.className = "brand-art";
    brandImage.src = publicAssetUrl("assets/landing-brand.png");
    brandImage.alt = "";
    brandImage.decoding = "async";

    brandTitle.append(brandImage);
    brand.append(brandTitle);

    const copy = document.createElement("section");
    copy.className = "landing-copy";

    const title = document.createElement("h1");
    title.className = "title";
    title.setAttribute("aria-label", "Make Shapes Sing");

    const titleVisual = document.createElement("span");
    titleVisual.className = "title-visual";
    titleVisual.setAttribute("aria-hidden", "true");

    const dottedI = document.createElement("span");
    dottedI.className = "title-dotted-i";
    dottedI.textContent = "\u0131";

    titleVisual.append("Make Shapes S", dottedI, "ng");
    title.append(titleVisual);

    const subtitle = document.createElement("p");
    subtitle.className = "subtitle";
    subtitle.append("Slide the latch.", document.createElement("br"));
    subtitle.append("Spill the shapes.", document.createElement("br"));
    subtitle.append("Move to make music.");

    copy.append(title, subtitle);

    const hero = document.createElement("section");
    hero.className = "landing-hero";
    hero.setAttribute("aria-label", "Swipe, slide, and jam with Palm Jam");

    const heroImage = document.createElement("img");
    heroImage.className = "hero-art";
    heroImage.src = publicAssetUrl("assets/landing-hero-no-button.png");
    heroImage.alt = "";
    heroImage.decoding = "async";

    const startButton = document.createElement("button");
    startButton.className = "start-button hero-start";
    startButton.type = "button";
    startButton.setAttribute("aria-label", "Start");
    startButton.textContent = "Start";
    startButton.addEventListener("click", () => {
      void this.start();
    });

    const note = document.createElement("p");
    note.className = "start-note";

    const cameraIcon = document.createElement("img");
    cameraIcon.className = "camera-note-icon";
    cameraIcon.src = publicAssetUrl("assets/camera-icon.png");
    cameraIcon.alt = "";
    cameraIcon.decoding = "async";

    const noteText = document.createElement("span");
    noteText.textContent = "Camera access will be asked next for hand tracking.";

    note.append(cameraIcon, noteText);

    hero.append(heroImage, startButton);
    content.append(brand, copy, hero, note);
    return content;
  }

  private async start(): Promise<void> {
    if (!this.stage || !this.input) {
      return;
    }

    this.state = "permission";
    this.shell.classList.remove("is-landing");
    this.landing.classList.add("is-hidden");
    this.input.activatePointer(this.stage.width, this.stage.height);
    this.handButton.disabled = true;
    this.handButton.textContent = "Wait";
    this.updateStatus("Starting hidden hand tracking. Pointer fallback is ready.");

    const audioStart = this.audio.start();
    const cameraStart = this.input.startCamera();

    await audioStart;
    this.audio.setMuted(this.muted);
    const cameraReady = await cameraStart;

    this.state = "playing";
    this.lastActiveInputMs = this.currentElapsedMs;
    this.handButton.textContent = cameraReady ? "Hands" : "Retry";
    this.handButton.disabled = cameraReady;
    this.updateStatus(
      cameraReady
        ? "Camera ready. Show one or two hands, or use pointer fallback."
        : "Pointer mode ready. Hover over a bucket to release it.",
    );
  }

  private async enableCameraFromUserAction(): Promise<void> {
    if (!this.input) {
      return;
    }

    this.handButton.disabled = true;
    this.handButton.textContent = "Wait";
    this.updateStatus("Starting hidden hand tracking. Pointer still works.");

    const cameraReady = await this.input.startCamera();

    if (this.state !== "playing") {
      return;
    }

    this.handButton.textContent = cameraReady ? "Hands" : "Retry";
    this.handButton.disabled = cameraReady;
    this.updateStatus(
      cameraReady
        ? "Point at a bucket to release it. Two hands change the jam energy."
        : "Pointer mode ready. Hover over a bucket to release it.",
    );
  }

  private async restart(): Promise<void> {
    this.physics?.clear();
    this.shapeRenderer?.clear();
    this.openedBuckets.clear();
    this.audio.resetBucketLayers();
    this.clearBucketHover();
    this.state = "playing";
    this.endPanel.classList.remove("is-visible");
    this.lastActiveInputMs = this.currentElapsedMs;
    await this.audio.start();
    this.audio.setMuted(this.muted);
    this.handButton.disabled = this.input?.getMode() === "camera";
    this.updateStatus("Jam reset. Point at a bucket to release it.");
  }

  private toggleMute(): void {
    this.muted = !this.muted;
    this.audio.setMuted(this.muted);
    this.muteButton.classList.toggle("is-muted", this.muted);
    this.muteButton.setAttribute("aria-label", this.muted ? "Unmute sound" : "Mute sound");
    this.muteButton.title = this.muted ? "Unmute sound" : "Mute sound";
  }

  private tick(deltaMs: number, elapsedMs: number): void {
    if (!this.stage || !this.physics || !this.shapeRenderer || !this.handOverlay || !this.bucketRenderer) {
      return;
    }

    this.currentElapsedMs = elapsedMs;

    const width = this.stage.width;
    const height = this.stage.height;
    this.stage.updateBackground(width, height);
    this.physics.resize(width, height);
    this.renderStaticStage(elapsedMs);

    if (this.state === "playing" && this.input) {
      const inputFrame = this.input.getFrame(elapsedMs, width, height);
      const gesture = mapGestures(inputFrame);
      this.handOverlay.update(inputFrame, width, height);
      this.handleGesture(gesture, width, height, elapsedMs);
      this.updateInputStatus(inputFrame, gesture, elapsedMs);

      if (hasActiveInput(inputFrame.source, gesture)) {
        this.lastActiveInputMs = elapsedMs;
      }

      if (elapsedMs - this.lastActiveInputMs > INACTIVITY_LIMIT_MS) {
        this.beginSettling(elapsedMs);
      }
    }

    if (this.state === "settling") {
      this.handOverlay.update({ hands: [], source: "pointer", timestampMs: elapsedMs }, width, height);
      if (elapsedMs - this.settlingStartedMs > SETTLED_DELAY_MS && this.physics.areBodiesSettled()) {
        this.state = "ended";
        this.updateStatus("The jam settled. Restart when ready.");
      }
    }

    this.physics.step(deltaMs, this.state === "settling" || this.state === "ended");
    this.shapeRenderer.sync(this.physics.getShapes());
    this.endPanel.classList.toggle("is-visible", shouldShowEndPanel(this.state));
  }

  private renderStaticStage(elapsedMs: number): void {
    if (!this.stage || !this.bucketRenderer) {
      return;
    }

    const openedKey = [...this.openedBuckets].sort().join(",");
    const hoverKey = this.hoveredBucketId ? `${this.hoveredBucketId}:${Math.round(this.hoverProgress * 24)}` : "";
    const renderKey = `${Math.round(this.stage.width)}x${Math.round(this.stage.height)}:${openedKey}:${hoverKey}`;
    const minIntervalMs = this.hoveredBucketId ? 34 : 140;

    if (renderKey === this.lastBucketRenderKey && elapsedMs - this.lastBucketRenderMs < minIntervalMs) {
      return;
    }

    this.bucketRenderer.update(
      this.stage.width,
      this.stage.height,
      this.openedBuckets,
      elapsedMs,
      this.hoveredBucketId,
      this.hoverProgress,
    );
    this.lastBucketRenderKey = renderKey;
    this.lastBucketRenderMs = elapsedMs;
  }

  private handleGesture(gesture: GestureFrame, width: number, height: number, elapsedMs: number): void {
    if (!this.physics) {
      return;
    }

    this.physics.applyInputForces(gesture.hands, width, height);
    this.audio.handleGesture(gesture, width, height);
    this.handleBucketHover(gesture, width, height, elapsedMs);
  }

  private handleBucketHover(gesture: GestureFrame, width: number, height: number, elapsedMs: number): void {
    if (!this.bucketRenderer || !this.physics) {
      return;
    }

    const target = this.findPointedBucket(gesture, width, height);

    if (!target) {
      this.clearBucketHover();
      return;
    }

    if (this.hoveredBucketId !== target.id) {
      this.hoveredBucketId = target.id;
      this.hoverStartedMs = elapsedMs;
      this.hoverProgress = 0;
    }

    this.hoverProgress = Math.min(1, (elapsedMs - this.hoverStartedMs) / BUCKET_HOVER_RELEASE_MS);
    this.audio.previewBucket(target.id, target.sound, this.hoverProgress, elapsedMs);

    if (this.hoverProgress >= 1) {
      this.openBucket(target);
      this.clearBucketHover();
    }
  }

  private readonly onStagePointerDown = (event: PointerEvent): void => {
    const isControl = event.target instanceof Element && Boolean(event.target.closest("button"));
    if (this.state !== "playing" || !this.bucketRenderer || isControl) {
      return;
    }

    const target = this.bucketRenderer.findBucketAt({ x: event.clientX, y: event.clientY }, this.openedBuckets);
    if (target) {
      this.openBucket(target);
      this.clearBucketHover();
    }
  };

  private findPointedBucket(
    gesture: GestureFrame,
    width: number,
    height: number,
  ): BucketDefinition | undefined {
    if (!this.bucketRenderer) {
      return undefined;
    }

    for (const hand of gesture.hands) {
      const bucket = this.bucketRenderer.findBucketAt(getPointingPoint(hand, width, height), this.openedBuckets);

      if (bucket) {
        return bucket;
      }
    }

    return undefined;
  }

  private clearBucketHover(): void {
    this.hoveredBucketId = undefined;
    this.hoverStartedMs = 0;
    this.hoverProgress = 0;
  }

  private openBucket(bucket: BucketDefinition): void {
    if (!this.physics || !this.bucketRenderer || this.openedBuckets.has(bucket.id)) {
      return;
    }

    const releasePoint = this.bucketRenderer.getBucketReleasePoint(bucket.id);
    this.openedBuckets.add(bucket.id);
    this.physics.releaseBucket(bucket, releasePoint.x, releasePoint.y);
    this.audio.triggerBucket(bucket.sound, this.currentElapsedMs);
    this.updateStatus(`${bucket.label} released. Move one or two hands to play.`, 1_600);
  }

  private beginSettling(timestampMs: number): void {
    if (this.state !== "playing") {
      return;
    }

    this.state = "settling";
    this.settlingStartedMs = timestampMs;
    this.audio.stop();
    this.updateStatus("No hands detected. The jam is settling.");
  }

  private updateInputStatus(inputFrame: InputFrame, gesture: GestureFrame, elapsedMs: number): void {
    if (elapsedMs < this.statusHoldUntilMs || elapsedMs - this.lastInputStatusMs < 700) {
      return;
    }

    const key = `${inputFrame.source}:${gesture.hands.length}:${gesture.twoHand.energy > 0.2}:${gesture.anyPinching}`;

    if (key === this.lastInputStatusKey) {
      return;
    }

    this.lastInputStatusKey = key;
    this.lastInputStatusMs = elapsedMs;

    if (inputFrame.source === "camera" && gesture.hands.length >= 2) {
      this.updateStatus("Camera tracking two hands. Point at buckets or spread for energy.");
      return;
    }

    if (inputFrame.source === "camera" && gesture.hands.length === 1) {
      this.updateStatus("Camera tracking one hand. Point at a bucket to release it.");
      return;
    }

    if (inputFrame.source === "camera") {
      this.updateStatus("Camera ready. Show one or two hands, or use pointer fallback.");
      return;
    }

    this.updateStatus(
      gesture.anyPinching
        ? "Pointer active. Hover over a bucket to release it."
        : "Pointer mode ready. Hover over a bucket to release it.",
    );
  }

  private updateStatus(message: string, holdMs = 0): void {
    this.status.textContent = message;
    if (holdMs > 0) {
      this.statusHoldUntilMs = this.currentElapsedMs + holdMs;
    }
  }
}

function getPointingPoint(hand: NormalizedHand, width: number, height: number): Point {
  const index = hand.landmarks?.[8];

  if (index) {
    return {
      x: index.x * width,
      y: index.y * height,
    };
  }

  return hand.palm;
}

function hasActiveInput(source: InputSource, gesture: GestureFrame): boolean {
  if (gesture.hands.length === 0) {
    return false;
  }

  if (source === "camera") {
    return true;
  }

  return gesture.anyPinching || gesture.averageSpeed > 0.2;
}

function publicAssetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}
