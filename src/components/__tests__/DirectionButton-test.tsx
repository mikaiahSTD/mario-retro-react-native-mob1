import { fireEvent, render } from "@testing-library/react-native";
import type { ViewStyle } from "react-native";
import DirectionButton from "../DirectionButton";
import type { Direction } from "@/game/types";
import { styleFromUnknown, treeOf } from "./json";

const buttons: [Direction, string][] = [
  ["up", "Move up"],
  ["down", "Move down"],
  ["left", "Move left"],
  ["right", "Move right"],
];

const styleOfLabel = (
  screen: Awaited<ReturnType<typeof render>>,
  label: string,
): ViewStyle =>
  styleFromUnknown(screen.getByLabelText(label).props["style"]);

describe("<DirectionButton />", () => {
  test.each(buttons)("reports %s presses and releases", async (direction, label) => {
    const onDirectionChange = jest.fn();
    const { getByLabelText } = await render(
      <DirectionButton onDirectionChange={onDirectionChange} />,
    );

    await fireEvent(getByLabelText(label), "pressIn");
    expect(onDirectionChange).toHaveBeenLastCalledWith(direction, true);

    await fireEvent(getByLabelText(label), "pressOut");
    expect(onDirectionChange).toHaveBeenLastCalledWith(direction, false);
    expect(onDirectionChange).toHaveBeenCalledTimes(2);
  });

  test("can be rendered without a listener", async () => {
    const { getByLabelText } = await render(<DirectionButton />);

    await expect(
      fireEvent(getByLabelText("Move up"), "pressIn"),
    ).resolves.toBeUndefined();
  });

  test("draws the four arrows", async () => {
    const { getByText } = await render(<DirectionButton />);

    for (const glyph of ["▲", "▼", "◀", "▶"]) {
      expect(getByText(glyph)).toBeTruthy();
    }
  });

  test("lays the four arms out as a connected cross", async () => {
    const screen = await render(<DirectionButton size={120} />);

    expect(styleFromUnknown(treeOf(screen).props["style"])).toMatchObject({
      width: 120,
      height: 120,
    });

    expect(styleOfLabel(screen, "Move up")).toMatchObject({
      left: 40,
      top: 0,
      width: 40,
      height: 40,
    });
    expect(styleOfLabel(screen, "Move right")).toMatchObject({
      left: 80,
      top: 40,
    });
    expect(styleOfLabel(screen, "Move down")).toMatchObject({
      left: 40,
      top: 80,
    });
    expect(styleOfLabel(screen, "Move left")).toMatchObject({
      left: 0,
      top: 40,
    });
  });
});
