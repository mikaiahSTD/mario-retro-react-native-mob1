import { PLAYER, WORLD } from "./constants";
import { BLOCKS, GOAL_X, GROUND_SEGMENTS, HAZARDS, START_X } from "./level";
import type {
  Direction,
  FaceButton,
  GameSnapshot,
  GameStatus,
  PlayerPose,
  Rect,
} from "./types";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const moveTowards = (current: number, target: number, maxDelta: number) => {
  const delta = target - current;
  if (Math.abs(delta) <= maxDelta) {
    return target;
  }
  return current + Math.sign(delta) * maxDelta;
};

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width &&
  a.x + a.width > b.x &&
  a.y < b.y + b.height &&
  a.y + a.height > b.y;

/** Tolerance used by the swept collision helpers to absorb float rounding. */
const EPSILON = 0.5;

/** True when the vertical spans of the character and a solid intersect. */
const overlapsVertically = (y: number, height: number, solid: Rect) =>
  y < solid.y + solid.height && y + height > solid.y;

/** True when the horizontal spans of the character and a solid intersect. */
const overlapsHorizontally = (x: number, width: number, solid: Rect) =>
  x < solid.x + solid.width && x + width > solid.x;

interface EngineState {
  status: GameStatus;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  pose: PlayerPose;
  walkPhase: number;
  cameraX: number;
  elapsed: number;
  best: number;
  viewWidth: number;
  viewHeight: number;
  groundY: number;
  coyote: number;
  jumpBuffer: number;
  input: Record<Direction, boolean> & Record<"a" | "b", boolean>;
}

export interface GameEngine {
  setViewport(width: number, height: number): void;
  setDirection(direction: Direction, pressed: boolean): void;
  setFaceButton(button: FaceButton, pressed: boolean): void;
  update(dt: number): void;
  restart(): void;
  getSnapshot(): GameSnapshot;
}

/**
 * Framework free game logic: movement, AABB collisions, camera and score.
 * The React layer only feeds it input and reads a snapshot every frame.
 */
