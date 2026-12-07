import { createGameEngine, type GameEngine } from "../engine";
import { PLAYER, WORLD } from "../constants";
import { BLOCKS, GOAL_X, GROUND_SEGMENTS, HAZARDS, START_X } from "../level";
import type { GameSnapshot } from "../types";

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 600;
const GROUND_Y = VIEW_HEIGHT - WORLD.groundThickness;
/** Top of a character standing on the floor. */
const FLOOR_Y = GROUND_Y - PLAYER.height;
const DT = 1 / 60;

/** Brick at x=380: it sits `top` units above the floor. */
const HIGH_BRICK = BLOCKS[1];
const LOW_BRICK = BLOCKS[0];
const FIRST_PIPE = BLOCKS.find((block) => block.kind === "pipe")!;

const snap = (engine: GameEngine): GameSnapshot => engine.getSnapshot();

function createEngine(width = VIEW_WIDTH, height = VIEW_HEIGHT): GameEngine {
  const engine = createGameEngine();
  engine.setViewport(width, height);
  return engine;
}

function stepFrames(engine: GameEngine, frames: number, dt = DT) {
  for (let frame = 0; frame < frames; frame += 1) {
    engine.update(dt);
  }
}

/** Advances the engine one frame at a time until `predicate` becomes true. */
function stepUntil(
  engine: GameEngine,
  predicate: () => boolean,
  maxFrames = 600,
): boolean {
  for (let frame = 0; frame < maxFrames; frame += 1) {
    if (predicate()) return true;
    engine.update(DT);
  }
  return predicate();
}

/** Holds right + B and clears the first pit, stopping the moment the player lands. */
function crossFirstPit(engine: GameEngine) {
  engine.setDirection("right", true);
  engine.setFaceButton("B", true);
  expect(
    stepUntil(
      engine,
      () => snap(engine).player.x + PLAYER.width >= 620 - 70,
      600,
    ),
  ).toBe(true);
  engine.setFaceButton("A", true);
  expect(
    stepUntil(
      engine,
      () => snap(engine).player.pose !== "jump" && snap(engine).player.x > 690,
      300,
    ),
  ).toBe(true);
}

type Threat = { x: number; lead: number };

/**
 * Obstacles that must be jumped while running right. Pits are approached a bit
 * earlier than pipes so the player lands with room to jump again.
 */
function buildThreats(jumpHazards: boolean): Threat[] {
  const pits = GROUND_SEGMENTS.slice(0, -1).map((segment) => ({
    x: segment.x + segment.width,
    lead: 70,
  }));
  const pipes = BLOCKS.filter((block) => block.kind === "pipe").map((block) => ({
    x: block.x,
    lead: 50,
  }));
  const hazards = jumpHazards
    ? HAZARDS.map((hazard) => ({ x: hazard.x, lead: 70 }))
    : [];
  return [...pits, ...pipes, ...hazards].sort((a, b) => a.x - b.x);
}

/** Runs the level automatically, jumping every obstacle it is told about. */
function runBot(jumpHazards: boolean, maxSeconds = 30): GameEngine {
  const engine = createEngine();
  engine.setDirection("right", true);
  engine.setFaceButton("B", true);
  const threats = buildThreats(jumpHazards);

  for (let frame = 0; frame < maxSeconds * 60; frame += 1) {
    const snapshot = engine.getSnapshot();
    if (snapshot.status !== "playing") break;

    const right = snapshot.player.x + PLAYER.width;
    const next = threats.find(
      (threat) => threat.x >= right && threat.x - right <= threat.lead,
    );
    engine.setFaceButton(
      "A",
      Boolean(next) && snapshot.player.pose !== "jump",
    );
    engine.update(DT);
  }

  return engine;
}

