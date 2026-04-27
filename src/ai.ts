import {
  createComponent,
  createSystem,
  Types,
  Mesh,
  BoxGeometry,
  MeshBasicMaterial,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  Color,
  Vector3,
  AdditiveBlending,
  Object3D,
} from "@iwsdk/core";
import {
  TUNNEL_MIN_X,
  TUNNEL_MAX_X,
  TUNNEL_MIN_Y,
  TUNNEL_MAX_Y,
  TUNNEL_FAR_Z,
  TUNNEL_CENTER_Y,
} from "./tunnel";
import { PADDLE_SIZE } from "./paddle";

const PADDLE_HALF = PADDLE_SIZE / 2;
const PADDLE_THICKNESS = 0.02;

export type Difficulty = "easy" | "medium" | "hard";

interface DifficultyParams {
  lerpFactor: number;
  randomOffset: number;
  reactionDelay: number;
}

const DIFFICULTY_MAP: Record<Difficulty, DifficultyParams> = {
  easy: { lerpFactor: 0.02, randomOffset: 0.15, reactionDelay: 0.3 },
  medium: { lerpFactor: 0.05, randomOffset: 0.06, reactionDelay: 0.1 },
  hard: { lerpFactor: 0.1, randomOffset: 0.02, reactionDelay: 0.03 },
};

export const AIPaddleTag = createComponent("AIPaddleTag", {
  difficulty: { type: Types.String, default: "medium" },
});

export function createAIPaddleMesh(): Mesh {
  const geo = new BoxGeometry(PADDLE_SIZE, PADDLE_SIZE, PADDLE_THICKNESS);
  const mat = new MeshBasicMaterial({
    color: new Color(0xff3366),
    transparent: true,
    opacity: 0.15,
    blending: AdditiveBlending,
  });
  const paddle = new Mesh(geo, mat);

  // Glowing edges
  const edgesGeo = new EdgesGeometry(geo);
  const edgesMat = new LineBasicMaterial({
    color: new Color(0xff3366),
    transparent: true,
    opacity: 0.9,
    blending: AdditiveBlending,
  });
  const edges = new LineSegments(edgesGeo, edgesMat);
  paddle.add(edges);

  paddle.position.set(0, TUNNEL_CENTER_Y, TUNNEL_FAR_Z);

  return paddle;
}

export class AIPaddleSystem extends createSystem({
  aiPaddles: { required: [AIPaddleTag] },
}) {
  private targetX = 0;
  private targetY = TUNNEL_CENTER_Y;
  private ballRef: Object3D | null = null;
  private offsetX = 0;
  private offsetY = 0;
  private offsetTimer = 0;

  setBallRef(ball: Object3D) {
    this.ballRef = ball;
  }

  update(delta: number) {
    for (const entity of this.queries.aiPaddles.entities) {
      const obj = entity.object3D;
      if (!obj) continue;

      const diffStr = entity.getValue(AIPaddleTag, "difficulty") as Difficulty;
      const params = DIFFICULTY_MAP[diffStr] || DIFFICULTY_MAP.medium;

      // Update random offset periodically
      this.offsetTimer -= delta;
      if (this.offsetTimer <= 0) {
        this.offsetX = (Math.random() - 0.5) * 2 * params.randomOffset;
        this.offsetY = (Math.random() - 0.5) * 2 * params.randomOffset;
        this.offsetTimer = 0.2 + Math.random() * 0.3;
      }

      if (this.ballRef) {
        this.targetX = this.ballRef.position.x + this.offsetX;
        this.targetY = this.ballRef.position.y + this.offsetY;
      }

      // Clamp target
      this.targetX = Math.max(
        TUNNEL_MIN_X + PADDLE_HALF,
        Math.min(TUNNEL_MAX_X - PADDLE_HALF, this.targetX)
      );
      this.targetY = Math.max(
        TUNNEL_MIN_Y + PADDLE_HALF,
        Math.min(TUNNEL_MAX_Y - PADDLE_HALF, this.targetY)
      );

      // Lerp toward target
      const lerpAmt = 1 - Math.pow(1 - params.lerpFactor, delta * 60);
      obj.position.x += (this.targetX - obj.position.x) * lerpAmt;
      obj.position.y += (this.targetY - obj.position.y) * lerpAmt;
      obj.position.z = TUNNEL_FAR_Z;
    }
  }
}
