export type Direction = "up" | "down" | "left" | "right";

export type FaceButton = "A" | "B";

export type GameStatus = "playing" | "gameover" | "clear";

export type PlayerPose = "idle" | "walk" | "run" | "jump" | "crouch";

/** Axis aligned box used for every collision test. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlayerSnapshot {
  x: number;
  y: number;
  facing: 1 | -1;
  pose: PlayerPose;
  walkPhase: number;
}

/** Immutable frame handed to the view layer. */
export interface GameSnapshot {
  status: GameStatus;
  player: PlayerSnapshot;
  cameraX: number;
  distance: number;
  elapsed: number;
  best: number;
  viewWidth: number;
  viewHeight: number;
}
