import { render } from "@testing-library/react-native";
import { ModeOptionCard } from "@/features/quick-panel/select-mode/ModeOptionCard";

jest.mock("@/data/images", () => ({
  images: {
    modeAdvanced1: 1,
    modeAdvanced2: 2,
    modeAdvanced3: 3,
    modeAdvanced4: 4,
    modeDefault: 5,
  },
}));

describe("ModeOptionCard", () => {
  it("shows all four advanced mode example slides", async () => {
    const { container } = await render(
      <ModeOptionCard
        isSelected
        label="Advanced"
        mode="advanced"
        onPress={jest.fn()}
      />,
    );

    const scrollView = container.queryAll((node) => node.type === "RCTScrollView")[0];
    expect(scrollView?.props.data).toEqual([1, 2, 3, 4]);
  });

  it("only enables carousel scrolling for the selected card", async () => {
    const { rerender, container } = await render(
      <ModeOptionCard
        isSelected={false}
        label="Advanced"
        mode="advanced"
        onPress={jest.fn()}
      />,
    );

    const getScrollView = () =>
      container.queryAll((node) => node.type === "RCTScrollView")[0];

    expect(getScrollView()?.props.scrollEnabled).toBe(false);

    await rerender(
      <ModeOptionCard
        isSelected
        label="Advanced"
        mode="advanced"
        onPress={jest.fn()}
      />,
    );

    expect(getScrollView()?.props.scrollEnabled).toBe(true);
  });
});
