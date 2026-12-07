import { PLAYER, WORLD } from "../constants";
import {
  BLOCKS,
  GOAL_X,
  GROUND_SEGMENTS,
  HAZARDS,
  START_X,
} from "../level";

const runJumpAirTime = (2 * PLAYER.runJumpVelocity) / PLAYER.gravity;
const runJumpReach = PLAYER.runSpeed * runJumpAirTime;
const runJumpHeight =
  (PLAYER.runJumpVelocity * PLAYER.runJumpVelocity) / (2 * PLAYER.gravity);

/** True when x lies on a solid stretch of floor. */
const onGround = (x: number, width: number) =>
  GROUND_SEGMENTS.some(
    (segment) => x >= segment.x && x + width <= segment.x + segment.width,
  );

describe("level layout", () => {
  test("floor segments are ordered, positive and cover the level end to end", () => {
    expect(GROUND_SEGMENTS.length).toBeGreaterThan(1);
    expect(GROUND_SEGMENTS[0].x).toBe(0);

    for (const segment of GROUND_SEGMENTS) {
      expect(segment.width).toBeGreaterThan(0);
    }

    for (let index = 1; index < GROUND_SEGMENTS.length; index += 1) {
      const previous = GROUND_SEGMENTS[index - 1];
      const current = GROUND_SEGMENTS[index];
      expect(current.x).toBeGreaterThan(previous.x + previous.width);
    }

    const last = GROUND_SEGMENTS[GROUND_SEGMENTS.length - 1];
    expect(last.x + last.width).toBe(WORLD.levelLength);
  });

  test("every pit is narrower than a running jump", () => {
    for (let index = 1; index < GROUND_SEGMENTS.length; index += 1) {
      const previous = GROUND_SEGMENTS[index - 1];
      const current = GROUND_SEGMENTS[index];
      const pit = current.x - (previous.x + previous.width);

      expect(pit).toBeGreaterThan(0);
      // The player takes off with their right foot on the edge and has to
      // reach the far side, so the gap plus their body must fit the jump.
      expect(pit + PLAYER.width).toBeLessThan(runJumpReach);
    }
  });

  test("blocks sit above the floor with sane dimensions", () => {
    for (const block of BLOCKS) {
      expect(block.width).toBeGreaterThan(0);
      expect(block.height).toBeGreaterThan(0);
      expect(block.top).toBeGreaterThanOrEqual(block.height);
      expect(block.x).toBeGreaterThan(0);
      expect(block.x + block.width).toBeLessThan(GOAL_X);
      expect(block.top).toBeLessThan(runJumpHeight);
      expect(onGround(block.x, block.width)).toBe(true);
    }
  });

  test("pipes are solid from the floor up, ledges float", () => {
    for (const block of BLOCKS) {
      if (block.kind === "pipe") {
        expect(block.top).toBe(block.height);
      } else {
        expect(block.top).toBeGreaterThan(block.height);
      }
    }
  });

  test("hazards rest on the floor, before the goal", () => {
    expect(HAZARDS.length).toBeGreaterThan(0);

    for (const hazard of HAZARDS) {
      expect(hazard.width).toBeGreaterThan(0);
      expect(hazard.height).toBeGreaterThan(0);
      expect(hazard.x).toBeGreaterThan(0);
      expect(hazard.x + hazard.width).toBeLessThan(GOAL_X);
      expect(onGround(hazard.x, hazard.width)).toBe(true);
    }
  });

  test("the start and the goal are reachable and clear of hazards", () => {
    expect(START_X).toBeGreaterThan(0);
    expect(START_X).toBeLessThan(GOAL_X);
    expect(onGround(START_X, PLAYER.width)).toBe(true);

    for (const hazard of HAZARDS) {
      const overlapsStart =
        START_X < hazard.x + hazard.width &&
        START_X + PLAYER.width > hazard.x;
      expect(overlapsStart).toBe(false);
    }

    expect(GOAL_X).toBeGreaterThan(HAZARDS[HAZARDS.length - 1].x);
    expect(GOAL_X).toBeLessThanOrEqual(WORLD.levelLength - PLAYER.width);
    expect(onGround(GOAL_X - PLAYER.width, PLAYER.width)).toBe(true);
  });
});
