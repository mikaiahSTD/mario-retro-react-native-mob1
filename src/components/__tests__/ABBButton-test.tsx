import { fireEvent, render } from "@testing-library/react-native";
import { StyleSheet, type ViewStyle } from "react-native";
import ABBButton from "../ABBButton";
import { findStyles, treeOf } from "./json";

const styleOfLabel = (
  screen: Awaited<ReturnType<typeof render>>,
  label: string,
): ViewStyle =>
  (StyleSheet.flatten(
    screen.getByLabelText(label).props.style as ViewStyle,
  ) ?? {}) as ViewStyle;

describe("<ABBButton />", () => {
  test("reports A and B presses and releases", async () => {
    const onFaceChange = jest.fn();
    const { getByLabelText } = await render(
      <ABBButton onFaceChange={onFaceChange} />,
    );

    await fireEvent(getByLabelText("Button B"), "pressIn");
    expect(onFaceChange).toHaveBeenLastCalledWith("B", true);

    await fireEvent(getByLabelText("Button A"), "pressIn");
    expect(onFaceChange).toHaveBeenLastCalledWith("A", true);

    await fireEvent(getByLabelText("Button A"), "pressOut");
    expect(onFaceChange).toHaveBeenLastCalledWith("A", false);

    await fireEvent(getByLabelText("Button B"), "pressOut");
    expect(onFaceChange).toHaveBeenLastCalledWith("B", false);
    expect(onFaceChange).toHaveBeenCalledTimes(4);
  });

  test("shows the AB badge only while both buttons are held", async () => {
    const { getByLabelText, queryByText } = await render(<ABBButton />);

    expect(queryByText("AB")).toBeNull();

    await fireEvent(getByLabelText("Button A"), "pressIn");
    expect(queryByText("AB")).toBeNull();

    await fireEvent(getByLabelText("Button B"), "pressIn");
    expect(queryByText("AB")).toBeTruthy();

    await fireEvent(getByLabelText("Button A"), "pressOut");
    expect(queryByText("AB")).toBeNull();

    await fireEvent(getByLabelText("Button B"), "pressOut");
  });

  test("can be rendered without a listener", async () => {
    const { getByLabelText } = await render(<ABBButton />);

    await expect(
      fireEvent(getByLabelText("Button A"), "pressIn"),
    ).resolves.toBeUndefined();
  });

  test("places A and B diagonally at the requested size", async () => {
    const screen = await render(<ABBButton size={80} />);

    expect(styleOfLabel(screen, "Button A")).toMatchObject({
      width: 80,
      height: 80,
      borderRadius: 40,
    });
    expect(styleOfLabel(screen, "Button B")).toMatchObject({
      width: 80,
      height: 80,
      borderRadius: 40,
    });

    const slots = findStyles(
      treeOf(screen),
      (style) => style.top === 0 || style.top === 56,
    );
    // A high on the right, B low on the left.
    expect(slots).toEqual([
      expect.objectContaining({ left: 80, top: 0 }),
      expect.objectContaining({ left: 0, top: 56 }),
    ]);
  });
});
