import { StrictMode } from "react";
import { useButtonCustomizeControls } from "@/features/quick-panel/customize/hooks/useButtonCustomizeControls";
import { defaultButtonIdentifierAppearance } from "@/features/quick-panel/model/button-identifier-color";
import { s25PlusOneUi85Preset } from "@/features/quick-panel/model/preset";
import * as preferencesStorage from "@/features/quick-panel/store/preferences-storage";
import {
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity,
} from "@/features/quick-panel/store/preferences-storage";
import { act, renderHook } from "@testing-library/react-native";

describe("useButtonCustomizeControls", () => {
  it("restores saved slider and per-part appearance settings and persists changes", async () => {
    saveButtonCustomizeSettings({
      buttonIdentifierAppearance: {
        circle: { color: "#FFFFFF", opacity: 61 },
        icon: { color: "#1A2B3C", opacity: 80 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      buttonIdentifierArrangement: "apart",
      buttonPanelOpacity: 84,
      horizontalIdentifierPadding: 42,
      horizontalIdentifierPosition: 23,
      buttonIdentifierContentMode: "icon",
      verticalIdentifierPosition: 77,
    });

    const hook = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "buttons"),
    );

    expect(hook.result.current).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#FFFFFF", opacity: 61 },
        icon: { color: "#1A2B3C", opacity: 80 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      buttonPanelOpacity: 84,
      buttonIdentifierContentMode: "icon",
      identifierPositions: {
        arrangement: "apart",
        horizontal: 0.23,
        horizontalPadding: 0.42,
        vertical: 0.77,
      },
      placement: {
        buttonIdentifierArrangement: "apart",
        horizontalIdentifierPadding: 42,
        horizontalIdentifierPosition: 23,
        verticalIdentifierPosition: 77,
      },
    });

    await act(() => {
      hook.result.current.setButtonIdentifierAppearance({
        circle: { color: "#666666", opacity: 0 },
        icon: { color: "#336699", opacity: 142 },
        label: { color: "#FFDAA8", opacity: 95 },
      });
    });

    expect(loadButtonCustomizeSettings()).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#666666", opacity: 0 },
        icon: { color: "#336699", opacity: 70 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      buttonIdentifierArrangement: "apart",
      buttonPanelOpacity: 84,
      horizontalIdentifierPadding: 42,
      buttonIdentifierContentMode: "icon",
    });
  });

  it("keeps combined image intensity isolated while sharing per-part appearance and placement", async () => {
    saveButtonCustomizeSettings({
      buttonIdentifierAppearance: defaultButtonIdentifierAppearance,
      buttonIdentifierArrangement: "together",
      buttonPanelOpacity: 84,
      horizontalIdentifierPadding: 35,
      horizontalIdentifierPosition: 50,
      buttonIdentifierContentMode: "both",
      verticalIdentifierPosition: 50,
    });
    saveCombinedButtonImageIntensity(63);

    const buttons = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "buttons"),
    );
    const combined = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "combined"),
    );

    expect(buttons.result.current.buttonPanelOpacity).toBe(84);
    expect(combined.result.current.buttonPanelOpacity).toBe(63);

    await act(() => {
      combined.result.current.setButtonPanelOpacity(42);
      combined.result.current.commitButtonPanelOpacity(42);
      combined.result.current.setButtonIdentifierContentMode("icon");
      combined.result.current.setButtonIdentifierPlacement({
        buttonIdentifierArrangement: "apart",
        horizontalIdentifierPadding: 64,
        horizontalIdentifierPosition: 23,
        verticalIdentifierPosition: 77,
      });
      combined.result.current.setButtonIdentifierAppearance({
        circle: { color: "#D5BDF7", opacity: 82 },
        icon: { color: "#1A2B3C", opacity: 100 },
        label: { color: "#FFDAA8", opacity: 95 },
      });
    });

    expect(loadCombinedButtonImageIntensity()).toBe(42);
    expect(loadButtonCustomizeSettings()).toMatchObject({
      buttonPanelOpacity: 84,
      buttonIdentifierArrangement: "apart",
      buttonIdentifierAppearance: {
        circle: { color: "#D5BDF7", opacity: 82 },
        icon: { color: "#1A2B3C", opacity: 100 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      horizontalIdentifierPadding: 64,
      horizontalIdentifierPosition: 23,
      buttonIdentifierContentMode: "icon",
      verticalIdentifierPosition: 77,
    });

    const reloadedButtons = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "buttons"),
    );
    expect(reloadedButtons.result.current).toMatchObject({
      buttonPanelOpacity: 84,
      buttonIdentifierAppearance: {
        circle: { color: "#D5BDF7", opacity: 82 },
        icon: { color: "#1A2B3C", opacity: 100 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      buttonIdentifierContentMode: "icon",
      placement: {
        buttonIdentifierArrangement: "apart",
        horizontalIdentifierPadding: 64,
        horizontalIdentifierPosition: 23,
        verticalIdentifierPosition: 77,
      },
    });
  });

  it("defaults invalid combined image intensity to 78", async () => {
    saveCombinedButtonImageIntensity(Number.NaN);

    const combined = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "combined"),
    );

    expect(combined.result.current.buttonPanelOpacity).toBe(78);
  });

  it("commits transactional placement updates atomically with clamping", async () => {
    saveButtonCustomizeSettings({
      buttonIdentifierAppearance: defaultButtonIdentifierAppearance,
      buttonIdentifierArrangement: "together",
      buttonPanelOpacity: 78,
      horizontalIdentifierPadding: 35,
      horizontalIdentifierPosition: 50,
      buttonIdentifierContentMode: "both",
      verticalIdentifierPosition: 50,
    });
    const hook = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "buttons"),
    );

    await act(() =>
      hook.result.current.setButtonIdentifierPlacement({
        buttonIdentifierArrangement: "apart",
        horizontalIdentifierPadding: 112,
        horizontalIdentifierPosition: -5,
        verticalIdentifierPosition: 25,
      }),
    );

    expect(hook.result.current.identifierPositions).toEqual({
      arrangement: "apart",
      horizontal: 0,
      horizontalPadding: 1,
      vertical: 0.25,
    });
    expect(loadButtonCustomizeSettings()).toMatchObject({
      buttonIdentifierArrangement: "apart",
      horizontalIdentifierPadding: 100,
      horizontalIdentifierPosition: 0,
      verticalIdentifierPosition: 25,
    });
  });

  it("persists combined intensity only when its slider completes", async () => {
    saveCombinedButtonImageIntensity(63);
    const hook = await renderHook(() =>
      useButtonCustomizeControls(s25PlusOneUi85Preset, "combined"),
    );

    await act(() => hook.result.current.setButtonPanelOpacity(42));
    expect(hook.result.current.buttonPanelOpacity).toBe(42);
    expect(loadCombinedButtonImageIntensity()).toBe(63);

    await act(() => hook.result.current.commitButtonPanelOpacity(42));
    expect(loadCombinedButtonImageIntensity()).toBe(42);
  });

  it("persists settings exactly once per commit outside React state updaters under StrictMode", async () => {
    saveButtonCustomizeSettings({
      buttonIdentifierAppearance: defaultButtonIdentifierAppearance,
      buttonIdentifierArrangement: "together",
      buttonPanelOpacity: 78,
      horizontalIdentifierPadding: 35,
      horizontalIdentifierPosition: 50,
      buttonIdentifierContentMode: "both",
      verticalIdentifierPosition: 50,
    });
    const saveSpy = jest.spyOn(preferencesStorage, "saveButtonCustomizeSettings");
    try {
      const hook = await renderHook(
        () => useButtonCustomizeControls(s25PlusOneUi85Preset, "buttons"),
        { wrapper: StrictMode },
      );

      await act(() => hook.result.current.setButtonPanelOpacity(55));
      expect(saveSpy).not.toHaveBeenCalled();

      await act(() => hook.result.current.commitButtonPanelOpacity(55));
      expect(saveSpy).toHaveBeenCalledTimes(1);

      await act(() => hook.result.current.setButtonIdentifierContentMode("icon"));
      expect(saveSpy).toHaveBeenCalledTimes(2);

      await act(() =>
        hook.result.current.setButtonIdentifierPlacement({
          buttonIdentifierArrangement: "apart",
          horizontalIdentifierPadding: 40,
          horizontalIdentifierPosition: 30,
          verticalIdentifierPosition: 60,
        }),
      );
      expect(saveSpy).toHaveBeenCalledTimes(3);

      await act(() =>
        hook.result.current.setButtonIdentifierAppearance({
          circle: { color: "#112233", opacity: 80 },
          icon: { color: "#FFFFFF", opacity: 90 },
          label: { color: "#EEEEEE", opacity: 70 },
        }),
      );
      expect(saveSpy).toHaveBeenCalledTimes(4);
    } finally {
      saveSpy.mockRestore();
    }
  });
});
