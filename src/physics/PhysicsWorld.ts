import { Body, Bodies, Composite, Engine, Events, type IEventCollision } from "matter-js";
import { stageConfig, SETTLED_SPEED_THRESHOLD } from "../app/config";
import type { BucketDefinition } from "../content/buckets";
import { getDecorativeSurfaces, type DecorativeSurface } from "../content/decorations";
import type { NormalizedHand } from "../input/InputTypes";
import { applyHandForces } from "./HandForces";
import { createShapeBody, type PhysicsShape } from "./ShapeBodies";

type CollisionHandler = (speed: number) => void;

export class PhysicsWorld {
  private readonly engine = Engine.create();
  private readonly shapes: PhysicsShape[] = [];
  private readonly collisionHandler: CollisionHandler;
  private walls: Body[] = [];
  private decorativeBodies: Body[] = [];
  private readonly lastBounceBoostById = new Map<string, number>();
  private width = 1;
  private height = 1;
  private nextShapeId = 0;
  private elapsedMs = 0;

  constructor(collisionHandler: CollisionHandler) {
    this.collisionHandler = collisionHandler;
    this.engine.gravity.y = stageConfig.gravityNormal;
    Events.on(this.engine, "collisionStart", (event) => this.onCollision(event));
  }

  resize(width: number, height: number): void {
    if (Math.abs(width - this.width) < 1 && Math.abs(height - this.height) < 1) {
      return;
    }

    this.width = width;
    this.height = height;

    if (this.walls.length > 0 || this.decorativeBodies.length > 0) {
      Composite.remove(this.engine.world, [...this.walls, ...this.decorativeBodies]);
    }

    const thickness = 90;
    this.walls = [
      Bodies.rectangle(width / 2, height + thickness / 2, width + thickness * 2, thickness, {
        isStatic: true,
      }),
      Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 2, { isStatic: true }),
      Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 2, {
        isStatic: true,
      }),
      Bodies.rectangle(width / 2, -thickness / 2, width + thickness * 2, thickness, {
        isStatic: true,
      }),
    ];

    this.decorativeBodies = getDecorativeSurfaces(width, height)
      .filter((surface) => surface.collider)
      .map((surface) => createDecorativeBody(surface));

    Composite.add(this.engine.world, [...this.walls, ...this.decorativeBodies]);
  }

  step(deltaMs: number, settling: boolean): void {
    this.elapsedMs += deltaMs;
    this.engine.gravity.y = settling ? stageConfig.gravitySettling : stageConfig.gravityNormal;
    this.updateShapeEnergy(settling);
    Engine.update(this.engine, Math.min(deltaMs, 33.34));
  }

  applyInputForces(hands: NormalizedHand[], width: number, height: number): void {
    this.shapes.forEach((shape) => applyHandForces(shape.body, hands, width, height));
  }

  releaseBucket(bucket: BucketDefinition, x: number, y: number): PhysicsShape[] {
    const released: PhysicsShape[] = [];

    bucket.shapes.forEach((spec, specIndex) => {
      const copies = spec.copies ?? 4;

      for (let copy = 0; copy < copies; copy += 1) {
        if (this.shapes.length >= stageConfig.bodyLimit) {
          break;
        }

        const middleCopy = (copies - 1) / 2;
        const offsetX = (copy - middleCopy) * 24 + (specIndex - 2) * 8;
        const offsetY = copy * -5 + specIndex * -4;
        const body = createShapeBody(spec, x + offsetX, y + offsetY);
        const angle = spec.rotation ?? (copy - middleCopy) * 0.28;
        Body.setAngle(body, angle);
        Body.setVelocity(body, {
          x: (copy - middleCopy) * 1.25,
          y: 1.6 + specIndex * 0.22 + copy * 0.14,
        });
        Body.setAngularVelocity(body, (copy - middleCopy) * 0.09);

        const shape: PhysicsShape = {
          id: `${bucket.id}-${this.nextShapeId}`,
          bucketId: bucket.id,
          spec,
          body,
        };

        this.nextShapeId += 1;
        this.shapes.push(shape);
        released.push(shape);
        Composite.add(this.engine.world, body);
      }
    });

    return released;
  }

  getShapes(): PhysicsShape[] {
    return this.shapes;
  }

  areBodiesSettled(): boolean {
    if (this.shapes.length === 0) {
      return true;
    }

    const activeBodies = this.shapes.filter((shape) => shape.body.position.y < this.height - 24);
    const averageSpeed =
      this.shapes.reduce((sum, shape) => sum + shape.body.speed, 0) / this.shapes.length;

    return activeBodies.length === 0 || averageSpeed < SETTLED_SPEED_THRESHOLD;
  }

  clear(): void {
    this.shapes.forEach((shape) => Composite.remove(this.engine.world, shape.body));
    this.shapes.length = 0;
    this.lastBounceBoostById.clear();
    this.nextShapeId = 0;
  }

  private updateShapeEnergy(settling: boolean): void {
    this.shapes.forEach((shape) => {
      shape.body.restitution = settling ? 0.18 : 0.96;
      shape.body.frictionAir = settling ? 0.055 : 0.003;
      shape.body.friction = settling ? 0.16 : 0.01;

      if (!settling) {
        this.keepShapeBouncy(shape);
      }
    });
  }

  private keepShapeBouncy(shape: PhysicsShape): void {
    const body = shape.body;

    if (body.position.y < this.height - 170 || body.speed > 2.4) {
      return;
    }

    const lastBoostMs = this.lastBounceBoostById.get(shape.id) ?? -Infinity;

    if (this.elapsedMs - lastBoostMs < 520) {
      return;
    }

    const direction = shape.id.length % 2 === 0 ? 1 : -1;
    Body.setVelocity(body, {
      x: Math.max(-7, Math.min(7, body.velocity.x + direction * 1.15)),
      y: Math.min(body.velocity.y, -7.4),
    });
    Body.setAngularVelocity(body, body.angularVelocity + direction * 0.08);
    this.lastBounceBoostById.set(shape.id, this.elapsedMs);
  }

  private onCollision(event: IEventCollision<Engine>): void {
    const maxSpeed = event.pairs.reduce((max, pair) => {
      const speed = Math.max(pair.bodyA.speed, pair.bodyB.speed);
      return Math.max(max, speed);
    }, 0);

    if (maxSpeed > 3.2) {
      this.collisionHandler(maxSpeed);
    }
  }
}

function createDecorativeBody(surface: DecorativeSurface): Body {
  const options = {
    isStatic: true,
    restitution: 1,
    friction: 0.02,
  };

  let body: Body;

  switch (surface.kind) {
    case "circle":
      body = Bodies.circle(surface.x, surface.y, surface.radius ?? 40, options);
      break;
    case "triangle":
      body = Bodies.polygon(
        surface.x,
        surface.y,
        3,
        Math.max(surface.width ?? 80, surface.height ?? 80) / 2,
        options,
      );
      break;
    case "capsule":
      body = Bodies.rectangle(surface.x, surface.y, surface.width ?? 120, surface.height ?? 28, {
        ...options,
        chamfer: { radius: (surface.height ?? 28) / 2 },
      });
      break;
    case "rectangle":
      body = Bodies.rectangle(surface.x, surface.y, surface.width ?? 120, surface.height ?? 60, {
        ...options,
        chamfer: { radius: 10 },
      });
      break;
  }

  Body.setAngle(body, surface.rotation ?? 0);
  return body;
}
