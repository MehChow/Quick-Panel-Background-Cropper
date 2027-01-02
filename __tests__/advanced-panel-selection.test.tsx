import { AdvancedPanelSelection } from "@/features/quick-panel/calibration/advanced/components/AdvancedPanelSelection";
import type { ControlPanelId } from "@/features/quick-panel/model/types";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useState } from "react";
import { Appearance, Dimensions } from "react-native";
import i18n from "../i18next/i18next";

jest.mock("expo-image", () => ({ Image: jest.requireActual("react-native").View }));

const screenshot = { uri: "file:///quick-panel.png", width: 233, height: 504 };
const outerRect = { x: 10, y: 73, width: 213, height: 395, radius: 0 };
const ids: ControlPanelId[] = ["buttonBox", "brightness", "volume", "mediaPlayer"];
const original = Dimensions.get("window");

function Selection() {
  const [panels, setPanels] = useState(ids);
  return (
    <ThemeProvider>
      <AdvancedPanelSelection
        enabledPanels={panels}
        outerRect={outerRect}
        screenshot={screenshot}
        onEnabledPanelsChange={setPanels}
      />
    </ThemeProvider>
  );
}

afterEach(() => {
  jest.restoreAllMocks();
  Dimensions.set({ window: original });
});

for (const scheme of ["light", "dark"] as const) {
  it.each([
    ["es", 320, 568], ["en", 390, 844], ["zh", 600, 960],
  ] as const)("preserves %s switches and crop in " + scheme + " at %i dp", async (locale, width, height) => {
    Dimensions.set({ window: { ...original, width, height, fontScale: 1 } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    await i18n.changeLanguage(locale);
    await render(<Selection />);
    const labels = ids.map((id) => i18n.t(`panels.${id}`));
    const switches = () => screen.getAllByRole("switch");
    expect(switches().map((row) => row.props.accessibilityLabel)).toEqual(labels);
    expect(screen.getByText(i18n.t("setup.controlsSection"))).toBeTruthy();
    for (const id of [0, 2, 3, 1]) await fireEvent.press(switches()[id]);
    expect(screen.getAllByRole("switch", { checked: false })).toHaveLength(4);
    expect(screen.getAllByText(i18n.t("errors.selectControl"))).toHaveLength(1);
    for (const id of [3, 0]) await fireEvent.press(switches()[id]);
    for (const dismissal of ["tap", "back"]) {
      await fireEvent.press(screen.getByRole("button", { name: i18n.t("setup.peek") }));
      const card = screen.getByTestId("calibration-area-preview-card").props.style;
      expect(card.height).toBeCloseTo(Math.min(504, height * 0.8) - 5);
      expect(card.width / card.height).toBeCloseTo(213 / 395);
      const scale = card.height / outerRect.height;
      const image = screen.getByTestId("calibration-area-preview-image");
      expect(image.props.source.uri).toBe(screenshot.uri);
      expect(image.props.style.left).toBeCloseTo(-10 * scale);
      expect(image.props.style.top).toBeCloseTo(-73 * scale);
      if (dismissal === "tap") {
        await fireEvent.press(screen.getByRole("button", { name: i18n.t("setup.closePeek") }));
      } else {
        const modal = screen.container.queryAll((node) => node.type === "Modal")[0];
        await fireEvent(modal, "requestClose");
      }
      await waitFor(() => expect(screen.queryByTestId("calibration-area-preview-overlay")).toBeNull());
      expect(switches().map((row) => row.props.accessibilityState.checked)).toEqual([true, false, false, true]);
    }
  });
}
