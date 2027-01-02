import { renderHook, act } from "@testing-library/react-native";
import {
  loadCalibrations,
  loadLastExportedAdvancedTarget,
  loadLastExportedMode,
  saveCalibrations,
  saveLastExportedAdvancedTarget,
  saveLastExportedMode,
  type SavedCalibrations,
} from "@/features/quick-panel/store/calibration-storage";
import {
  acknowledgeReleaseAnnouncement,
  loadAcknowledgedReleaseAnnouncement,
  usePlayUpdatePreferences,
} from "@/features/quick-panel/store/launch-storage";
import {
  hasSeenHelp,
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  loadLastImageDiskCacheClearAt,
  loadSeenHelp,
  loadSnapSensitivity,
  markHelpSeen,
  saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity,
  saveLastImageDiskCacheClearAt,
  saveSnapSensitivity,
  type ButtonCustomizeSettings,
} from "@/features/quick-panel/store/preferences-storage";

interface MmkvTestGlobal {
  __mmkvStore?: Map<string, boolean | string>;
}

const rect = {
  height: 600,
  radius: 12,
  width: 300,
  x: 10,
  y: 20,
};

const advancedControlPanels = {
  buttonBox: { x: 20, y: 40, width: 100, height: 120, radius: 0 },
  brightness: { x: 20, y: 180, width: 200, height: 80, radius: 0 },
  volume: { x: 240, y: 40, width: 60, height: 220, radius: 0 },
  mediaPlayer: { x: 20, y: 280, width: 280, height: 160, radius: 0 },
};

const currentCalibrations = {
  default: { rect },
  advancedControls: {
    screenshotWidth: 1080,
    screenshotHeight: 2340,
    grid: { columns: 5, rows: 6 },
    outerRect: rect,
    panels: advancedControlPanels,
    enabledPanels: ["buttonBox", "brightness", "volume", "mediaPlayer"],
  },
  advancedButtons: {
    screenshotWidth: 1080,
    screenshotHeight: 2340,
    grid: { columns: 2, rows: 2 },
    outerRect: rect,
    buttons: [
      {
        id: "button-1",
        label: "Wi-Fi",
        customIconId: null,
        rect: { x: 20, y: 40, width: 120, height: 120, radius: 0 },
      },
      {
        id: "button-2",
        label: "快速分享",
        customIconId: "share-2",
        rect: { x: 150, y: 40, width: 120, height: 120, radius: 0 },
      },
    ],
  },
  advancedCombined: {
    screenshotWidth: 1080,
    screenshotHeight: 2340,
    grid: { columns: 4, rows: 6 },
    outerRect: rect,
    enabledControls: ["buttonBox", "brightness"],
    controlPanels: advancedControlPanels,
    buttons: [
      {
        id: "button-1",
        label: "Wi-Fi",
        customIconId: null,
        rect: { x: 20, y: 460, width: 120, height: 120, radius: 0 },
      },
    ],
  },
} satisfies SavedCalibrations;