describe("engine setup", () => {
  test("starts idle until a viewport is known", () => {
    const engine = createGameEngine();
    const snapshot = snap(engine);

    expect(snapshot.status).toBe("playing");
    expect(snapshot.player).toEqual({
      x: START_X,
      y: 0,
      facing: 1,
      pose: "idle",
      walkPhase: 0,
    });
    expect(snapshot.viewWidth).toBe(0);
    expect(snapshot.viewHeight).toBe(0);
    expect(snapshot.cameraX).toBe(0);
    expect(snapshot.elapsed).toBe(0);
    expect(snapshot.best).toBe(0);
    expect(snapshot.distance).toBe(Math.floor(START_X / WORLD.unitsPerMeter));
  });

  test("places the player on the floor on the first layout", () => {
    const snapshot = snap(createEngine());

    expect(snapshot.viewWidth).toBe(VIEW_WIDTH);
    expect(snapshot.viewHeight).toBe(VIEW_HEIGHT);
    expect(snapshot.player.y).toBe(FLOOR_Y);
    expect(snapshot.player.pose).toBe("idle");
  });

  test("ignores zero, negative and repeated viewports", () => {
    const engine = createEngine();

    engine.setViewport(0, 600);
    engine.setViewport(800, 0);
    engine.setViewport(-10, -10);
    expect(snap(engine).viewWidth).toBe(VIEW_WIDTH);
    expect(snap(engine).viewHeight).toBe(VIEW_HEIGHT);

    engine.setDirection("right", true);
    stepFrames(engine, 30);
    const x = snap(engine).player.x;
    expect(x).toBeGreaterThan(START_X);

    // Same size again: nothing must move or reset.
    engine.setViewport(VIEW_WIDTH, VIEW_HEIGHT);
    expect(snap(engine).player.x).toBe(x);
  });

  test("keeps the character above the floor when the viewport shrinks", () => {
    const engine = createEngine();
    engine.setViewport(VIEW_WIDTH, 300);

    expect(snap(engine).viewHeight).toBe(300);
    expect(snap(engine).player.y).toBe(300 - WORLD.groundThickness - PLAYER.height);
  });

  test("lets the character fall to a taller floor after the viewport grows", () => {
    const engine = createEngine();
    engine.setViewport(VIEW_WIDTH, 300);
    engine.setViewport(VIEW_WIDTH, VIEW_HEIGHT);

    // The y position is clamped, so the player has to fall back down.
    expect(snap(engine).player.y).toBe(300 - WORLD.groundThickness - PLAYER.height);
    stepFrames(engine, 60);
    expect(snap(engine).player.y).toBe(FLOOR_Y);
  });

  test("ignores non positive frame times", () => {
    const engine = createEngine();
    engine.setFaceButton("A", true);

    engine.update(0);
    engine.update(-1);
    engine.update(Number.NaN);

    expect(snap(engine).player.y).toBe(FLOOR_Y);
    expect(snap(engine).elapsed).toBe(0);
  });
});

describe("horizontal movement", () => {
  test("walks at walk speed", () => {
    const engine = createEngine();
    engine.setDirection("right", true);

    stepFrames(engine, 30);
    const from = snap(engine).player.x;
    stepFrames(engine, 60);
    const to = snap(engine).player.x;

    expect(to - from).toBeCloseTo(PLAYER.walkSpeed, 0);
    expect(snap(engine).player.pose).toBe("walk");
    expect(snap(engine).player.facing).toBe(1);
    expect(snap(engine).player.walkPhase).toBeGreaterThan(0);
  });

  test("runs at run speed while B is held", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    engine.setFaceButton("B", true);

    stepFrames(engine, 30);
    const from = snap(engine).player.x;
    stepFrames(engine, 60);
    const to = snap(engine).player.x;

    expect(to - from).toBeCloseTo(PLAYER.runSpeed, 0);
    expect(snap(engine).player.pose).toBe("run");
  });

  test("eases back to walk speed when B is released", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    engine.setFaceButton("B", true);
    stepFrames(engine, 60);

    engine.setFaceButton("B", false);
    stepFrames(engine, 1);
    expect(snap(engine).player.pose).toBe("run");

    stepFrames(engine, 6);
    expect(snap(engine).player.pose).toBe("walk");
    expect(snap(engine).player.x).toBeGreaterThan(START_X);
  });

  test("crouches and moves slower while down is held", () => {
    const engine = createEngine();
    engine.setDirection("down", true);
    engine.setDirection("right", true);

    stepFrames(engine, 30);
    const from = snap(engine).player.x;
    stepFrames(engine, 60);
    const to = snap(engine).player.x;

    expect(to - from).toBeCloseTo(PLAYER.walkSpeed * PLAYER.crouchSpeedFactor, 0);
    expect(snap(engine).player.pose).toBe("crouch");
  });

  test("faces left, walks left and stops at the level start", () => {
    const engine = createEngine();
    engine.setDirection("left", true);

    stepFrames(engine, 30);
    expect(snap(engine).player.facing).toBe(-1);
    expect(snap(engine).player.x).toBeLessThan(START_X);

    stepFrames(engine, 120);
    expect(snap(engine).player.x).toBe(0);
  });

  test("coasts to a stop with friction", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 30);
    engine.setDirection("right", false);

    stepFrames(engine, 6);
    const stopped = snap(engine).player.x;
    stepFrames(engine, 30);

    expect(snap(engine).player.x).toBe(stopped);
    expect(snap(engine).player.pose).toBe("idle");
  });

  test("holding both directions cancels the move", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 30);

    engine.setDirection("left", true);
    stepFrames(engine, 20);
    const stopped = snap(engine).player.x;
    stepFrames(engine, 20);
    expect(snap(engine).player.x).toBe(stopped);

    // Releasing right now walks the other way.
    engine.setDirection("right", false);
    stepFrames(engine, 30);
    expect(snap(engine).player.x).toBeLessThan(stopped);
    expect(snap(engine).player.facing).toBe(-1);
  });

  test("moves the camera with the player and clamps it at zero", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 180);

    const snapshot = snap(engine);
    expect(snapshot.cameraX).toBeGreaterThan(0);
    expect(snapshot.cameraX).toBeCloseTo(
      snapshot.player.x - VIEW_WIDTH * WORLD.cameraAnchor,
      5,
    );

    engine.setDirection("right", false);
    engine.setDirection("left", true);
    stepFrames(engine, 300);
    expect(snap(engine).cameraX).toBe(0);
  });
});

