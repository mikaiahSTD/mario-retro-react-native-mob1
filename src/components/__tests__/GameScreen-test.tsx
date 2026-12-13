import { act, fireEvent, render } from "@testing-library/react-native";
import { StyleSheet, type ViewStyle } from "react-native";
import GameScreen from "../GameScreen";

jest.useFakeTimers();

async function advance(frames: number) {
  await act(async () => {
    for (let frame = 0; frame < frames; frame += 1) {
      jest.advanceTimersByTime(16);
    }
  });
}

async function layout(
  screen: Awaited<ReturnType<typeof render>>,
  width = 800,
  height = 600,
) {
  await fireEvent(screen.getByTestId("game-viewport"), "layout", {
    nativeEvent: { layout: { width, height } },
  });
}

async function deviceLayout(
  screen: Awaited<ReturnType<typeof render>>,
  width: number,
  height: number,
) {
  await fireEvent(screen.getByTestId("device-shell"), "layout", {
    nativeEvent: { layout: { width, height } },
  });
}

const armWidth = (
  screen: Awaited<ReturnType<typeof render>>,
  label: string,
): number =>
  (StyleSheet.flatten(
    screen.getByLabelText(label).props.style as ViewStyle,
  ) as ViewStyle).width as number;

const viewportStyle = (
  screen: Awaited<ReturnType<typeof render>>,
): ViewStyle =>
  (StyleSheet.flatten(
    screen.getByTestId("game-screen").props.style as ViewStyle,
  ) ?? {}) as ViewStyle;

describe("<GameScreen />", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  test("lays out the viewport and shows the starting HUD", async () => {
    const screen = await render(<GameScreen />);

    await layout(screen);

    expect(viewportStyle(screen)).toMatchObject({ width: 776, height: 582 });
    expect(screen.getByText("DIST 003m")).toBeTruthy();
    expect(screen.getByText("BEST 000m")).toBeTruthy();
    expect(screen.getByText("TIME 0.0s")).toBeTruthy();
    expect(screen.getByLabelText("Move right")).toBeTruthy();
    expect(screen.getByLabelText("Button A")).toBeTruthy();
  });

  test("draws the handheld shell around the screen", async () => {
    const screen = await render(<GameScreen />);
    await layout(screen);

    expect(screen.getByText("PIXEL BOY")).toBeTruthy();
    expect(screen.getByText("POWER")).toBeTruthy();
    expect(screen.getByText("DOT MATRIX WITH STEREO SOUND")).toBeTruthy();
    expect(screen.getByLabelText("Reset run")).toBeTruthy();
  });

  test("shows the hardware caption only once the screen is measured", async () => {
    const screen = await render(<GameScreen />);
    expect(screen.queryByText("DOT MATRIX WITH STEREO SOUND")).toBeNull();

    await layout(screen);

    expect(screen.getByText("DOT MATRIX WITH STEREO SOUND")).toBeTruthy();
    expect(screen.getByText("LCD 4:3")).toBeTruthy();
  });

  test("keeps the 4:3 screen inside short and narrow areas", async () => {
    const screen = await render(<GameScreen />);

    await layout(screen, 800, 300);
    expect(viewportStyle(screen)).toMatchObject({ width: 376, height: 282 });

    // A repeated layout with the same size must be a no-op.
    await layout(screen, 800, 300);
    expect(viewportStyle(screen)).toMatchObject({ width: 376, height: 282 });

    await layout(screen, 300, 600);
    expect(viewportStyle(screen)).toMatchObject({ width: 300, height: 225 });
  });

  test("scales the controls to the measured device", async () => {
    const screen = await render(<GameScreen />);

    // Before measuring, the shell uses the hydration-safe default size.
    expect(armWidth(screen, "Move up")).toBeCloseTo(148 / 3, 5);
    expect(screen.queryByTestId("speaker")).toBeNull();

    await deviceLayout(screen, 300, 640);
    // 300 * 0.4 = 120, above the 116 floor; the speaker hides on narrow shells.
    expect(armWidth(screen, "Move up")).toBeCloseTo(40, 5);
    expect(screen.queryByTestId("speaker")).toBeNull();

    await deviceLayout(screen, 400, 800);
    // 400 * 0.4 = 160, below the 176 cap.
    expect(armWidth(screen, "Move up")).toBeCloseTo(160 / 3, 5);
    expect(screen.getByTestId("speaker")).toBeTruthy();

    // A repeated measurement with the same size must be a no-op.
    await deviceLayout(screen, 400, 800);
    expect(armWidth(screen, "Move up")).toBeCloseTo(160 / 3, 5);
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

  test("restarts the run with the RESET chip", async () => {
    const screen = await render(<GameScreen />);
    await layout(screen);

    await fireEvent(screen.getByLabelText("Move right"), "pressIn");
    await advance(120);
    await fireEvent(screen.getByLabelText("Move right"), "pressOut");
    expect(screen.queryByText("DIST 003m")).toBeNull();

    await fireEvent(screen.getByLabelText("Reset run"), "press");

    expect(screen.getByText("DIST 003m")).toBeTruthy();
    expect(screen.getByText("TIME 0.0s")).toBeTruthy();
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
