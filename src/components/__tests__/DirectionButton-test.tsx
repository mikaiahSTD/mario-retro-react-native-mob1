import { fireEvent, render } from "@testing-library/react-native";
import DirectionButton from "../DirectionButton";
import type { Direction } from "@/game/types";

const buttons: [Direction, string][] = [
  ["up", "Move up"],
  ["down", "Move down"],
  ["left", "Move left"],
  ["right", "Move right"],
];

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
});
