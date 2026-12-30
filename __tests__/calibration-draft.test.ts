import {
  confirmCalibrationDraftOuterRect,
  createCalibrationDraftFromScreenshot,
  createInitialCalibrationDraft,
  getDraftPanelItems,
  getDraftPanelOrder,
  getDraftPanelRects,
  scaleCalibrationDraftToOuter,
  serializeCalibrationDraft,
  updateCalibrationDraftPanel,
  type SavedTargetCalibrations,
} from "@/features/quick-panel/store/calibration-draft";
import type {
  ActiveCalibrationDraft,
  AdvancedButtonsCalibration,
  AdvancedCalibration,
  AdvancedCombinedCalibration,
  AdvancedSnapGrid,
  ControlPanelRects,
  PanelRect,
} from "@/features/quick-panel/model/types";
import { visualOrder } from "@/features/quick-panel/model/preset";

const emptySaved: SavedTargetCalibrations = {
  advancedCalibration: null,
  advancedButtonsCalibration: null,
  advancedCombinedCalibration: null,
};

const grid: AdvancedSnapGrid = { columns: 4, rows: 5 };
const screenshot = { uri: "file:///panel.png", width: 200, height: 400 };
const outerRect: PanelRect = { x: 0, y: 0, width: 200, height: 400, radius: 0 };

const controlPanels: ControlPanelRects = {
  buttonBox: { x: 0, y: 0, width: 40, height: 40, radius: 0 },
  brightness: { x: 50, y: 0, width: 40, height: 40, radius: 0 },
  volume: { x: 100, y: 0, width: 40, height: 40, radius: 0 },
  mediaPlayer: { x: 150, y: 0, width: 40, height: 40, radius: 0 },
};

const button = {
  id: "button-1" as const,
  label: "Wi-Fi",
  customIconId: null,
  rect: { x: 0, y: 100, width: 40, height: 40, radius: 0 },
};

function createControlsPanels(): ControlPanelRects {
  return {
    mediaPlayer: { x: 0, y: 0, width: 180, height: 50, radius: 0 },
    buttonBox: { x: 60, y: 60, width: 180, height: 50, radius: 0 },
    brightness: { x: 0, y: 120, width: 180, height: 50, radius: 0 },
    volume: { x: 60, y: 180, width: 180, height: 50, radius: 0 },
  };
}

function createControlsDraft(panels: ControlPanelRects): ActiveCalibrationDraft {
  return {
    target: "controls",
    screenshot: { uri: "file:///screenshot.png", width: 240, height: 240 },
    outerRect: { x: 0, y: 0, width: 240, height: 240, radius: 0 },
    enabledControls: visualOrder,
    controlPanels: panels,
  };
}

const validCombinedDraft: Extract<ActiveCalibrationDraft, { target: "combined" }> = {
  target: "combined",
  screenshot,
  outerRect,
  enabledControls: ["buttonBox"],
  controlPanels,
  buttons: [button],
};

