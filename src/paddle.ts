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
} from "@iwsdk/core";
import {
  TUNNEL_MIN_X,
  TUNNEL_MAX_X,
  TUNNEL_MIN_Y,
  TUNNEL_MAX_Y,
  TUNNEL_NEAR_Z,
  TUNNEL_CENTER_Y,
  TUNNEL_WIDTH,
  TUNNEL_HEIGHT,
} from "./tunnel";

export const PADDLE_SIZE = 0.3;
const PADDLE_HALF = PADDLE_SIZE / 2;
const PADDLE_THICKNESS = 0.02;

export const PlayerPaddleTag = createComponent("PlayerPaddleTag", {});

export function createPlayerPaddleMesh(): Mesh {
  const geo = new BoxGeometry(PADDLE_SIZE, PADDLE_SIZE, PADDLE_THICKNESS);
  const mat = new MeshBasicMaterial({
    color: new Color(0x00ffff),
    transparent: true,
    opacity: 0.15,
    blending: AdditiveBlending,
  });
  const paddle = new Mesh(geo, mat);

  // Glowing edges
  const edgesGeo = new EdgesGeometry(geo);
  const edgesMat = new LineBasicMaterial({
    color: new Color(0x00ffff),
    transparent: true,
    opacity: 0.9,
    blending: AdditiveBlending,
  });
  const edges = new LineSegments(edgesGeo, edgesMat);
  paddle.add(edges);

  // Starting position: center of player goal plane, slightly into tunnel
  paddle.position.set(0, TUNNEL_CENTER_Y, TUNNEL_NEAR_Z - 0.05);

  return paddle;
}

export class PlayerPaddleSystem extends createSystem({
  paddles: { required: [PlayerPaddleTag] },
}) {
  private controllerPos = new Vector3();

  update(delta: number) {
    for (const entity of this.queries.paddles.entities) {
      const obj = entity.object3D;
      if (!obj) continue;

      // Track right controller/grip position
      const gripSpace = this.player?.gripSpaces?.right;
      if (gripSpace) {
        gripSpace.getWorldPosition(this.controllerPos);

        // Project onto the goal plane (z = TUNNEL_NEAR_Z)
        let px = this.controllerPos.x;
        let py = this.controllerPos.y;

        // Clamp within the play area
        px = Math.max(TUNNEL_MIN_X + PADDLE_HALF, Math.min(TUNNEL_MAX_X - PADDLE_HALF, px));
        py = Math.max(TUNNEL_MIN_Y + PADDLE_HALF, Math.min(TUNNEL_MAX_Y - PADDLE_HALF, py));

        obj.position.x = px;
        obj.position.y = py;
        obj.position.z = TUNNEL_NEAR_Z - 0.05;
      }
    }
  }
}
