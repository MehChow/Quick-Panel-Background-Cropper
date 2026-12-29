import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSharedValue } from "react-native-reanimated";
import {
  colorKit,
  type ColorFormatsObject,
  type ColorPickerRef,
} from "reanimated-color-picker";
import {
  applyNeutralPresetToAppearance,
  cloneButtonIdentifierAppearance,
  formatHsvString,
  getVisibleIdentifierParts,
  hasMixedVisibleOpacity,
  hexToHsv,
  normalizeButtonIdentifierColor,
  parseHsvString,
  restoreDefaultAppearanceForPart,
  restoreDefaultAppearanceForQuick,
  type ButtonIdentifierAppearance,
  type ButtonIdentifierBackgroundTheme,
  type ButtonIdentifierPart,
  type HsvColor,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { AnimatedButtonIdentifierAppearance } from "../components/button-identifier-animated-appearance";

export type AppearanceEditTab = "quick" | "parts";

type OpacityMatch = "pending" | Record<ButtonIdentifierPart, number> | null;

interface DefaultsSnapshot {
  appearance: ButtonIdentifierAppearance;
  hsv: Record<ButtonIdentifierPart, HsvColor>;
  match: OpacityMatch;
  hexText: string;
  hexError: string | null;
}

export interface ButtonAppearanceDraftState {
  activeTab: AppearanceEditTab;
  animatedAppearance: AnimatedButtonIdentifierAppearance;
  confirmDisabled: boolean;
  draft: ButtonIdentifierAppearance;
  editedPart: ButtonIdentifierPart;
  hexError: string | null;
  hexText: string;
  initialPickerValue: string;
  isHexEditing: boolean;
  match: OpacityMatch;
  startMatching: () => void;
  cancelMatching: () => void;
  undoMatch: () => void;
  undoDefaults?: () => void;
  pickerRef: React.RefObject<ColorPickerRef | null>;
  selectedPart: ButtonIdentifierPart;
  closeHexEditor: () => void;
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

function toPickerColorValue(color: string, hsv: HsvColor): string {
  return hsv.v <= 0.001 ? formatHsvString(hsv) : color;
}

export function useButtonAppearanceDraft(
  initialAppearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
): ButtonAppearanceDraftState {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<AppearanceEditTab>("quick");
  const [selectedPart, setSelectedPart] = useState<ButtonIdentifierPart>("circle");
  const resolvedSelectedPart: ButtonIdentifierPart =
    contentMode === "icon" && selectedPart === "label" ? "circle" : selectedPart;
  const editedPart: ButtonIdentifierPart =
    activeTab === "quick" ? "icon" : resolvedSelectedPart;

  const [draft, setDraft] = useState<ButtonIdentifierAppearance>(() =>
    cloneButtonIdentifierAppearance(initialAppearance),
  );
  const [match, setMatch] = useState<OpacityMatch>(null);
  const [defaultsSnapshot, setDefaultsSnapshot] = useState<DefaultsSnapshot | null>(null);
  const visibleParts = getVisibleIdentifierParts(contentMode);
  const latestDraftRef = useRef<ButtonIdentifierAppearance>(draft);
  const editedPartRef = useRef<ButtonIdentifierPart>(editedPart);
  const partHsvRef = useRef<Record<ButtonIdentifierPart, HsvColor>>({
    circle: hexToHsv(initialAppearance.circle.color),
    icon: hexToHsv(initialAppearance.icon.color),
    label: hexToHsv(initialAppearance.label.color),
  });
  const [initialPickerValue] = useState<string>(() =>
    toPickerColorValue(
      initialAppearance[editedPart].color,
      hexToHsv(initialAppearance[editedPart].color),
    ),
  );
  const [isHexEditing, setIsHexEditing] = useState(false);
  const [hexText, setHexText] = useState<string>(initialAppearance[editedPart].color);
  const [hexError, setHexError] = useState<string | null>(null);
  const pickerRef = useRef<ColorPickerRef>(null);

  const circleColor = useSharedValue(initialAppearance.circle.color);
  const circleOpacity = useSharedValue(initialAppearance.circle.opacity / 100);
  const iconColor = useSharedValue(initialAppearance.icon.color);
  const iconOpacity = useSharedValue(initialAppearance.icon.opacity / 100);
  const labelColor = useSharedValue(initialAppearance.label.color);
  const labelOpacity = useSharedValue(initialAppearance.label.opacity / 100);
  const activePartShared = useSharedValue<ButtonIdentifierPart>(editedPart);

  const setColorShared = (part: ButtonIdentifierPart, color: string) => {
    if (part === "circle") circleColor.value = color;
    else if (part === "label") labelColor.value = color;
    else iconColor.value = color;
  };

  const syncAllSharedValues = (next: ButtonIdentifierAppearance) => {
    circleColor.value = next.circle.color;
    circleOpacity.value = next.circle.opacity / 100;
    iconColor.value = next.icon.color;
    iconOpacity.value = next.icon.opacity / 100;
    labelColor.value = next.label.color;
    labelOpacity.value = next.label.opacity / 100;
  };

  const syncPickerToPart = (
    nextPart: ButtonIdentifierPart,
    nextDraft: ButtonIdentifierAppearance,
  ) => {
    editedPartRef.current = nextPart;
    activePartShared.value = nextPart;
    setHexText(nextDraft[nextPart].color);
    setHexError(null);
    pickerRef.current?.setColor(
      toPickerColorValue(nextDraft[nextPart].color, partHsvRef.current[nextPart]),
      0,
    );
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
    setDefaultsSnapshot(null);
    const part = editedPartRef.current;
    const prevHsv = partHsvRef.current[part];
    const nextColor =
      normalizeButtonIdentifierColor(colorKit.HEX(colors.rgba, false)) ??
      latestDraftRef.current[part].color;
    const parsedHsv = parseHsvString(colors.hsv);
    const nextHsv: HsvColor = parsedHsv
      ? parsedHsv.v <= 0.001
        ? {
            h: parsedHsv.h === 0 && parsedHsv.s === 0 ? prevHsv.h : parsedHsv.h,
            s: parsedHsv.h === 0 && parsedHsv.s === 0 ? prevHsv.s : parsedHsv.s,
            v: 0,
          }
        : parsedHsv
      : nextColor === "#000000"
        ? { h: prevHsv.h, s: prevHsv.s, v: 0 }
        : hexToHsv(nextColor);
    partHsvRef.current[part] = nextHsv;
    const next: ButtonIdentifierAppearance = {
      ...cloneButtonIdentifierAppearance(latestDraftRef.current),
      [part]: { ...latestDraftRef.current[part], color: nextColor },
    };
    latestDraftRef.current = next;
    setColorShared(part, nextColor);
    setDraft(next);
    setHexText(nextColor);
    setHexError(null);
  };

  const handleTabChange = (tab: AppearanceEditTab) => {
    if (tab === activeTab) return;
    const nextPart: ButtonIdentifierPart =
      tab === "quick" ? "icon" : resolvedSelectedPart;
    if (match === "pending") setMatch(null);
    setDefaultsSnapshot(null);
    setActiveTab(tab);
    syncPickerToPart(nextPart, latestDraftRef.current);
  };

  const handlePartSelect = (part: ButtonIdentifierPart) => {
    const target: ButtonIdentifierPart =
      contentMode === "icon" && part === "label" ? "circle" : part;
    if (target !== resolvedSelectedPart) setDefaultsSnapshot(null);
    setSelectedPart(target);
    if (activeTab === "parts") {
      syncPickerToPart(target, latestDraftRef.current);
    }
  };

  const handleQuickPresetSelect = (theme: ButtonIdentifierBackgroundTheme) => {
    setDefaultsSnapshot(null);
    const next = applyNeutralPresetToAppearance(
      latestDraftRef.current,
      theme,
      contentMode,
    );
    partHsvRef.current.circle = hexToHsv(next.circle.color);
    if (contentMode !== "icon") {
      partHsvRef.current.label = hexToHsv(next.label.color);
    }
    latestDraftRef.current = next;
    circleColor.value = next.circle.color;
    if (contentMode !== "icon") {
      labelColor.value = next.label.color;
    }
    setDraft(next);
  };

  const handleHexChange = (text: string) => {
    setDefaultsSnapshot(null);
    setHexText(text);
    const normalized = normalizeButtonIdentifierColor(text);
    if (!normalized) {
      setHexError(t("customize.appearanceHexInvalid"));
      return;
    }
    const part = editedPartRef.current;
    const prevHsv = partHsvRef.current[part];
    const nextHsv =
      normalized === "#000000"
        ? { h: prevHsv.h, s: prevHsv.s, v: 0 }
        : hexToHsv(normalized);
    partHsvRef.current[part] = nextHsv;
    const next: ButtonIdentifierAppearance = {
      ...cloneButtonIdentifierAppearance(latestDraftRef.current),
      [part]: { ...latestDraftRef.current[part], color: normalized },
    };
    latestDraftRef.current = next;
    setColorShared(part, normalized);
    pickerRef.current?.setColor(toPickerColorValue(normalized, nextHsv), 0);
    setDraft(next);
    setHexError(null);
  };

  const handleOpacityLiveChange = (value: number) => {
    const step = Math.max(0, Math.min(100, Math.round(value)));
    const current = latestDraftRef.current;
    if (match === "pending" && step === current.icon.opacity) {
      syncAllSharedValues(current);
      return;
    }
    const alpha = step / 100;
    if (activeTab === "quick") {
      circleOpacity.value = alpha;
      iconOpacity.value = alpha;
      if (contentMode !== "icon") labelOpacity.value = alpha;
      return;
    }
    if (resolvedSelectedPart === "circle") circleOpacity.value = alpha;
    else if (resolvedSelectedPart === "label") labelOpacity.value = alpha;
    else iconOpacity.value = alpha;
  };

  const applyDraft = (next: ButtonIdentifierAppearance) => {
    latestDraftRef.current = next;
    syncAllSharedValues(next);
    setDraft(next);
  };

  const handleOpacityCommit = (value: number) => {
    const step = Math.max(0, Math.min(100, Math.round(value)));
    const current = latestDraftRef.current;
    if (step === current[editedPart].opacity) {
      syncAllSharedValues(current);
      return;
    }
    const next = cloneButtonIdentifierAppearance(current);
    if (activeTab === "quick") {
      if (hasMixedVisibleOpacity(current, contentMode)) {
        setMatch({
          circle: current.circle.opacity,
          icon: current.icon.opacity,
          label: current.label.opacity,
        });
      }
      for (const part of visibleParts) next[part].opacity = step;
    } else {
      setMatch(null);
      next[editedPart].opacity = step;
    }
    setDefaultsSnapshot(null);
    applyDraft(next);
  };

  const handleOpacityCancel = () => syncAllSharedValues(latestDraftRef.current);

  const undoMatch = () => {
    if (!match || match === "pending") return;
    const next = cloneButtonIdentifierAppearance(latestDraftRef.current);
    for (const part of visibleParts) next[part].opacity = match[part];
    setMatch(null);
    setDefaultsSnapshot(null);
    applyDraft(next);
  };

  const handleRestoreDefaults = () => {
    const current = latestDraftRef.current;
    setDefaultsSnapshot({
      appearance: current,
      hsv: { ...partHsvRef.current },
      match, hexText, hexError,
    });
    setMatch(null);
    const quick = activeTab === "quick";
    const next = quick
      ? restoreDefaultAppearanceForQuick(current, contentMode)
      : restoreDefaultAppearanceForPart(current, editedPart);
    for (const part of quick ? visibleParts : [editedPart]) {
      partHsvRef.current[part] = hexToHsv(next[part].color);
    }
    applyDraft(next);
    syncPickerToPart(editedPart, next);
  };

  const undoDefaults = () => {
    if (!defaultsSnapshot) return;
    const { appearance, hsv, match, hexText, hexError } = defaultsSnapshot;
    partHsvRef.current = hsv;
    applyDraft(appearance);
    syncPickerToPart(editedPart, appearance);
    if (isHexEditing) {
      setHexText(hexText);
      setHexError(hexError);
    }
    setMatch(match);
    setDefaultsSnapshot(null);
  };

  const openHexEditor = () => {
    setHexText(latestDraftRef.current[editedPartRef.current].color);
    setHexError(null);
    setIsHexEditing(true);
  };

  const closeHexEditor = () => {
    if (hexError !== null) {
      setHexText(latestDraftRef.current[editedPartRef.current].color);
      setHexError(null);
    }
    setIsHexEditing(false);
  };

  return {
    activeTab,
    animatedAppearance: {
      circleColor,
      circleOpacity,
      iconColor,
      iconOpacity,
      labelColor,
      labelOpacity,
    },
    confirmDisabled: hexError !== null,
    draft,
    editedPart,
    hexError,
    hexText,
    initialPickerValue,
    isHexEditing,
    match,
    startMatching: () => setMatch("pending"),
    cancelMatching: () => setMatch(null),
    undoMatch,
    undoDefaults: defaultsSnapshot ? undoDefaults : undefined,
    pickerRef,
    selectedPart: resolvedSelectedPart,
    closeHexEditor,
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
    openHexEditor,
    readConfirmedAppearance: () =>
      cloneButtonIdentifierAppearance(latestDraftRef.current),
  };
}
