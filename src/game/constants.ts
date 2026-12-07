/** Character physics, expressed in world units per second. */
export const PLAYER = {
  width: 20,
  height: 32,
  walkSpeed: 150,
  runSpeed: 240,
  acceleration: 1500,
  friction: 2000,
  gravity: 2100,
  jumpVelocity: 660,
  runJumpVelocity: 720,
  maxFallSpeed: 1100,
  coyoteTime: 0.09,
  jumpBufferTime: 0.12,
  crouchSpeedFactor: 0.45,
} as const;

/** World layout and camera tuning. */
export const WORLD = {
  levelLength: 2800,
  groundThickness: 40,
  cameraAnchor: 0.35,
  unitsPerMeter: 20,
  pitDepth: 140,
} as const;