describe("jumping", () => {
  test("leaves the ground and lands again", () => {
    const engine = createEngine();
    engine.setFaceButton("A", true);
    engine.update(DT);

    expect(snap(engine).player.y).toBeLessThan(FLOOR_Y);
    expect(snap(engine).player.pose).toBe("jump");

    stepFrames(engine, 60);
    expect(snap(engine).player.y).toBe(FLOOR_Y);
    expect(snap(engine).player.pose).toBe("idle");
  });

  test("the up direction also jumps", () => {
    const engine = createEngine();
    engine.setDirection("up", true);
    engine.update(DT);

    expect(snap(engine).player.y).toBeLessThan(FLOOR_Y);
  });

  test("a run jump is higher than a standing jump", () => {
    const highest = (running: boolean) => {
      const engine = createEngine();
      if (running) engine.setFaceButton("B", true);
      engine.setFaceButton("A", true);
      engine.update(DT);
      let top = snap(engine).player.y;
      for (let frame = 0; frame < 60; frame += 1) {
        engine.update(DT);
        top = Math.min(top, snap(engine).player.y);
      }
      return FLOOR_Y - top;
    };

    const walkJump = highest(false);
    const runJump = highest(true);

    expect(walkJump).toBeGreaterThan(90);
    expect(walkJump).toBeLessThan(120);
    expect(runJump).toBeGreaterThan(walkJump + 10);
  });

  test("hits its head on the low brick overhead", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepUntil(engine, () => snap(engine).player.x >= HIGH_BRICK.x + 10, 300);
    engine.setDirection("right", false);
    stepFrames(engine, 10);

    engine.setFaceButton("A", true);
    let top = snap(engine).player.y;
    for (let frame = 0; frame < 30; frame += 1) {
      engine.update(DT);
      top = Math.min(top, snap(engine).player.y);
    }

    const ceiling = GROUND_Y - HIGH_BRICK.top + HIGH_BRICK.height;
    expect(top).toBeCloseTo(ceiling, 5);
    // The character cannot reach the full jump arc in there.
    expect(top).toBeGreaterThan(FLOOR_Y - 100);
  });

  test("lands on top of the low brick and can walk off it", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepUntil(engine, () => snap(engine).player.x >= 110, 120);
    engine.setDirection("right", false);
    stepFrames(engine, 10);

    engine.setFaceButton("A", true);
    engine.setDirection("right", true);

    const brickTop = GROUND_Y - LOW_BRICK.top - PLAYER.height;
    const landed = stepUntil(engine, () => {
      const player = snap(engine).player;
      return player.pose !== "jump" && Math.abs(player.y - brickTop) < 0.01;
    }, 120);

    expect(landed).toBe(true);
    expect(snap(engine).player.x).toBeGreaterThan(LOW_BRICK.x);
    expect(snap(engine).player.x).toBeLessThan(LOW_BRICK.x + LOW_BRICK.width);

    // Keep running right until the brick ends, then fall back to the floor.
    stepUntil(engine, () => snap(engine).player.x > LOW_BRICK.x + LOW_BRICK.width, 120);
    stepFrames(engine, 60);
    expect(snap(engine).player.y).toBe(FLOOR_Y);
    expect(snap(engine).player.x).toBeGreaterThan(
      LOW_BRICK.x + LOW_BRICK.width,
    );
  });

  test("buffers a jump pressed just before landing", () => {
    const engine = createEngine();
    engine.setFaceButton("A", true);
    engine.update(DT);

    stepFrames(engine, 33);
    engine.setFaceButton("A", true);
    stepFrames(engine, 5); // lands now, buffered input still alive
    expect(snap(engine).player.pose).not.toBe("jump");

    engine.update(DT);
    expect(snap(engine).player.y).toBeLessThan(FLOOR_Y - 5);
    expect(snap(engine).player.pose).toBe("jump");
  });

  test("ignores a jump pressed too early to be buffered", () => {
    const engine = createEngine();
    engine.setFaceButton("A", true);
    engine.update(DT);

    stepFrames(engine, 25);
    engine.setFaceButton("A", true);
    stepFrames(engine, 40);

    expect(snap(engine).player.y).toBe(FLOOR_Y);
  });

  test("fast falls while down is held in the air", () => {
    const fallWith = (holdingDown: boolean) => {
      const engine = createEngine();
      engine.setFaceButton("A", true);
      engine.update(DT);
      stepFrames(engine, 30);
      if (holdingDown) engine.setDirection("down", true);
      stepFrames(engine, 4);
      return snap(engine).player.y;
    };

    expect(fallWith(true)).toBeGreaterThan(fallWith(false));
  });
});

