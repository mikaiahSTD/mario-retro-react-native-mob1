import { render } from "@testing-library/react-native";
import ParallaxBackground from "../ParallaxBackground";
import { findStyles, treeOf, type Screen } from "./json";

const cloudLefts = (screen: Screen) =>
  findStyles(treeOf(screen), (style) => style.width === 54).map(
    (style) => style.left,
  );

const renderBackground = (cameraX: number, viewWidth = 800, viewHeight = 600) =>
  render(
    <ParallaxBackground
      cameraX={cameraX}
      viewWidth={viewWidth}
      viewHeight={viewHeight}
      groundY={viewHeight - 40}
    />,
  );

describe("<ParallaxBackground />", () => {
  test("tiles enough clouds to cover the viewport", async () => {
    const screen = await renderBackground(0);

    expect(cloudLefts(screen)).toEqual([24, 194, 364, 534, 704, 874, 1044]);
  });

  test("tiles more layers on wider screens", async () => {
    const narrow = await renderBackground(0, 0);
    const wide = await renderBackground(0, 1600);

    expect(cloudLefts(narrow)).toHaveLength(2);
    expect(cloudLefts(wide)).toHaveLength(Math.ceil(1600 / 170) + 2);
  });

  test("scrolls at a quarter of the camera speed and wraps", async () => {
    const still = cloudLefts(await renderBackground(0));
    const moved = cloudLefts(await renderBackground(42.5));
    const wrapped = cloudLefts(await renderBackground(680));

    expect(moved[0]).toBeCloseTo(24 - 10.625, 5);
    expect(moved[1]).toBeCloseTo(194 - 10.625, 5);
    expect(wrapped).toEqual(still);
  });

  test("handles a negative camera without producing invalid offsets", async () => {
    const lefts = cloudLefts(await renderBackground(-42.5));

    expect(lefts).toHaveLength(7);
    for (const left of lefts) {
      expect(Number.isFinite(left)).toBe(true);
    }
    // A negative scroll wraps backwards around the tile.
    expect(lefts[0]).toBeCloseTo(24 - 159.375, 5);
    expect(lefts[1]).toBeCloseTo(24 + 170 - 159.375, 5);
  });

  test("keeps decorations above the floor and the sun on screen", async () => {
    const screen = await renderBackground(0, 800, 100);
    const sun = findStyles(treeOf(screen), (style) => style.width === 38)[0];
    const hills = findStyles(treeOf(screen), (style) => style.width === 150);

    // Small viewports pin the sun instead of hiding it under the HUD.
    expect(sun.top).toBe(12);
    expect(hills.length).toBe(Math.ceil(800 / 240) + 2);
  });
});
