import { WORLD } from "./constants";

export type BlockKind = "brick" | "pipe" | "platform";

/** A solid stretch of floor. The gaps between segments are the pits. */
export interface GroundSegment {
  x: number;
  width: number;
}

/** A solid block. `top` is the height above the floor, `height` its own thickness. */
export interface Block {
  x: number;
  width: number;
  top: number;
  height: number;
  kind: BlockKind;
}

/** A deadly hazard sitting on the floor. */
export interface Hazard {
  x: number;
  width: number;
  height: number;
}

/**
 * The course is laid out so that every obstacle is spaced further apart than
 * a running jump (about 165 units) can cover, which keeps every leap fair.
 */
export const GROUND_SEGMENTS: GroundSegment[] = [
  { x: 0, width: 620 },
  { x: 690, width: 410 },
  { x: 1170, width: 730 },
  { x: 1970, width: 830 },
];

export const BLOCKS: Block[] = [
  // First stretch: two low bricks to hop on, then the first pit.
  { x: 180, width: 84, top: 56, height: 18, kind: "brick" },
  { x: 380, width: 90, top: 104, height: 18, kind: "brick" },
  // Second stretch: a pipe to clear, a plank to run under, then a pit.
  { x: 760, width: 52, top: 52, height: 52, kind: "pipe" },
  { x: 900, width: 92, top: 64, height: 18, kind: "platform" },
  // Third stretch: a tall pipe, a brick ledge, a plank and spikes.
  { x: 1250, width: 52, top: 60, height: 60, kind: "pipe" },
  { x: 1400, width: 110, top: 72, height: 18, kind: "brick" },
  { x: 1700, width: 88, top: 72, height: 18, kind: "platform" },
  // Last stretch: a high pipe, a brick ledge, spikes and the flag.
  { x: 2050, width: 52, top: 76, height: 76, kind: "pipe" },
  { x: 2150, width: 100, top: 64, height: 18, kind: "brick" },
];

export const HAZARDS: Hazard[] = [
  { x: 1600, width: 40, height: 16 },
  { x: 2400, width: 40, height: 16 },
];

export const START_X = 60;

export const GOAL_X = WORLD.levelLength - 100;
