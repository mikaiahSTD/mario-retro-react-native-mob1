import { act, fireEvent, render } from "@testing-library/react-native";
import GameScreen from "../GameScreen";

jest.useFakeTimers();

async function advance(frames: number) {
  await act(async () => {
    for (let frame = 0; frame < frames; frame += 1) {
      jest.advanceTimersByTime(16);
    }
  });
}

async function layout(screen: Awaited<ReturnType<typeof render>>) {
  await fireEvent(screen.getByTestId("game-viewport"), "layout", {
    nativeEvent: { layout: { width: 800, height: 600 } },
  });
}

describe("<GameScreen />", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  test("lays out the viewport and shows the starting HUD", async () => {
    const screen = await render(<GameScreen />);

    await layout(screen);

    expect(screen.getByText("DIST 003m")).toBeTruthy();
    expect(screen.getByText("BEST 000m")).toBeTruthy();
    expect(screen.getByText("TIME 0.0s")).toBeTruthy();
    expect(screen.getByLabelText("Move right")).toBeTruthy();
    expect(screen.getByLabelText("Button A")).toBeTruthy();
  });

  test("runs the game loop while a direction is held", async () => {
    const screen = await render(<GameScreen />);
    await layout(screen);

    await fireEvent(screen.getByLabelText("Move right"), "pressIn");
    await advance(120);
    await fireEvent(screen.getByLabelText("Move right"), "pressOut");

    expect(screen.queryByText("DIST 003m")).toBeNull();
    expect(screen.getByText(/^DIST \d+m$/)).toBeTruthy();
  });

  test("lights up the AB badge while both face buttons are held", async () => {
    const screen = await render(<GameScreen />);
    await layout(screen);

    await fireEvent(screen.getByLabelText("Button A"), "pressIn");
    await fireEvent(screen.getByLabelText("Button B"), "pressIn");
    expect(screen.getByText("AB")).toBeTruthy();

    await fireEvent(screen.getByLabelText("Button A"), "pressOut");
    await fireEvent(screen.getByLabelText("Button B"), "pressOut");
    expect(screen.queryByText("AB")).toBeNull();
  });

  test("shows the game over screen and restarts with A", async () => {
    const screen = await render(<GameScreen />);
    await layout(screen);

    await fireEvent(screen.getByLabelText("Move right"), "pressIn");
    await advance(300);

    expect(screen.getByText("GAME OVER")).toBeTruthy();
    expect(screen.getByText("PRESS A OR TAP TO RETRY")).toBeTruthy();

    await fireEvent(screen.getByLabelText("Button A"), "pressIn");
    // The engine restarts at once; the next animation frame repaints it.
    await advance(1);

    expect(screen.queryByText("GAME OVER")).toBeNull();
    expect(screen.getByText("DIST 003m")).toBeTruthy();
  });
});