describe("storage", () => {
  it.each([undefined, "bad", "-1", "Infinity", "NaN"])(
    "returns null for invalid image disk-cache timestamps: %s",
    (value) => {
      const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
        .__mmkvStore;
      if (value === undefined) {
        mmkvStore?.delete("quick-panel.last-image-disk-cache-clear-at");
      } else {
        mmkvStore?.set("quick-panel.last-image-disk-cache-clear-at", value);
      }

      expect(loadLastImageDiskCacheClearAt()).toBeNull();
    },
  );

  it("round-trips the independent image disk-cache timestamp", () => {
    saveLastImageDiskCacheClearAt(123456789);

    expect(loadLastImageDiskCacheClearAt()).toBe(123456789);
    expect(loadCalibrations()).toEqual({
      default: null,
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    });
  });

  it.each([undefined, "", "off", "medium", "2"])(
    "normalizes snap sensitivity %p to Balanced",
    (value) => {
      const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
        .__mmkvStore;
      if (value === undefined) {
        mmkvStore?.delete("quick-panel.snap-sensitivity");
      } else {
        mmkvStore?.set("quick-panel.snap-sensitivity", value);
      }

      expect(loadSnapSensitivity()).toBe("balanced");
    },
  );

  it.each(["low", "balanced", "strong"] as const)(
    "round-trips global snap sensitivity %s independently",
    (value) => {
      saveSnapSensitivity(value);

      expect(loadSnapSensitivity()).toBe(value);
      expect(loadCalibrations()).toEqual({
        default: null,
        advancedControls: null,
        advancedButtons: null,
        advancedCombined: null,
      });
    },
  );

  it("stores the acknowledged release announcement independently", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.delete("quick-panel.acknowledged-release-announcement");

    expect(loadAcknowledgedReleaseAnnouncement()).toBeNull();

    saveCalibrations(currentCalibrations);
    saveLastExportedMode("advanced");
    saveLastExportedAdvancedTarget("buttons");
    markHelpSeen("calibration-outer");
    acknowledgeReleaseAnnouncement("v1.6.0-custom-label-preset-icons-announcement");

    expect(loadAcknowledgedReleaseAnnouncement()).toBe(
      "v1.6.0-custom-label-preset-icons-announcement",
    );
    expect(loadCalibrations()).toEqual(currentCalibrations);
    expect(loadLastExportedMode()).toBe("advanced");
    expect(loadLastExportedAdvancedTarget()).toBe("buttons");
    expect(hasSeenHelp("calibration-outer")).toBe(true);
  });

  it("round-trips Buttons-only customization settings with independent per-part appearance", () => {
    const settings: ButtonCustomizeSettings = {
      buttonIdentifierAppearance: {
        circle: { color: "#D5BDF7", opacity: 82 },
        icon: { color: "#1A2B3C", opacity: 100 },
        label: { color: "#FFDAA8", opacity: 0 },
      },
      buttonIdentifierArrangement: "apart",
      buttonPanelOpacity: 84,
      horizontalIdentifierPadding: 42,
      horizontalIdentifierPosition: 23,
      buttonIdentifierContentMode: "icon",
      verticalIdentifierPosition: 77,
    };

    saveButtonCustomizeSettings(settings);

    expect(loadButtonCustomizeSettings()).toEqual(settings);
  });

  it.each(["split", "", 1, null, undefined])(
    "defaults invalid or missing arrangement %p to together and invalid padding to 35",
    (savedArrangement) => {
      const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
        .__mmkvStore;
      mmkvStore?.set(
        "quick-panel.button-customize-settings",
        JSON.stringify({
          buttonIdentifierArrangement: savedArrangement,
          horizontalIdentifierPadding: -5,
        }),
      );

      expect(loadButtonCustomizeSettings()).toMatchObject({
        buttonIdentifierArrangement: "together",
        horizontalIdentifierPadding: 35,
      });
    },
  );

  it.each([
    [true, "both"],
    [false, "none"],
  ] as const)("migrates legacy identifier visibility %s", (saved, expected) => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.button-customize-settings",
      JSON.stringify({ showButtonIdentifiers: saved }),
    );

    expect(loadButtonCustomizeSettings().buttonIdentifierContentMode)
      .toBe(expected);
  });

  it.each(["text", "", 1, null])(
    "defaults invalid identifier content mode %p to both",
    (saved) => {
      const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
        .__mmkvStore;
      mmkvStore?.set(
        "quick-panel.button-customize-settings",
        JSON.stringify({ buttonIdentifierContentMode: saved }),
      );

      expect(loadButtonCustomizeSettings().buttonIdentifierContentMode)
        .toBe("both");
    },
  );

  it.each([
    [
      {
        buttonIdentifierBackgroundTheme: "light",
        buttonIdentifierColor: "#1a2b3c",
        buttonIdentifierOpacity: 61,
        buttonPanelOpacity: 84,
      },
      {
        circle: { color: "#FFFFFF", opacity: 61 },
        icon: { color: "#1A2B3C", opacity: 61 },
        label: { color: "#FFFFFF", opacity: 61 },
      },
      84,
    ],
    [
      {
        buttonIdentifierBackgroundTheme: "auto",
        buttonIdentifierColor: "bad",
        buttonPanelOpacity: 84,
      },
      {
        circle: { color: "#666666", opacity: 70 },
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      },
      84,
    ],
    [
      {
        buttonIdentifierAppearance: {
          circle: { color: "#13767f", opacity: 82 },
          icon: { color: "#2e1c45", opacity: 100 },
          label: { color: "#ffdaa8", opacity: 95 },
        },
        buttonIdentifierOpacity: 10,
        buttonPanelOpacity: 84,
      },
      {
        circle: { color: "#13767F", opacity: 82 },
        icon: { color: "#2E1C45", opacity: 100 },
        label: { color: "#FFDAA8", opacity: 95 },
      },
      84,
    ],
  ])("normalizes per-part appearance without multiplying by retired group fade", (
    saved,
    appearance,
    opacity,
  ) => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal).__mmkvStore;
    mmkvStore?.set("quick-panel.button-customize-settings", JSON.stringify(saved));
    expect(loadButtonCustomizeSettings()).toMatchObject({
      buttonIdentifierAppearance: appearance,
      buttonPanelOpacity: opacity,
    });
  });

  it("ignores every old calibration format but preserves other preferences", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set("quick-panel.is-calibrated", true);
    mmkvStore?.set("quick-panel.calibration-rect", JSON.stringify(rect));
    mmkvStore?.set(
      "quick-panel.calibrations-v2",
      JSON.stringify({ version: 2, default: { rect }, advanced: null }),
    );
    mmkvStore?.set(
      "quick-panel.calibrations-v3",
      JSON.stringify({
        version: 3,
        ...currentCalibrations,
      }),
    );
    mmkvStore?.set("quick-panel.last-exported-mode", "advanced");
    mmkvStore?.set("quick-panel.last-exported-advanced-target", "buttons");
    mmkvStore?.set(
      "quick-panel.seen-help",
      JSON.stringify({ "calibration-outer": true }),
    );

    expect(loadCalibrations()).toEqual({
      default: null,
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    });
    expect(loadLastExportedMode()).toBe("advanced");
    expect(loadLastExportedAdvancedTarget()).toBe("buttons");
    expect(hasSeenHelp("calibration-outer")).toBe(true);
  });

  it("round-trips the current payload without a version discriminator", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    saveCalibrations(currentCalibrations);

    const serialized = mmkvStore?.get("quick-panel.calibrations");
    expect(typeof serialized).toBe("string");
    const parsed = JSON.parse(serialized as string) as Record<string, unknown>;
    expect(parsed).toEqual(currentCalibrations);
    expect(parsed).not.toHaveProperty("version");
    expect(parsed).not.toHaveProperty("schemaVersion");
    expect(parsed).not.toHaveProperty("geometryVersion");
    expect(mmkvStore?.has("quick-panel.calibrations-v3")).toBe(false);

    expect(loadCalibrations()).toEqual(currentCalibrations);
  });

  it("keeps snap sensitivity outside serialized calibration geometry", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    saveCalibrations(currentCalibrations);
    saveSnapSensitivity("strong");

    const serialized = JSON.parse(
      mmkvStore?.get("quick-panel.calibrations") as string,
    ) as Record<string, unknown>;
    expect(serialized).not.toHaveProperty("snapSensitivity");
    for (const branch of ["advancedControls", "advancedButtons", "advancedCombined"]) {
      const calibration = serialized[branch] as Record<string, unknown>;
      expect(calibration).not.toHaveProperty("snapSensitivity");
      expect(calibration.grid).not.toHaveProperty("snapSensitivity");
    }
    expect(loadSnapSensitivity()).toBe("strong");
  });

  it("ignores retired snapping preferences without losing calibration data", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.calibrations",
      JSON.stringify({
        ...currentCalibrations,
        advancedControls: {
          ...currentCalibrations.advancedControls,
          isGridEnabled: false,
        },
        advancedButtons: {
          ...currentCalibrations.advancedButtons,
          isGridEnabled: true,
        },
      }),
    );

    const loaded = loadCalibrations();
    expect(loaded).toEqual(currentCalibrations);
    expect(loaded.advancedControls).not.toHaveProperty("isGridEnabled");
    expect(loaded.advancedButtons).not.toHaveProperty("isGridEnabled");

    saveCalibrations(loaded);
    const serialized = JSON.parse(
      mmkvStore?.get("quick-panel.calibrations") as string,
    ) as Record<string, Record<string, unknown>>;
    expect(serialized.advancedControls).not.toHaveProperty("isGridEnabled");
    expect(serialized.advancedButtons).not.toHaveProperty("isGridEnabled");
  });

  it("keeps valid branches and rejects invalid branches in the current payload", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.calibrations",
      JSON.stringify({
        default: { rect },
        advancedControls: {
          screenshotWidth: 1080,
          screenshotHeight: 2340,
          grid: { columns: 5, rows: 6 },
          outerRect: null,
          panels: null,
        },
        advancedButtons: {
          screenshotWidth: 1080,
          screenshotHeight: 2340,
          grid: { columns: 2, rows: 2 },
          outerRect: rect,
          buttons: [],
        },
      }),
    );

    expect(loadCalibrations()).toEqual({
      default: { rect },
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    });
  });

  it("rejects a Buttons branch when custom icon metadata is missing", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.calibrations",
      JSON.stringify({
        default: { rect },
        advancedControls: currentCalibrations.advancedControls,
        advancedButtons: {
          ...currentCalibrations.advancedButtons,
          buttons: [
            {
              id: "button-1",
              label: "My scene",
              rect: { x: 20, y: 40, width: 120, height: 120, radius: 0 },
            },
          ],
        },
      }),
    );

    expect(loadCalibrations()).toEqual({
      default: { rect },
      advancedControls: currentCalibrations.advancedControls,
      advancedButtons: null,
      advancedCombined: null,
    });
  });

  it.each([
    ["Wi-Fi", "share-2"],
    ["快速分享", "not-a-lucide-button-icon"],
  ])("rejects invalid icon metadata for %s", (label, customIconId) => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.calibrations",
      JSON.stringify({
        ...currentCalibrations,
        advancedButtons: {
          ...currentCalibrations.advancedButtons,
          buttons: [{
            ...currentCalibrations.advancedButtons.buttons[0],
            label,
            customIconId,
          }],
        },
      }),
    );

    expect(loadCalibrations().advancedButtons).toBeNull();
  });

  it("returns an empty current payload when its JSON is malformed", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set("quick-panel.calibrations", "{bad json");

    expect(loadCalibrations()).toEqual({
      default: null,
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    });
  });

  it("loads v1.2.0 calibrations with a null combined branch", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    const { advancedCombined: _advancedCombined, ...v12Calibrations } = currentCalibrations;
    mmkvStore?.set("quick-panel.calibrations", JSON.stringify(v12Calibrations));
    mmkvStore?.set("quick-panel.last-exported-advanced-target", "combined");

    expect(loadCalibrations()).toMatchObject({
      default: expect.anything(),
      advancedControls: expect.anything(),
      advancedButtons: expect.anything(),
      advancedCombined: null,
    });
    expect(loadLastExportedAdvancedTarget()).toBe("combined");
  });

  it.each([64, -1, 101, Number.NaN, "not-a-number"]) (
    "normalizes combined Button image intensity %p",
    (value) => {
      const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
        .__mmkvStore;
      mmkvStore?.set(
        "quick-panel.combined-button-image-intensity",
        String(value),
      );

      expect(loadCombinedButtonImageIntensity()).toBe(value === 64 ? 64 : 60);
    },
  );

  it("round-trips combined Button image intensity", () => {
    saveCombinedButtonImageIntensity(64);
    expect(loadCombinedButtonImageIntensity()).toBe(64);
  });

  it("rejects only an invalid combined branch", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set(
      "quick-panel.calibrations",
      JSON.stringify({
        ...currentCalibrations,
        advancedCombined: {
          ...currentCalibrations.advancedCombined,
          enabledControls: [],
        },
      }),
    );

    expect(loadCalibrations()).toEqual({
      default: currentCalibrations.default,
      advancedControls: currentCalibrations.advancedControls,
      advancedButtons: currentCalibrations.advancedButtons,
      advancedCombined: null,
    });
  });

  it("ignores unknown or malformed seen-help entries while preserving valid help acknowledgements", () => {
    const mmkvStore = (globalThis as typeof globalThis & MmkvTestGlobal)
      .__mmkvStore;
    mmkvStore?.set("quick-panel.seen-help", "{bad json");
    expect(loadSeenHelp()).toEqual({});
    expect(hasSeenHelp("select-mode")).toBe(false);

    mmkvStore?.set(
      "quick-panel.seen-help",
      JSON.stringify({ "select-mode": true, "unknown-entry": true, "calibration-outer": "yes" }),
    );
    expect(loadSeenHelp()).toEqual({ "select-mode": true });

    markHelpSeen("customize-image-placement");
    expect(loadSeenHelp()).toEqual({
      "select-mode": true,
      "customize-image-placement": true,
    });
    expect(hasSeenHelp("customize-image-placement")).toBe(true);
  });

  it("derives Play update announcement acknowledgement from the supplied announcement ID", async () => {
    const { result, rerender } = await renderHook(
      ({ id }: { id: string }) => usePlayUpdatePreferences(id),
      { initialProps: { id: "release-a" } },
    );

    expect(result.current.announcementAcknowledged).toBe(false);
    expect(result.current.declinedVersion).toBeUndefined();

    await act(() => {
      acknowledgeReleaseAnnouncement("release-a");
      result.current.setDeclinedVersion("42");
    });

    expect(result.current.announcementAcknowledged).toBe(true);
    expect(result.current.declinedVersion).toBe("42");

    await rerender({ id: "release-b" });
    expect(result.current.announcementAcknowledged).toBe(false);
  });

  it("keeps MMKV instantiation strictly lazy when loading domain storage modules", () => {
    const mmkvModule = jest.requireMock("react-native-mmkv") as {
      createMMKV: (config?: { id?: string }) => unknown;
    };
    const spy = jest.spyOn(mmkvModule, "createMMKV");
    try {
      jest.isolateModules(() => {
        jest.requireActual("@/features/quick-panel/store/startup-storage");
        jest.requireActual("@/features/quick-panel/store/calibration-storage");
        jest.requireActual("@/features/quick-panel/store/preferences-storage");
        jest.requireActual("@/features/quick-panel/store/launch-storage");
      });
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });
});
