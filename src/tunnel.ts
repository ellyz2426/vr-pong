import {
  Group,
  LineSegments,
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  MeshBasicMaterial,
  Mesh,
  PlaneGeometry,
  DoubleSide,
  AdditiveBlending,
  Color,
} from "@iwsdk/core";

// Tunnel dimensions
export const TUNNEL_WIDTH = 1.2;
export const TUNNEL_HEIGHT = 1.2;
export const TUNNEL_DEPTH = 5.0;
export const TUNNEL_CENTER_Y = 1.2; // comfortable standing VR height

// Derived bounds (centered at x=0, y=TUNNEL_CENTER_Y)
export const TUNNEL_MIN_X = -TUNNEL_WIDTH / 2;
export const TUNNEL_MAX_X = TUNNEL_WIDTH / 2;
export const TUNNEL_MIN_Y = TUNNEL_CENTER_Y - TUNNEL_HEIGHT / 2;
export const TUNNEL_MAX_Y = TUNNEL_CENTER_Y + TUNNEL_HEIGHT / 2;
export const TUNNEL_NEAR_Z = 0; // player goal plane
export const TUNNEL_FAR_Z = -TUNNEL_DEPTH; // AI goal plane

const GRID_COLOR = new Color(0x00cccc);
const EDGE_COLOR = new Color(0x00ffff);
const WALL_COLOR = new Color(0x001a1a);

