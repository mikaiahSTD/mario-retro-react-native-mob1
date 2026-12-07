import { render } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Index from "../index";

jest.useFakeTimers();

const metrics = {
  frame: { x: 0, y: 0, width: 800, height: 600 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe("home screen", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  test("renders the game inside a safe area", async () => {
    const screen = await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <Index />
      </SafeAreaProvider>,
    );

    expect(screen.getByText("DIST 003m")).toBeTruthy();
    expect(screen.getByText("BEST 000m")).toBeTruthy();
  });
});
