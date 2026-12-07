import { useCallback, useEffect, useState } from "react";
import { createGameEngine } from "./engine";
import type { Direction, FaceButton, GameSnapshot } from "./types";

/**
 * Drives the game engine with a requestAnimationFrame loop and exposes the
 * current frame to the view layer.
 */
export function useGameEngine() {
  const [engine] = useState(createGameEngine);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() =>
    engine.getSnapshot(),
  );

  useEffect(() => {
    let frame = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      const dt = lastTime === 0 ? 0 : Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;
      engine.update(dt);
      const next = engine.getSnapshot();
      // Once the run is over the snapshot no longer changes, so keep the
      // previous object and skip the whole view tree re-rendering every frame.
      setSnapshot((current) =>
        current.status !== "playing" && current.status === next.status
          ? current
          : next,
      );
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [engine]);

  const setViewport = useCallback(
    (width: number, height: number) => {
      engine.setViewport(width, height);
      setSnapshot(engine.getSnapshot());
    },
    [engine],
  );

  const pressDirection = useCallback(
    (direction: Direction, pressed: boolean) => {
      engine.setDirection(direction, pressed);
    },
    [engine],
  );

  const pressFaceButton = useCallback(
    (button: FaceButton, pressed: boolean) => {
      engine.setFaceButton(button, pressed);
    },
    [engine],
  );

  const restart = useCallback(() => {
    engine.restart();
    setSnapshot(engine.getSnapshot());
  }, [engine]);

  return { snapshot, setViewport, pressDirection, pressFaceButton, restart };
}