export function createGameEngine(): GameEngine {
  const state: EngineState = {
    status: "playing",
    x: START_X,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    pose: "idle",
    walkPhase: 0,
    cameraX: 0,
    elapsed: 0,
    best: 0,
    viewWidth: 0,
    viewHeight: 0,
    groundY: 0,
    coyote: 0,
    jumpBuffer: 0,
    input: { up: false, down: false, left: false, right: false, a: false, b: false },
  };

  let solids: Rect[] = [];

  const playerRect = (): Rect => ({
    x: state.x,
    y: state.y,
    width: PLAYER.width,
    height: PLAYER.height,
  });

  const distanceInMeters = () => Math.floor(state.x / WORLD.unitsPerMeter);

  const buildSolids = () => {
    solids = GROUND_SEGMENTS.map((segment) => ({
      x: segment.x,
      y: state.groundY,
      width: segment.width,
      height: WORLD.groundThickness,
    }));

    for (const block of BLOCKS) {
      solids.push({
        x: block.x,
        y: state.groundY - block.top,
        width: block.width,
        height: block.height,
      });
    }
  };

  const placeOnGround = () => {
    state.x = START_X;
    state.y = state.groundY - PLAYER.height;
    state.vx = 0;
    state.vy = 0;
    state.onGround = true;
    state.coyote = PLAYER.coyoteTime;
  };

  const finish = (status: GameStatus) => {
    state.status = status;
    state.best = Math.max(state.best, distanceInMeters());
  };

  const setViewport = (width: number, height: number) => {
    if (width <= 0 || height <= 0) return;
    if (width === state.viewWidth && height === state.viewHeight) return;

    const hadViewport = state.viewHeight > 0;
    state.viewWidth = width;
    state.viewHeight = height;
    state.groundY = height - WORLD.groundThickness;
    buildSolids();

    if (hadViewport) {
      // Keep the character above the floor when the viewport is resized.
      state.y = Math.min(state.y, state.groundY - PLAYER.height);
    } else {
      placeOnGround();
    }
  };

  const restart = () => {
    const { viewWidth, viewHeight, groundY, best, input } = state;
    const fresh: EngineState = {
      status: "playing",
      x: START_X,
      y: groundY - PLAYER.height,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      pose: "idle",
      walkPhase: 0,
      cameraX: 0,
      elapsed: 0,
      best,
      viewWidth,
      viewHeight,
      groundY,
      coyote: PLAYER.coyoteTime,
      jumpBuffer: 0,
      input,
    };
    Object.assign(state, fresh);
  };

  const requestJump = () => {
    if (state.status !== "playing") {
      restart();
      return;
    }
    state.jumpBuffer = PLAYER.jumpBufferTime;
  };

  const setDirection = (direction: Direction, pressed: boolean) => {
    state.input[direction] = pressed;
    if (direction === "up" && pressed) {
      requestJump();
    }
  };

  const setFaceButton = (button: FaceButton, pressed: boolean) => {
    if (button === "A") {
      state.input.a = pressed;
      if (pressed) {
        requestJump();
      }
      return;
    }
    state.input.b = pressed;
  };

  const update = (dt: number) => {
    if (state.status !== "playing" || !Number.isFinite(dt) || dt <= 0) return;

    state.elapsed += dt;
    const input = state.input;
    const running = input.b;
    const crouching = input.down && state.onGround;

    // --- horizontal movement -------------------------------------------------
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed =
      (running ? PLAYER.runSpeed : PLAYER.walkSpeed) *
      (crouching ? PLAYER.crouchSpeedFactor : 1);

    if (direction !== 0) {
      const target = direction * maxSpeed;
      const overspeed =
        Math.sign(state.vx) === direction && Math.abs(state.vx) > maxSpeed;
      state.vx = moveTowards(
        state.vx,
        target,
        (overspeed ? PLAYER.friction : PLAYER.acceleration) * dt,
      );
      state.facing = direction > 0 ? 1 : -1;
    } else {
      state.vx = moveTowards(state.vx, 0, PLAYER.friction * dt);
    }

    // --- jump & gravity ------------------------------------------------------
    state.coyote = state.onGround
      ? PLAYER.coyoteTime
      : Math.max(0, state.coyote - dt);
    state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);

    state.vy += PLAYER.gravity * dt;
    if (input.down && !state.onGround) {
      state.vy += PLAYER.gravity * 0.9 * dt;
    }
    state.vy = Math.min(state.vy, PLAYER.maxFallSpeed);

    if (state.jumpBuffer > 0 && state.coyote > 0) {
      state.vy = -(running ? PLAYER.runJumpVelocity : PLAYER.jumpVelocity);
      state.onGround = false;
      state.coyote = 0;
      state.jumpBuffer = 0;
    }

    // --- horizontal collision ------------------------------------------------
    // Swept test: the character stops on the first face it actually reaches.
    const oldLeft = state.x;
    const oldRight = state.x + PLAYER.width;
    state.x += state.vx * dt;
    state.x = clamp(state.x, 0, WORLD.levelLength - PLAYER.width);
    const newRight = state.x + PLAYER.width;

    if (state.vx > 0) {
      let blocker: Rect | null = null;
      for (const solid of solids) {
        if (!overlapsVertically(state.y, PLAYER.height, solid)) continue;
        if (solid.x < oldRight - EPSILON || solid.x > newRight + EPSILON) continue;
        if (!blocker || solid.x < blocker.x) blocker = solid;
      }
      if (blocker) {
        state.x = blocker.x - PLAYER.width;
        state.vx = 0;
      }
    } else if (state.vx < 0) {
      let blocker: Rect | null = null;
      for (const solid of solids) {
        if (!overlapsVertically(state.y, PLAYER.height, solid)) continue;
        const face = solid.x + solid.width;
        if (face > oldLeft + EPSILON || face < state.x - EPSILON) continue;
        if (!blocker || face > blocker.x + blocker.width) blocker = solid;
      }
      if (blocker) {
        state.x = blocker.x + blocker.width;
        state.vx = 0;
      }
    }

    // --- vertical collision --------------------------------------------------
    // Swept test as well, so a fast fall can never skip a thin block.
    const oldTop = state.y;
    const oldBottom = state.y + PLAYER.height;
    state.y += state.vy * dt;
    state.onGround = false;
    const newBottom = state.y + PLAYER.height;

    if (state.vy > 0) {
      let landing: Rect | null = null;
      for (const solid of solids) {
        if (!overlapsHorizontally(state.x, PLAYER.width, solid)) continue;
        if (solid.y < oldBottom - EPSILON || solid.y > newBottom + EPSILON) continue;
        if (!landing || solid.y < landing.y) landing = solid;
      }
      if (landing) {
        state.y = landing.y - PLAYER.height;
        state.vy = 0;
        state.onGround = true;
      }
    } else if (state.vy < 0) {
      const newTop = state.y;
      let ceiling: Rect | null = null;
      for (const solid of solids) {
        if (!overlapsHorizontally(state.x, PLAYER.width, solid)) continue;
        const face = solid.y + solid.height;
        if (face > oldTop + EPSILON || face < newTop - EPSILON) continue;
        if (!ceiling || face > ceiling.y + ceiling.height) ceiling = solid;
      }
      if (ceiling) {
        state.y = ceiling.y + ceiling.height;
        state.vy = 0;
      }
    }

    // --- world events --------------------------------------------------------
    for (const hazard of HAZARDS) {
      const spike: Rect = {
        x: hazard.x,
        y: state.groundY - hazard.height,
        width: hazard.width,
        height: hazard.height,
      };
      if (overlaps(playerRect(), spike)) {
        finish("gameover");
        break;
      }
    }

    if (state.y > state.groundY + WORLD.pitDepth) {
      finish("gameover");
    }

    if (state.x + PLAYER.width >= GOAL_X) {
      finish("clear");
    }

    // --- camera, pose & animation -------------------------------------------
    const maxCamera = Math.max(0, WORLD.levelLength - state.viewWidth);
    state.cameraX = clamp(
      state.x - state.viewWidth * WORLD.cameraAnchor,
      0,
      maxCamera,
    );

    const speed = Math.abs(state.vx);
    if (!state.onGround) {
      state.pose = "jump";
    } else if (input.down) {
      state.pose = "crouch";
    } else if (speed > PLAYER.walkSpeed + 10) {
      state.pose = "run";
    } else if (speed > 8) {
      state.pose = "walk";
    } else {
      state.pose = "idle";
    }

    if (state.onGround && speed > 8) {
      state.walkPhase += (speed / 22) * dt;
    }
  };

  const getSnapshot = (): GameSnapshot => ({
    status: state.status,
    player: {
      x: state.x,
      y: state.y,
      facing: state.facing,
      pose: state.pose,
      walkPhase: state.walkPhase,
    },
    cameraX: state.cameraX,
    distance: distanceInMeters(),
    elapsed: state.elapsed,
    best: state.best,
    viewWidth: state.viewWidth,
    viewHeight: state.viewHeight,
  });

  return {
    setViewport,
    setDirection,
    setFaceButton,
    update,
    restart,
    getSnapshot,
  };
}
