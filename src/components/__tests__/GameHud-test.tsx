import { render } from "@testing-library/react-native";
import GameHud from "../GameHud";

describe("<GameHud />", () => {
  test("pads the readouts and rounds time to a tenth", async () => {
    const { getByText } = await render(
      <GameHud distance={3} best={42} elapsed={12.34} />,
    );

    expect(getByText("DIST 003m")).toBeTruthy();
    expect(getByText("TIME 12.3s")).toBeTruthy();
    expect(getByText("BEST 042m")).toBeTruthy();
  });

  test("keeps long distances readable", async () => {
    const { getByText } = await render(
      <GameHud distance={1234} best={1234} elapsed={1234.56} />,
    );

    expect(getByText("DIST 1234m")).toBeTruthy();
    expect(getByText("TIME 1234.6s")).toBeTruthy();
    expect(getByText("BEST 1234m")).toBeTruthy();
  });
});
