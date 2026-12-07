import { fireEvent, render } from "@testing-library/react-native";
import GameOverlay from "../GameOverlay";

describe("<GameOverlay />", () => {
  test("shows the game over stats and restarts on tap", async () => {
    const onRestart = jest.fn();
    const { getByText } = await render(
      <GameOverlay
        status="gameover"
        distance={12}
        best={34}
        elapsed={3.456}
        onRestart={onRestart}
      />,
    );

    expect(getByText("GAME OVER")).toBeTruthy();
    expect(getByText("DISTANCE 12m")).toBeTruthy();
    expect(getByText("TIME 3.5s")).toBeTruthy();
    expect(getByText("BEST 34m")).toBeTruthy();
    expect(getByText("PRESS A OR TAP TO RETRY")).toBeTruthy();

    await fireEvent.press(getByText("GAME OVER"));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  test("celebrates a cleared course", async () => {
    const onRestart = jest.fn();
    const { getByText } = await render(
      <GameOverlay
        status="clear"
        distance={134}
        best={134}
        elapsed={21.5}
        onRestart={onRestart}
      />,
    );

    expect(getByText("COURSE CLEAR!")).toBeTruthy();
    expect(getByText("DISTANCE 134m")).toBeTruthy();
    expect(getByText("TIME 21.5s")).toBeTruthy();
    expect(getByText("BEST 134m")).toBeTruthy();
  });
});
