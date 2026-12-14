import { render } from "@testing-library/react-native";
import type { ViewStyle } from "react-native";
import Player from "../Player";
import type { PlayerPose } from "@/game/types";
import { styleFromUnknown } from "./json";

const poses: PlayerPose[] = ["idle", "walk", "run", "jump", "crouch"];

type Screen = Awaited<ReturnType<typeof render>>;

function rootStyle(screen: Screen): ViewStyle {
  const tree = screen.toJSON();
  if (!tree) throw new Error("Player rendered nothing");
  return styleFromUnknown(tree.props["style"]);
}

describe("<Player />", () => {
  test.each(poses)("renders the %s pose on the spot", async (pose) => {
    const screen = await render(
      <Player x={120} y={200} facing={1} pose={pose} walkPhase={1.2} />,
    );

    const style = rootStyle(screen);
    expect(style.left).toBe(120);
    expect(style.top).toBe(pose === "crouch" ? 207 : 200);
    expect(style.transform).toEqual(
      pose === "crouch"
        ? [{ scaleX: 1 }, { scaleY: 0.78 }]
        : [{ scaleX: 1 }],
    );
  });

  test("mirrors the character when facing left", async () => {
    const screen = await render(
      <Player x={50} y={10} facing={-1} pose="run" walkPhase={0.5} />,
    );

    expect(rootStyle(screen).transform).toEqual([{ scaleX: -1 }]);
  });
});
