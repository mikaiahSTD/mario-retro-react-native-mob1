import { act, renderHook } from "@testing-library/react-native";
import { PLAYER } from "../constants";
import { START_X } from "../level";
import { useGameEngine } from "../useGameEngine";

jest.useFakeTimers();

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 600;
const FLOOR_Y = VIEW_HEIGHT - 40 - PLAYER.height;

async function advance(frames: number) {
  await act(async () => {
    for (let frame = 0; frame < frames; frame += 1) {
      jest.advanceTimersByTime(16);
    }
  });
}

describe("useGameEngine", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  test("starts on the floor and follows the animation loop", async () => {
    const { result } = await renderHook(() => useGameEngine());

    expect(result.current.snapshot.viewWidth).toBe(0);

    await act(async () => {
      result.current.setViewport(VIEW_WIDTH, VIEW_HEIGHT);
    });
    expect(result.current.snapshot.viewWidth).toBe(VIEW_WIDTH);
    expect(result.current.snapshot.player.y).toBe(FLOOR_Y);

    await act(async () => {
      result.current.pressDirection("right", true);
    });
    const before = result.current.snapshot.player.x;
    await advance(30);

    expect(result.current.snapshot.player.x).toBeGreaterThan(before);
    expect(result.current.snapshot.player.pose).not.toBe("idle");
  });

  test("forwards face buttons and restarts the run", async () => {
    const { result } = await renderHook(() => useGameEngine());

    await act(async () => {
      result.current.setViewport(VIEW_WIDTH, VIEW_HEIGHT);
    });

    await act(async () => {
      result.current.pressFaceButton("A", true);
    });
    await advance(2);
    expect(result.current.snapshot.player.y).toBeLessThan(FLOOR_Y);

    await act(async () => {
      result.current.pressFaceButton("A", false);
      result.current.pressFaceButton("B", true);
      result.current.pressDirection("left", true);
      result.current.pressDirection("up", true);
      result.current.pressDirection("down", true);
    });
    await advance(5);

    await act(async () => {
      result.current.restart();
    });
    expect(result.current.snapshot.player.x).toBe(START_X);
    expect(result.current.snapshot.player.y).toBe(FLOOR_Y);
    expect(result.current.snapshot.elapsed).toBe(0);
  });

  test("freezes the snapshot once the run is over", async () => {
    const { result } = await renderHook(() => useGameEngine());

    await act(async () => {
      result.current.setViewport(VIEW_WIDTH, VIEW_HEIGHT);
    });
    await act(async () => {
      result.current.pressDirection("right", true);
    });
    await advance(400);

    expect(result.current.snapshot.status).toBe("gameover");
    const frozen = result.current.snapshot;

    await advance(10);
    // Same object, so React skips re-rendering the frozen game tree.
    expect(result.current.snapshot).toBe(frozen);
  });

  test("stops animating once unmounted", async () => {
    const cancel = jest.spyOn(globalThis, "cancelAnimationFrame");
    const { result, unmount } = await renderHook(() => useGameEngine());

    await act(async () => {
      result.current.setViewport(VIEW_WIDTH, VIEW_HEIGHT);
    });
    await advance(2);

    await unmount();

    // The pending frame is cancelled instead of updating a dead hook.
    expect(cancel).toHaveBeenCalled();
    cancel.mockRestore();
  });
});
