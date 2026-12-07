import { render } from "@testing-library/react-native";
import type { ViewStyle } from "react-native";
import Level from "../Level";
import { PALETTE } from "@/theme";
import { GOAL_X } from "@/game/level";
import { countNodes, findStyles, treeOf } from "./json";

const GROUND_Y = 560;

const renderLevel = (cameraX: number, viewWidth = 800) =>
  render(<Level cameraX={cameraX} viewWidth={viewWidth} groundY={GROUND_Y} />);

const stylesMatching = async (
  cameraX: number,
  predicate: (style: ViewStyle) => boolean,
) => findStyles(treeOf(await renderLevel(cameraX)), predicate);

describe("<Level />", () => {
  test("draws the visible floor, blocks and the goal", async () => {
    const screen = await renderLevel(0);
    const tree = treeOf(screen);

    const floors = findStyles(
      tree,
      (style) => style.width === 620 || style.width === 410,
    );
    expect(floors).toHaveLength(2);

    expect(findStyles(tree, (style) => style.width === 730)).toHaveLength(0);
    expect(findStyles(tree, (style) => style.width === 84)).toHaveLength(1);
    expect(findStyles(tree, (style) => style.width === 26)[0].left).toBe(GOAL_X);
  });

  test("culls everything but the goal once the camera is past the level", async () => {
    const tree = treeOf(await renderLevel(3000));

    expect(findStyles(tree, (style) => style.width === 620)).toHaveLength(0);
    expect(findStyles(tree, (style) => style.backgroundColor === PALETTE.brick)).toHaveLength(0);
    expect(findStyles(tree, (style) => style.borderLeftWidth === 5)).toHaveLength(0);

    // The flag is drawn unconditionally, even off screen.
    expect(findStyles(tree, (style) => style.width === 26)[0].left).toBe(GOAL_X - 3000);
    expect(countNodes(tree)).toBe(5);
  });

  test("draws planks, pipes and spikes in the middle of the course", async () => {
    const screen = await renderLevel(800);
    const tree = treeOf(screen);

    const planks = findStyles(
      tree,
      (style) => style.backgroundColor === PALETTE.plank,
    );
    expect(planks).toHaveLength(1);
    expect(planks[0].left).toBe(900 - 800);

    const pipes = findStyles(tree, (style) => style.width === 52);
    expect(pipes).toHaveLength(2);

    // The first spike field is made of four triangles.
    const spikes = findStyles(tree, (style) => style.borderLeftWidth === 5);
    expect(spikes).toHaveLength(4);
    expect(spikes[0].borderBottomWidth).toBe(16);

    expect(findStyles(tree, (style) => style.width === 26)[0].left).toBe(
      GOAL_X - 800,
    );
  });

  test("keeps drawing the floor while it is partially visible", async () => {
    const floors = await stylesMatching(800, (style) => style.width === 730);

    expect(floors).toHaveLength(1);
    expect(floors[0].left).toBe(1170 - 800);
  });
});
