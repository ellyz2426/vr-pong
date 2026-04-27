import {
  createComponent,
  createSystem,
  Types,
  Mesh,
  PlaneGeometry,
  MeshBasicMaterial,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  BoxGeometry,
  AdditiveBlending,
} from "@iwsdk/core";
import { TUNNEL_CENTER_Y, TUNNEL_MAX_Y, TUNNEL_DEPTH, TUNNEL_WIDTH } from "./tunnel";

export const ScoreTag = createComponent("ScoreTag", {
  playerScore: { type: Types.Int32, default: 0 },
  aiScore: { type: Types.Int32, default: 0 },
});

export function createScoreboard(): { group: Group; updateScore: (p: number, a: number) => void } {
  const group = new Group();

  // Position above the tunnel, facing the player
  group.position.set(0, TUNNEL_MAX_Y + 0.2, -0.5);

  // Background panel
  const bgGeo = new PlaneGeometry(0.7, 0.18);
  const bgMat = new MeshBasicMaterial({
    color: new Color(0x001520),
    transparent: true,
    opacity: 0.9,
    side: DoubleSide,
  });
  const bg = new Mesh(bgGeo, bgMat);
  group.add(bg);

  // Border using thin boxes
  const borderColor = new Color(0x00cccc);
  const borderMat = new MeshBasicMaterial({
    color: borderColor,
    transparent: true,
    opacity: 0.8,
    blending: AdditiveBlending,
  });
  // Top border
  const tb = new Mesh(new BoxGeometry(0.72, 0.005, 0.005), borderMat);
  tb.position.y = 0.09;
  group.add(tb);
  // Bottom border
  const bb = new Mesh(new BoxGeometry(0.72, 0.005, 0.005), borderMat);
  bb.position.y = -0.09;
  group.add(bb);
  // Left border
  const lb = new Mesh(new BoxGeometry(0.005, 0.18, 0.005), borderMat);
  lb.position.x = -0.35;
  group.add(lb);
  // Right border
  const rb = new Mesh(new BoxGeometry(0.005, 0.18, 0.005), borderMat);
  rb.position.x = 0.35;
  group.add(rb);

  // Canvas for text
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const texture = new CanvasTexture(canvas);

  const textGeo = new PlaneGeometry(0.65, 0.16);
  const textMat = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  });
  const textMesh = new Mesh(textGeo, textMat);
  textMesh.position.z = 0.001; // slightly in front of bg
  group.add(textMesh);

  function renderText(playerScore: number, aiScore: number) {
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Score text
    ctx.fillStyle = "#00ffff";
    ctx.font = "bold 56px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`YOU ${playerScore} : ${aiScore} AI`, canvas.width / 2, canvas.height / 2);

    texture.needsUpdate = true;
  }

  renderText(0, 0);

  return { group, updateScore: renderText };
}

export class ScoreSystem extends createSystem({
  scores: { required: [ScoreTag] },
}) {
  private updateFn: ((p: number, a: number) => void) | null = null;

  setUpdateFn(fn: (p: number, a: number) => void) {
    this.updateFn = fn;
  }

  refreshDisplay() {
    for (const entity of this.queries.scores.entities) {
      const p = entity.getValue(ScoreTag, "playerScore");
      const a = entity.getValue(ScoreTag, "aiScore");
      if (this.updateFn) this.updateFn(p, a);
    }
  }

  addPlayerScore() {
    for (const entity of this.queries.scores.entities) {
      const current = entity.getValue(ScoreTag, "playerScore");
      entity.setValue(ScoreTag, "playerScore", current + 1);
    }
    this.refreshDisplay();
  }

  addAIScore() {
    for (const entity of this.queries.scores.entities) {
      const current = entity.getValue(ScoreTag, "aiScore");
      entity.setValue(ScoreTag, "aiScore", current + 1);
    }
    this.refreshDisplay();
  }
}
