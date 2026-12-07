import { render } from "@testing-library/react-native";
import { PALETTE } from "@/theme";
import RootLayout from "../_layout";

const mockStack = jest.fn((_props: unknown) => null);

jest.mock("expo-router", () => ({
  Stack: (props: unknown) => mockStack(props),
}));

jest.useFakeTimers();

describe("root layout", () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  test("renders a headerless stack on the panel colour", async () => {
    await render(<RootLayout />);

    expect(mockStack).toHaveBeenCalledWith({
      screenOptions: {
        headerShown: false,
        contentStyle: { backgroundColor: PALETTE.panel },
      },
    });
  });
});