export function createTunnel(): Group {
  const group = new Group();

  // --- Dark semi-transparent wall panels ---
  const wallMat = new MeshBasicMaterial({
    color: WALL_COLOR,
    transparent: true,
    opacity: 0.3,
    side: DoubleSide,
  });

  // Floor
  const floor = new Mesh(new PlaneGeometry(TUNNEL_WIDTH, TUNNEL_DEPTH), wallMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, TUNNEL_MIN_Y, -TUNNEL_DEPTH / 2);
  group.add(floor);

  // Ceiling
  const ceiling = new Mesh(new PlaneGeometry(TUNNEL_WIDTH, TUNNEL_DEPTH), wallMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, TUNNEL_MAX_Y, -TUNNEL_DEPTH / 2);
  group.add(ceiling);

  // Left wall
  const leftWall = new Mesh(new PlaneGeometry(TUNNEL_DEPTH, TUNNEL_HEIGHT), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(TUNNEL_MIN_X, TUNNEL_CENTER_Y, -TUNNEL_DEPTH / 2);
  group.add(leftWall);

  // Right wall
  const rightWall = new Mesh(new PlaneGeometry(TUNNEL_DEPTH, TUNNEL_HEIGHT), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(TUNNEL_MAX_X, TUNNEL_CENTER_Y, -TUNNEL_DEPTH / 2);
  group.add(rightWall);

  // --- Grid lines on walls ---
  const gridLines = createGridLines();
  group.add(gridLines);

  // --- Bright edge lines ---
  const edges = createEdgeLines();
  group.add(edges);

  return group;
}

function createGridLines(): LineSegments {
  const positions: number[] = [];
  const gridSpacing = 0.2;

  // Floor grid lines (along Z)
  for (let x = TUNNEL_MIN_X; x <= TUNNEL_MAX_X + 0.001; x += gridSpacing) {
    positions.push(x, TUNNEL_MIN_Y + 0.001, TUNNEL_NEAR_Z);
    positions.push(x, TUNNEL_MIN_Y + 0.001, TUNNEL_FAR_Z);
  }
  // Floor grid lines (along X)
  for (let z = TUNNEL_FAR_Z; z <= TUNNEL_NEAR_Z + 0.001; z += gridSpacing) {
    positions.push(TUNNEL_MIN_X, TUNNEL_MIN_Y + 0.001, z);
    positions.push(TUNNEL_MAX_X, TUNNEL_MIN_Y + 0.001, z);
  }

  // Ceiling grid lines (along Z)
  for (let x = TUNNEL_MIN_X; x <= TUNNEL_MAX_X + 0.001; x += gridSpacing) {
    positions.push(x, TUNNEL_MAX_Y - 0.001, TUNNEL_NEAR_Z);
    positions.push(x, TUNNEL_MAX_Y - 0.001, TUNNEL_FAR_Z);
  }
  for (let z = TUNNEL_FAR_Z; z <= TUNNEL_NEAR_Z + 0.001; z += gridSpacing) {
    positions.push(TUNNEL_MIN_X, TUNNEL_MAX_Y - 0.001, z);
    positions.push(TUNNEL_MAX_X, TUNNEL_MAX_Y - 0.001, z);
  }

  // Left wall grid lines
  for (let y = TUNNEL_MIN_Y; y <= TUNNEL_MAX_Y + 0.001; y += gridSpacing) {
    positions.push(TUNNEL_MIN_X + 0.001, y, TUNNEL_NEAR_Z);
    positions.push(TUNNEL_MIN_X + 0.001, y, TUNNEL_FAR_Z);
  }
  for (let z = TUNNEL_FAR_Z; z <= TUNNEL_NEAR_Z + 0.001; z += gridSpacing) {
    positions.push(TUNNEL_MIN_X + 0.001, TUNNEL_MIN_Y, z);
    positions.push(TUNNEL_MIN_X + 0.001, TUNNEL_MAX_Y, z);
  }

  // Right wall grid lines
  for (let y = TUNNEL_MIN_Y; y <= TUNNEL_MAX_Y + 0.001; y += gridSpacing) {
    positions.push(TUNNEL_MAX_X - 0.001, y, TUNNEL_NEAR_Z);
    positions.push(TUNNEL_MAX_X - 0.001, y, TUNNEL_FAR_Z);
  }
  for (let z = TUNNEL_FAR_Z; z <= TUNNEL_NEAR_Z + 0.001; z += gridSpacing) {
    positions.push(TUNNEL_MAX_X - 0.001, TUNNEL_MIN_Y, z);
    positions.push(TUNNEL_MAX_X - 0.001, TUNNEL_MAX_Y, z);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));

  const material = new LineBasicMaterial({
    color: GRID_COLOR,
    transparent: true,
    opacity: 0.15,
    blending: AdditiveBlending,
  });

  return new LineSegments(geometry, material);
}

function createEdgeLines(): LineSegments {
  const positions: number[] = [];
  const hw = TUNNEL_WIDTH / 2;
  const hh = TUNNEL_HEIGHT / 2;
  const cy = TUNNEL_CENTER_Y;

  // 4 long edges along the tunnel
  const corners = [
    [-hw, cy - hh],
    [hw, cy - hh],
    [hw, cy + hh],
    [-hw, cy + hh],
  ];
  for (const [x, y] of corners) {
    positions.push(x, y, TUNNEL_NEAR_Z);
    positions.push(x, y, TUNNEL_FAR_Z);
  }

  // Near face rectangle
  positions.push(-hw, cy - hh, TUNNEL_NEAR_Z, hw, cy - hh, TUNNEL_NEAR_Z);
  positions.push(hw, cy - hh, TUNNEL_NEAR_Z, hw, cy + hh, TUNNEL_NEAR_Z);
  positions.push(hw, cy + hh, TUNNEL_NEAR_Z, -hw, cy + hh, TUNNEL_NEAR_Z);
  positions.push(-hw, cy + hh, TUNNEL_NEAR_Z, -hw, cy - hh, TUNNEL_NEAR_Z);

  // Far face rectangle
  positions.push(-hw, cy - hh, TUNNEL_FAR_Z, hw, cy - hh, TUNNEL_FAR_Z);
  positions.push(hw, cy - hh, TUNNEL_FAR_Z, hw, cy + hh, TUNNEL_FAR_Z);
  positions.push(hw, cy + hh, TUNNEL_FAR_Z, -hw, cy + hh, TUNNEL_FAR_Z);
  positions.push(-hw, cy + hh, TUNNEL_FAR_Z, -hw, cy - hh, TUNNEL_FAR_Z);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));

  const material = new LineBasicMaterial({
    color: EDGE_COLOR,
    transparent: true,
    opacity: 0.9,
    blending: AdditiveBlending,
    linewidth: 2,
  });

  return new LineSegments(geometry, material);
}
