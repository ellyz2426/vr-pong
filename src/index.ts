import {
  World,
  Color,
  AmbientLight,
  PointLight,
  Fog,
} from "@iwsdk/core";
import { createTunnel, TUNNEL_CENTER_Y, TUNNEL_DEPTH, TUNNEL_FAR_Z } from "./tunnel";
import { BallTag, BallSystem, createBallMesh } from "./ball";
import { PlayerPaddleTag, PlayerPaddleSystem, createPlayerPaddleMesh } from "./paddle";
import { AIPaddleTag, AIPaddleSystem, createAIPaddleMesh } from "./ai";
import { ScoreTag, ScoreSystem, createScoreboard } from "./scoring";

const container = document.getElementById("scene-container") as HTMLDivElement;

World.create(container, {
  xr: {
    sessionMode: "immersive-vr" as any,
    referenceSpace: "local-floor" as any,
    features: {},
  },
  features: {
    grabbing: false,
    locomotion: false,
    physics: false,
  },
  render: {
    defaultLighting: false,
  },
}).then((world) => {
  const scene = world.scene;

  // Dark background
  scene.background = new Color(0x000a14);
  scene.fog = new Fog(0x000a14, 4, 8);

  // Ambient light (low)
  const ambient = new AmbientLight(0x003344, 0.5);
  scene.add(ambient);

  // Point light in the middle of the tunnel
  const pointLight = new PointLight(0x00cccc, 2, 8);
  pointLight.position.set(0, TUNNEL_CENTER_Y, -TUNNEL_DEPTH / 2);
  scene.add(pointLight);

  // Second point light near player
  const pointLight2 = new PointLight(0x004466, 1, 5);
  pointLight2.position.set(0, TUNNEL_CENTER_Y, -0.5);
  scene.add(pointLight2);

  // --- Tunnel ---
  const tunnel = createTunnel();
  scene.add(tunnel);

  // --- Ball ---
  const ballMesh = createBallMesh();
  ballMesh.position.set(0, TUNNEL_CENTER_Y, -TUNNEL_DEPTH / 2 + 0.5);
  const ballEntity = world.createTransformEntity(ballMesh);
  ballEntity.addComponent(BallTag, {
    vx: 0,
    vy: 0,
    vz: -3.0,
    active: false,
    pauseTimer: 2.0,
  });

  // --- Player Paddle ---
  const playerPaddleMesh = createPlayerPaddleMesh();
  const playerPaddleEntity = world.createTransformEntity(playerPaddleMesh);
  playerPaddleEntity.addComponent(PlayerPaddleTag, {});

  // --- AI Paddle ---
  const aiPaddleMesh = createAIPaddleMesh();
  const aiPaddleEntity = world.createTransformEntity(aiPaddleMesh);
  aiPaddleEntity.addComponent(AIPaddleTag, { difficulty: "medium" });

  // --- Scoreboard (added directly to scene, not via ECS entity for the visual) ---
  const { group: scoreboardGroup, updateScore } = createScoreboard();
  scene.add(scoreboardGroup);

  // Score entity for ECS tracking
  const scoreEntity = world.createTransformEntity(ballMesh.clone()); // dummy mesh
  scoreEntity.object3D!.visible = false;
  scoreEntity.addComponent(ScoreTag, { playerScore: 0, aiScore: 0 });

  // --- Register Systems ---
  world.registerSystem(PlayerPaddleSystem);
  world.registerSystem(AIPaddleSystem);
  world.registerSystem(BallSystem);
  world.registerSystem(ScoreSystem);

  // --- Wire up systems ---
  setTimeout(() => {
    const ballSystem = world.getSystem(BallSystem);
    const aiSystem = world.getSystem(AIPaddleSystem);
    const scoreSystem = world.getSystem(ScoreSystem);

    if (ballSystem) {
      ballSystem.setPaddles(playerPaddleMesh, aiPaddleMesh);
      ballSystem.setScoreCallback((scorer: "player" | "ai") => {
        if (!scoreSystem) return;
        if (scorer === "player") {
          scoreSystem.addPlayerScore();
        } else {
          scoreSystem.addAIScore();
        }
      });
    }

    if (aiSystem) {
      aiSystem.setBallRef(ballMesh);
    }

    if (scoreSystem) {
      scoreSystem.setUpdateFn(updateScore);
    }
  }, 100);
});
