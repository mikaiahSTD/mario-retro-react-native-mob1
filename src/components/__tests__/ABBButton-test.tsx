import { fireEvent, render } from "@testing-library/react-native";
import ABBButton from "../ABBButton";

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
});