describe("calibration draft module", () => {
  it("creates first-use drafts for all three targets", () => {
    expect(
      createCalibrationDraftFromScreenshot("controls", screenshot, outerRect, emptySaved),
    ).toEqual({
      target: "controls",
      screenshot,
      outerRect,
      enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
      controlPanels: null,
    });
    expect(
      createCalibrationDraftFromScreenshot("buttons", screenshot, outerRect, emptySaved),
    ).toEqual({
      target: "buttons",
      screenshot,
      outerRect,
      buttons: [],
    });
    expect(
      createCalibrationDraftFromScreenshot("combined", screenshot, outerRect, emptySaved),
    ).toEqual({
      target: "combined",
      screenshot,
      outerRect,
      enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
      controlPanels: null,
      buttons: [],
    });
  });

  it("seeds initial recalibration drafts from each target's saved calibration without cross-target bleed", () => {
    const savedControls: AdvancedCalibration = {
      screenshotWidth: 100,
      screenshotHeight: 200,
      grid,
      outerRect: { x: 0, y: 0, width: 100, height: 200, radius: 0 },
      enabledPanels: ["buttonBox"],
      panels: controlPanels,
    };
    const savedButtons: AdvancedButtonsCalibration = {
      screenshotWidth: 100,
      screenshotHeight: 200,
      grid,
      outerRect: { x: 10, y: 10, width: 80, height: 180, radius: 0 },
      buttons: [button],
    };
    const savedCombined: AdvancedCombinedCalibration = {
      screenshotWidth: 100,
      screenshotHeight: 200,
      grid: { columns: 4, rows: 6 },
      outerRect: { x: 0, y: 0, width: 100, height: 200, radius: 0 },
      enabledControls: ["volume"],
      controlPanels,
      buttons: [button],
    };
    const saved: SavedTargetCalibrations = {
      advancedCalibration: savedControls,
      advancedButtonsCalibration: savedButtons,
      advancedCombinedCalibration: savedCombined,
    };

    expect(createInitialCalibrationDraft("controls", saved)).toMatchObject({
      target: "controls",
      screenshot: null,
      enabledControls: ["buttonBox"],
      controlPanels,
    });
    expect(createInitialCalibrationDraft("buttons", saved)).toMatchObject({
      target: "buttons",
      screenshot: null,
      buttons: [button],
    });
    expect(createInitialCalibrationDraft("combined", saved)).toMatchObject({
      target: "combined",
      screenshot: null,
      enabledControls: ["volume"],
      controlPanels,
      buttons: [button],
    });
  });

  it("scales saved outer areas and panel families to a new screenshot across targets", () => {
    const savedCombined: AdvancedCombinedCalibration = {
      screenshotWidth: 100,
      screenshotHeight: 200,
      grid: { columns: 4, rows: 6 },
      outerRect: { x: 0, y: 0, width: 100, height: 200, radius: 0 },
      enabledControls: ["buttonBox"],
      controlPanels: {
        buttonBox: { x: 10, y: 20, width: 30, height: 40, radius: 7 },
        brightness: { x: 0, y: 0, width: 1, height: 1, radius: 0 },
        volume: { x: 0, y: 0, width: 1, height: 1, radius: 0 },
        mediaPlayer: { x: 0, y: 0, width: 1, height: 1, radius: 0 },
      },
      buttons: [
        { ...button, rect: { x: 40, y: 80, width: 20, height: 30, radius: 0 } },
      ],
    };
    const savedButtons: AdvancedButtonsCalibration = {
      screenshotWidth: 100,
      screenshotHeight: 200,
      grid,
      outerRect: { x: 0, y: 0, width: 100, height: 200, radius: 0 },
      buttons: savedCombined.buttons,
    };

    const combinedDraft = createCalibrationDraftFromScreenshot(
      "combined",
      screenshot,
      outerRect,
      { ...emptySaved, advancedCombinedCalibration: savedCombined },
    );
    expect(combinedDraft.target).toBe("combined");
    if (combinedDraft.target === "combined") {
      expect(combinedDraft.outerRect).toEqual(outerRect);
      expect(combinedDraft.controlPanels?.buttonBox).toEqual({
        x: 20,
        y: 40,
        width: 60,
        height: 80,
        radius: 7,
      });
      expect(combinedDraft.buttons[0].rect).toEqual({
        x: 80,
        y: 160,
        width: 40,
        height: 60,
        radius: 0,
      });
    }

    const buttonsDraft = createCalibrationDraftFromScreenshot(
      "buttons",
      screenshot,
      outerRect,
      { ...emptySaved, advancedButtonsCalibration: savedButtons },
    );
    expect(buttonsDraft.target).toBe("buttons");
    if (buttonsDraft.target === "buttons") {
      expect(buttonsDraft.buttons[0].rect).toEqual({
        x: 80,
        y: 160,
        width: 40,
        height: 60,
        radius: 0,
      });
    }
  });

  it("rescales initialized panels when the outer area changes", () => {
    const rescaled = scaleCalibrationDraftToOuter(validCombinedDraft, {
      x: 20,
      y: 40,
      width: 100,
      height: 200,
      radius: 0,
    });

    expect(rescaled.target).toBe("combined");
    if (rescaled.target === "combined") {
      expect(rescaled.controlPanels?.buttonBox).toEqual({
        x: 20,
        y: 40,
        width: 20,
        height: 20,
        radius: 0,
      });
      expect(rescaled.buttons[0].rect).toEqual({
        x: 20,
        y: 90,
        width: 20,
        height: 20,
        radius: 0,
      });
    }
  });

  it("initializes Control geometry on outer confirm and exposes ordered mixed panel data", () => {
    const initial = createCalibrationDraftFromScreenshot(
      "combined",
      screenshot,
      outerRect,
      emptySaved,
    );
    expect(initial.target).toBe("combined");
    if (initial.target !== "combined") return;
    const confirmed = confirmCalibrationDraftOuterRect({
      ...initial,
      enabledControls: ["buttonBox", "brightness"],
      buttons: [button],
    });

    expect(confirmed?.target).toBe("combined");
    if (confirmed?.target === "combined") {
      expect(confirmed.controlPanels).not.toBeNull();
      expect(getDraftPanelOrder(confirmed)).toEqual([
        "buttonBox",
        "brightness",
        "button-1",
      ]);
      expect(getDraftPanelItems(confirmed).map((item) => item.id)).toEqual([
        "buttonBox",
        "brightness",
        "button-1",
      ]);
      expect(Object.keys(getDraftPanelRects(confirmed) ?? {})).toEqual([
        "buttonBox",
        "brightness",
        "button-1",
      ]);
    }
  });

  it("ignores panel updates for disabled Controls while updating enabled Controls and Buttons", () => {
    const nextDisabled = updateCalibrationDraftPanel(
      validCombinedDraft,
      "volume",
      { x: 1, y: 2, width: 30, height: 30, radius: 0 },
    );
    expect(nextDisabled).toBe(validCombinedDraft);

    const movedButton = { x: 10, y: 120, width: 40, height: 40, radius: 0 };
    const nextButton = updateCalibrationDraftPanel(
      validCombinedDraft,
      "button-1",
      movedButton,
    );
    expect(nextButton?.target).toBe("combined");
    if (nextButton?.target === "combined") {
      expect(nextButton.buttons[0].rect).toEqual(movedButton);
      expect(nextButton.controlPanels).toEqual(validCombinedDraft.controlPanels);
    }
  });

  it("accepts Controls panels that only exceed the outer edge by floating point noise", () => {
    const panels = createControlsPanels();
    panels.buttonBox.width = 180.0000004;
    panels.volume.width = 180.0000004;

    const result = serializeCalibrationDraft(createControlsDraft(panels), grid);

    expect(result.ok).toBe(true);
  });

  it("requires at least one valid Button for Buttons-only drafts", () => {
    const empty = serializeCalibrationDraft(
      {
        target: "buttons",
        screenshot: { uri: "file:///screenshot.png", width: 100, height: 100 },
        outerRect: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
        buttons: [],
      },
      grid,
    );
    const valid = serializeCalibrationDraft(
      {
        target: "buttons",
        screenshot: { uri: "file:///screenshot.png", width: 100, height: 100 },
        outerRect: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
        buttons: [
          {
            id: "button-1",
            label: "Wi-Fi",
            customIconId: null,
            rect: { x: 0, y: 0, width: 40, height: 40, radius: 0 },
          },
        ],
      },
      grid,
    );

    expect(empty).toEqual({ ok: false, errorKey: "errors.invalidAdvancedPanels" });
    expect(valid.ok).toBe(true);
    if (valid.ok && valid.target === "buttons") {
      expect(valid.calibration.buttons).toHaveLength(1);
    }
  });

  it("rejects incomplete or overlapping Combined geometry while ignoring disabled Controls", () => {
    expect(
      serializeCalibrationDraft(
        { ...validCombinedDraft, enabledControls: [] },
        { columns: 4, rows: 6 },
      ),
    ).toEqual({ ok: false, errorKey: "errors.selectControl" });
    expect(
      serializeCalibrationDraft(
        { ...validCombinedDraft, buttons: [] },
        { columns: 4, rows: 6 },
      ),
    ).toEqual({ ok: false, errorKey: "errors.selectCombinedButton" });
    expect(
      serializeCalibrationDraft(
        {
          ...validCombinedDraft,
          controlPanels: {
            ...controlPanels,
            buttonBox: { ...controlPanels.buttonBox, x: -1 },
          },
        },
        { columns: 4, rows: 6 },
      ).ok,
    ).toBe(false);
    expect(
      serializeCalibrationDraft(
        {
          ...validCombinedDraft,
          controlPanels: {
            ...controlPanels,
            buttonBox: { ...controlPanels.buttonBox, y: 100 },
          },
        },
        { columns: 4, rows: 6 },
      ).ok,
    ).toBe(false);
    expect(
      serializeCalibrationDraft(
        {
          ...validCombinedDraft,
          controlPanels: {
            ...controlPanels,
            brightness: { ...controlPanels.brightness, x: 10 },
          },
          enabledControls: ["buttonBox", "brightness"],
        },
        { columns: 4, rows: 6 },
      ).ok,
    ).toBe(false);
    expect(
      serializeCalibrationDraft(
        {
          ...validCombinedDraft,
          buttons: [
            button,
            {
              id: "button-2",
              label: "Bluetooth",
              customIconId: null,
              rect: { x: 10, y: 100, width: 40, height: 40, radius: 0 },
            },
          ],
        },
        { columns: 4, rows: 6 },
      ).ok,
    ).toBe(false);

    // Disabled Control overlapping an enabled Control does not fail serialization,
    // and its rectangle is still preserved on save.
    const overlappingDisabled = { ...controlPanels.brightness, x: 10 };
    const result = serializeCalibrationDraft(
      {
        ...validCombinedDraft,
        controlPanels: { ...controlPanels, brightness: overlappingDisabled },
        enabledControls: ["buttonBox"],
      },
      { columns: 4, rows: 6 },
    );
    expect(result.ok).toBe(true);
    if (result.ok && result.target === "combined") {
      expect(result.calibration.controlPanels.brightness).toEqual(overlappingDisabled);
    }
  });

  it("stores target grids without snapping preferences across all three targets", () => {
    const controlsResult = serializeCalibrationDraft(
      createControlsDraft(createControlsPanels()),
      grid,
    );
    const buttonsResult = serializeCalibrationDraft(
      {
        target: "buttons",
        screenshot: { uri: "file:///screenshot.png", width: 100, height: 100 },
        outerRect: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
        buttons: [
          {
            id: "button-1",
            label: "Wi-Fi",
            customIconId: null,
            rect: { x: 0, y: 0, width: 40, height: 40, radius: 0 },
          },
        ],
      },
      grid,
    );
    const combinedResult = serializeCalibrationDraft(validCombinedDraft, {
      columns: 4,
      rows: 6,
    });

    for (const res of [controlsResult, buttonsResult, combinedResult]) {
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.calibration).not.toHaveProperty("isGridEnabled");
        expect(res.calibration.grid).not.toHaveProperty("snapSensitivity");
        expect(res.calibration).not.toHaveProperty("snapSensitivity");
      }
    }
  });
});