describe("collisions and hazards", () => {
  test("is blocked by the side of the first pipe", () => {
    const engine = createEngine();
    crossFirstPit(engine);

    stepFrames(engine, 60);

    expect(snap(engine).status).toBe("playing");
    expect(snap(engine).player.x).toBe(FIRST_PIPE.x - PLAYER.width);
    expect(snap(engine).player.y).toBe(FLOOR_Y);
  });

  test("is blocked from the left by the same pipe", () => {
    const engine = createEngine();
    crossFirstPit(engine);

    // Hop over the pipe, then walk back into it from the far side.
    engine.setFaceButton("A", true);
    expect(
      stepUntil(
        engine,
        () => snap(engine).player.pose !== "jump" && snap(engine).player.x > 830,
        180,
      ),
    ).toBe(true);
    engine.setDirection("right", false);
    engine.setFaceButton("B", false);
    stepFrames(engine, 20);

    engine.setDirection("left", true);
    stepUntil(engine, () => snap(engine).player.x <= FIRST_PIPE.x + 60, 300);
    stepFrames(engine, 30);

    expect(snap(engine).status).toBe("playing");
    expect(snap(engine).player.x).toBe(FIRST_PIPE.x + FIRST_PIPE.width);
    expect(snap(engine).player.facing).toBe(-1);
  });

  test("falls into the first pit and ends the run", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 600);

    const snapshot = snap(engine);
    expect(snapshot.status).toBe("gameover");
    expect(snapshot.player.x).toBeGreaterThan(
      GROUND_SEGMENTS[0].x + GROUND_SEGMENTS[0].width - PLAYER.width,
    );
    expect(snapshot.best).toBeGreaterThanOrEqual(
      Math.floor(GROUND_SEGMENTS[0].width / WORLD.unitsPerMeter),
    );
  });

  test("freezes the world after a game over", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 600);

    const dead = snap(engine);
    engine.setDirection("right", false);
    stepFrames(engine, 120);

    expect(snap(engine)).toMatchObject({
      status: "gameover",
      elapsed: dead.elapsed,
    });
    expect(snap(engine).player.x).toBe(dead.player.x);
    expect(snap(engine).player.y).toBe(dead.player.y);
  });

  test("A restarts after a game over and keeps the best distance", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 600);
    const best = snap(engine).best;
    expect(best).toBeGreaterThan(0);

    engine.setFaceButton("A", true);

    const restarted = snap(engine);
    expect(restarted.status).toBe("playing");
    expect(restarted.player.x).toBe(START_X);
    expect(restarted.player.y).toBe(FLOOR_Y);
    expect(restarted.elapsed).toBe(0);
    expect(restarted.best).toBe(best);
  });

  test("up also restarts, and the restart API works the same way", () => {
    const engine = createEngine();
    engine.setDirection("right", true);
    stepFrames(engine, 600);

    engine.setDirection("up", true);
    expect(snap(engine).status).toBe("playing");

    engine.restart();
    expect(snap(engine).player.x).toBe(START_X);
    expect(snap(engine).elapsed).toBe(0);
  });

  test("dies on the first spike field", () => {
    const engine = runBot(false);
    const snapshot = snap(engine);

    const spikes = HAZARDS[0];
    expect(snapshot.status).toBe("gameover");
    expect(snapshot.player.x).toBeGreaterThan(spikes.x - PLAYER.width);
    expect(snapshot.player.x).toBeLessThan(spikes.x);
    expect(snapshot.best).toBeGreaterThanOrEqual(
      Math.floor((spikes.x - PLAYER.width) / WORLD.unitsPerMeter),
    );
  });

  test("clears the course with a scripted runner", () => {
    const engine = runBot(true);
    const snapshot = snap(engine);

    expect(snapshot.status).toBe("clear");
    expect(snapshot.player.x).toBeGreaterThanOrEqual(GOAL_X - PLAYER.width);
    expect(snapshot.distance).toBe(
      Math.floor((GOAL_X - PLAYER.width) / WORLD.unitsPerMeter),
    );
    expect(snapshot.best).toBe(snapshot.distance);
    expect(snapshot.cameraX).toBe(WORLD.levelLength - VIEW_WIDTH);

    // Clearing also freezes time.
    const elapsed = snapshot.elapsed;
    stepFrames(engine, 30);
    expect(snap(engine).elapsed).toBe(elapsed);
    expect(snap(engine).status).toBe("clear");
  });
});
