import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSharedValue } from "react-native-reanimated";
import {
  colorKit,
  type ColorFormatsObject,
  type ColorPickerRef,
} from "reanimated-color-picker";
import type {
  ButtonIdentifierAppearance,
  ButtonIdentifierBackgroundTheme,
  ButtonIdentifierPart,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import {
  applyAppearanceQuickPreset,
  cancelAppearanceOpacityMatch,
  closeAppearanceHexEditor,
  commitAppearanceOpacity,
  commitAppearancePickerColor,
  confirmAppearanceHexEditor,
  createAppearanceDraft,
  getAppearanceEditedPart,
  getAppearanceHexPreviewColor,
  getAppearancePickerValue,
  getConfirmedAppearance,
  getLiveAppearanceOpacities,
  openAppearanceHexEditor,
  resolveEditedAppearancePart,
  restoreAppearanceDefaults,
  selectAppearancePart,
  selectAppearanceTab,
  startAppearanceOpacityMatch,
  undoAppearanceDefaults,
  undoAppearanceOpacityMatch,
  updateAppearanceHexText,
  type AppearanceDraftState,
  type AppearanceEditTab,
  type OpacityMatchState,
} from "../appearance-draft";
import type { AnimatedButtonIdentifierAppearance } from "../components/button-identifier-animated-appearance";

export type { AppearanceEditTab } from "../appearance-draft";

export interface ButtonAppearanceDraftState {
  activeTab: AppearanceEditTab;
  animatedAppearance: AnimatedButtonIdentifierAppearance;
  confirmDisabled: boolean;
  draft: ButtonIdentifierAppearance;
  editedPart: ButtonIdentifierPart;
  hexError: string | null;
  hexPreviewColor: string;
  hexText: string;
  initialPickerValue: string;
  isHexEditing: boolean;
  match: OpacityMatchState;
  startMatching: () => void;
  cancelMatching: () => void;
  undoMatch: () => void;
  undoDefaults?: () => void;
  pickerRef: React.RefObject<ColorPickerRef | null>;
  selectedPart: ButtonIdentifierPart;
  closeHexEditor: () => void;
  confirmHexEditor: () => void;
  handleHexChange: (text: string) => void;
  handleOpacityCancel: () => void;
  handleOpacityCommit: (value: number) => void;
  handleOpacityLiveChange: (value: number) => void;
  handlePartSelect: (part: ButtonIdentifierPart) => void;
  handlePickerChange: (colors: ColorFormatsObject) => void;
  handlePickerComplete: (colors: ColorFormatsObject) => void;
  handleQuickPresetSelect: (theme: ButtonIdentifierBackgroundTheme) => void;
  handleRestoreDefaults: () => void;
  handleTabChange: (tab: AppearanceEditTab) => void;
  openHexEditor: () => void;
  readConfirmedAppearance: () => ButtonIdentifierAppearance;
}

export function useButtonAppearanceDraft(
  initialAppearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
): ButtonAppearanceDraftState {
  const { t } = useTranslation();
  // Keep initial state bindings stable for opt-in capture seeding.
  const [activeTab] = useState<AppearanceEditTab>("quick");
  const [selectedPart] = useState<ButtonIdentifierPart>("circle");
  const [isHexEditing] = useState(false);
  const initialEditedPart = resolveEditedAppearancePart(
    activeTab,
    selectedPart,
    contentMode,
  );
  const [hexText] = useState<string>(initialAppearance[initialEditedPart].color);
  const [hexError] = useState<string | null>(null);

  const [draftState, setDraftState] = useState<AppearanceDraftState>(() =>
    createAppearanceDraft(initialAppearance, contentMode, {
      activeTab,
      selectedPart,
      isHexEditing,
      hexText,
      hexInvalid: hexError !== null,
    }),
  );
  const latestStateRef = useRef<AppearanceDraftState>(draftState);
  const [initialPickerValue] = useState<string>(() =>
    getAppearancePickerValue(draftState),
  );
  const pickerRef = useRef<ColorPickerRef>(null);

  const circleColor = useSharedValue(draftState.appearance.circle.color);
  const circleOpacity = useSharedValue(draftState.appearance.circle.opacity / 100);
  const iconColor = useSharedValue(draftState.appearance.icon.color);
  const iconOpacity = useSharedValue(draftState.appearance.icon.opacity / 100);
  const labelColor = useSharedValue(draftState.appearance.label.color);
  const labelOpacity = useSharedValue(draftState.appearance.label.opacity / 100);
  const activePartShared = useSharedValue<ButtonIdentifierPart>(
    getAppearanceEditedPart(draftState),
  );

  const applyState = (next: AppearanceDraftState) => {
    if (next === latestStateRef.current) return false;
    latestStateRef.current = next;
    setDraftState(next);
    return true;
  };

  const setColorShared = (part: ButtonIdentifierPart, color: string) => {
    if (part === "circle") circleColor.value = color;
    else if (part === "label") labelColor.value = color;
    else iconColor.value = color;
  };

  const syncAllSharedValues = (appearance: ButtonIdentifierAppearance) => {
    circleColor.value = appearance.circle.color;
    circleOpacity.value = appearance.circle.opacity / 100;
    iconColor.value = appearance.icon.color;
    iconOpacity.value = appearance.icon.opacity / 100;
    labelColor.value = appearance.label.color;
    labelOpacity.value = appearance.label.opacity / 100;
  };

  const syncPickerToState = (next: AppearanceDraftState) => {
    activePartShared.value = getAppearanceEditedPart(next);
    pickerRef.current?.setColor(getAppearancePickerValue(next), 0);
  };

  const handlePickerChange = (colors: ColorFormatsObject) => {
    "worklet";
    const nextColor = colorKit.runOnUI().HEX(colors.rgba, false).toUpperCase();
    const part = activePartShared.value;
    if (part === "circle") {
      circleColor.value = nextColor;
    } else if (part === "label") {
      labelColor.value = nextColor;
    } else {
      iconColor.value = nextColor;
    }
  };

  const handlePickerComplete = (colors: ColorFormatsObject) => {
    const next = commitAppearancePickerColor(
      latestStateRef.current,
      colorKit.HEX(colors.rgba, false),
      colors.hsv,
    );
    applyState(next);
    const part = getAppearanceEditedPart(next);
    setColorShared(part, next.appearance[part].color);
  };

  const handleTabChange = (tab: AppearanceEditTab) => {
    const next = selectAppearanceTab(latestStateRef.current, tab);
    if (!applyState(next)) return;
    syncPickerToState(next);
  };

  const handlePartSelect = (part: ButtonIdentifierPart) => {
    const next = selectAppearancePart(latestStateRef.current, part);
    applyState(next);
    if (next.activeTab === "parts") {
      syncPickerToState(next);
    }
  };

  const handleQuickPresetSelect = (theme: ButtonIdentifierBackgroundTheme) => {
    const next = applyAppearanceQuickPreset(latestStateRef.current, theme);
    applyState(next);
    circleColor.value = next.appearance.circle.color;
    if (next.contentMode !== "icon") {
      labelColor.value = next.appearance.label.color;
    }
  };

  const handleHexChange = (text: string) => {
    applyState(updateAppearanceHexText(latestStateRef.current, text));
  };

  const confirmHexEditor = () => {
    const next = confirmAppearanceHexEditor(latestStateRef.current);
    if (!applyState(next)) return;
    const part = getAppearanceEditedPart(next);
    setColorShared(part, next.appearance[part].color);
    pickerRef.current?.setColor(getAppearancePickerValue(next), 0);
  };

  const handleOpacityLiveChange = (value: number) => {
    const opacities = getLiveAppearanceOpacities(latestStateRef.current, value);
    circleOpacity.value = opacities.circle / 100;
    iconOpacity.value = opacities.icon / 100;
    labelOpacity.value = opacities.label / 100;
  };

  const handleOpacityCommit = (value: number) => {
    const next = commitAppearanceOpacity(latestStateRef.current, value);
    applyState(next);
    syncAllSharedValues(next.appearance);
  };

  const handleOpacityCancel = () => {
    syncAllSharedValues(latestStateRef.current.appearance);
  };

  const undoMatch = () => {
    const next = undoAppearanceOpacityMatch(latestStateRef.current);
    if (!applyState(next)) return;
    syncAllSharedValues(next.appearance);
  };

  const handleRestoreDefaults = () => {
    const next = restoreAppearanceDefaults(latestStateRef.current);
    applyState(next);
    syncAllSharedValues(next.appearance);
    syncPickerToState(next);
  };

  const handleUndoDefaults = () => {
    const next = undoAppearanceDefaults(latestStateRef.current);
    if (!applyState(next)) return;
    syncAllSharedValues(next.appearance);
    syncPickerToState(next);
  };

  return {
    activeTab: draftState.activeTab,
    animatedAppearance: {
      circleColor,
      circleOpacity,
      iconColor,
      iconOpacity,
      labelColor,
      labelOpacity,
    },
    confirmDisabled: draftState.hexInvalid,
    draft: draftState.appearance,
    editedPart: getAppearanceEditedPart(draftState),
    hexError: draftState.hexInvalid ? t("customize.appearanceHexInvalid") : null,
    hexPreviewColor: getAppearanceHexPreviewColor(draftState),
    hexText: draftState.hexText,
    initialPickerValue,
    isHexEditing: draftState.isHexEditing,
    match: draftState.match,
    startMatching: () =>
      applyState(startAppearanceOpacityMatch(latestStateRef.current)),
    cancelMatching: () =>
      applyState(cancelAppearanceOpacityMatch(latestStateRef.current)),
    undoMatch,
    undoDefaults: draftState.defaultsSnapshot ? handleUndoDefaults : undefined,
    pickerRef,
    selectedPart: draftState.selectedPart,
    closeHexEditor: () =>
      applyState(closeAppearanceHexEditor(latestStateRef.current)),
    confirmHexEditor,
    handleHexChange,
    handleOpacityCancel,
    handleOpacityCommit,
    handleOpacityLiveChange,
    handlePartSelect,
    handlePickerChange,
    handlePickerComplete,
    handleQuickPresetSelect,
    handleRestoreDefaults,
    handleTabChange,
    openHexEditor: () =>
      applyState(openAppearanceHexEditor(latestStateRef.current)),
    readConfirmedAppearance: () =>
      getConfirmedAppearance(latestStateRef.current),
  };
}
