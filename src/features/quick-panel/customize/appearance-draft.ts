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
} from "../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../model/button-identifier-content";

export type AppearanceEditTab = "quick" | "parts";

export type OpacityMatchState =
  | "pending"
  | Record<ButtonIdentifierPart, number>
  | null;

export interface AppearanceDefaultsSnapshot {
  appearance: ButtonIdentifierAppearance;
  hsv: Record<ButtonIdentifierPart, HsvColor>;
  match: OpacityMatchState;
  hexText: string;
  hexInvalid: boolean;
}

export interface AppearanceDraftSeed {
  activeTab?: AppearanceEditTab;
  selectedPart?: ButtonIdentifierPart;
  isHexEditing?: boolean;
  hexText?: string;
  hexInvalid?: boolean;
}

export interface AppearanceDraftState {
  contentMode: ButtonIdentifierContentMode;
  activeTab: AppearanceEditTab;
  selectedPart: ButtonIdentifierPart;
  appearance: ButtonIdentifierAppearance;
  hsv: Record<ButtonIdentifierPart, HsvColor>;
  match: OpacityMatchState;
  defaultsSnapshot: AppearanceDefaultsSnapshot | null;
  isHexEditing: boolean;
  hexText: string;
  hexInvalid: boolean;
}

function clonePartHsv(
  hsv: Record<ButtonIdentifierPart, HsvColor>,
): Record<ButtonIdentifierPart, HsvColor> {
  return {
    circle: { ...hsv.circle },
    icon: { ...hsv.icon },
    label: { ...hsv.label },
  };
}

function cloneOpacityMatch(match: OpacityMatchState): OpacityMatchState {
  return match && match !== "pending" ? { ...match } : match;
}

function clampOpacityStep(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function resolveSelectedAppearancePart(
  part: ButtonIdentifierPart,
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierPart {
  return contentMode === "icon" && part === "label" ? "circle" : part;
}

export function resolveEditedAppearancePart(
  activeTab: AppearanceEditTab,
  selectedPart: ButtonIdentifierPart,
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierPart {
  return activeTab === "quick"
    ? "icon"
    : resolveSelectedAppearancePart(selectedPart, contentMode);
}

export function getAppearanceEditedPart(
  state: Pick<AppearanceDraftState, "activeTab" | "selectedPart" | "contentMode">,
): ButtonIdentifierPart {
  return resolveEditedAppearancePart(
    state.activeTab,
    state.selectedPart,
    state.contentMode,
  );
}

export function toAppearancePickerColor(color: string, hsv: HsvColor): string {
  return hsv.v <= 0.001 ? formatHsvString(hsv) : color;
}

export function getAppearancePickerValue(state: AppearanceDraftState): string {
  const part = getAppearanceEditedPart(state);
  return toAppearancePickerColor(state.appearance[part].color, state.hsv[part]);
}

export function getAppearanceHexPreviewColor(
  state: AppearanceDraftState,
): string {
  const part = getAppearanceEditedPart(state);
  return (
    normalizeButtonIdentifierColor(state.hexText) ??
    state.appearance[part].color
  );
}

export function getConfirmedAppearance(
  state: AppearanceDraftState,
): ButtonIdentifierAppearance {
  return cloneButtonIdentifierAppearance(state.appearance);
}

export function getLiveAppearanceOpacities(
  state: AppearanceDraftState,
  value: number,
): Record<ButtonIdentifierPart, number> {
  const part = getAppearanceEditedPart(state);
  const step = clampOpacityStep(value, state.appearance[part].opacity);
  const current = {
    circle: state.appearance.circle.opacity,
    icon: state.appearance.icon.opacity,
    label: state.appearance.label.opacity,
  };
  if (state.match === "pending" && step === current.icon) {
    return current;
  }
  if (state.activeTab === "quick") {
    return {
      circle: step,
      icon: step,
      label: state.contentMode === "icon" ? current.label : step,
    };
  }
  return { ...current, [part]: step };
}

export function createAppearanceDraft(
  initialAppearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
  initial?: AppearanceDraftSeed,
): AppearanceDraftState {
  const appearance = cloneButtonIdentifierAppearance(initialAppearance);
  const activeTab: AppearanceEditTab = initial?.activeTab ?? "quick";
  const selectedPart = resolveSelectedAppearancePart(
    initial?.selectedPart ?? "circle",
    contentMode,
  );
  const editedPart = resolveEditedAppearancePart(
    activeTab,
    selectedPart,
    contentMode,
  );
  return {
    contentMode,
    activeTab,
    selectedPart,
    appearance,
    hsv: {
      circle: hexToHsv(appearance.circle.color),
      icon: hexToHsv(appearance.icon.color),
      label: hexToHsv(appearance.label.color),
    },
    match: null,
    defaultsSnapshot: null,
    isHexEditing: initial?.isHexEditing ?? false,
    hexText: initial?.hexText ?? appearance[editedPart].color,
    hexInvalid: initial?.hexInvalid ?? false,
  };
}

export function selectAppearanceTab(
  state: AppearanceDraftState,
  tab: AppearanceEditTab,
): AppearanceDraftState {
  if (tab === state.activeTab) return state;
  const nextPart = resolveEditedAppearancePart(
    tab,
    state.selectedPart,
    state.contentMode,
  );
  return {
    ...state,
    activeTab: tab,
    match: state.match === "pending" ? null : state.match,
    defaultsSnapshot: null,
    hexText: state.appearance[nextPart].color,
    hexInvalid: false,
  };
}

export function selectAppearancePart(
  state: AppearanceDraftState,
  part: ButtonIdentifierPart,
): AppearanceDraftState {
  const target = resolveSelectedAppearancePart(part, state.contentMode);
  const changed = target !== state.selectedPart;
  const defaultsSnapshot = changed ? null : state.defaultsSnapshot;
  if (state.activeTab === "parts") {
    return {
      ...state,
      selectedPart: target,
      defaultsSnapshot,
      hexText: state.appearance[target].color,
      hexInvalid: false,
    };
  }
  return changed
    ? { ...state, selectedPart: target, defaultsSnapshot }
    : state;
}

export function applyAppearanceQuickPreset(
  state: AppearanceDraftState,
  theme: ButtonIdentifierBackgroundTheme,
): AppearanceDraftState {
  const nextAppearance = applyNeutralPresetToAppearance(
    state.appearance,
    theme,
    state.contentMode,
  );
  const nextHsv = clonePartHsv(state.hsv);
  nextHsv.circle = hexToHsv(nextAppearance.circle.color);
  if (state.contentMode !== "icon") {
    nextHsv.label = hexToHsv(nextAppearance.label.color);
  }
  return {
    ...state,
    appearance: nextAppearance,
    hsv: nextHsv,
    defaultsSnapshot: null,
  };
}

export function commitAppearancePickerColor(
  state: AppearanceDraftState,
  rawHex: string | null,
  hsvString?: string | null,
): AppearanceDraftState {
  const part = getAppearanceEditedPart(state);
  const prevHsv = state.hsv[part];
  const nextColor =
    normalizeButtonIdentifierColor(rawHex) ?? state.appearance[part].color;
  const parsedHsv = parseHsvString(hsvString);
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
  const nextAppearance = cloneButtonIdentifierAppearance(state.appearance);
  nextAppearance[part].color = nextColor;
  const nextHsvMap = clonePartHsv(state.hsv);
  nextHsvMap[part] = nextHsv;
  return {
    ...state,
    appearance: nextAppearance,
    hsv: nextHsvMap,
    defaultsSnapshot: null,
    hexText: nextColor,
    hexInvalid: false,
  };
}

export function updateAppearanceHexText(
  state: AppearanceDraftState,
  text: string,
): AppearanceDraftState {
  const normalized = normalizeButtonIdentifierColor(text);
  return {
    ...state,
    hexText: text,
    hexInvalid: normalized === null,
  };
}

export function openAppearanceHexEditor(
  state: AppearanceDraftState,
): AppearanceDraftState {
  const part = getAppearanceEditedPart(state);
  return {
    ...state,
    hexText: state.appearance[part].color,
    hexInvalid: false,
    isHexEditing: true,
  };
}

export function confirmAppearanceHexEditor(
  state: AppearanceDraftState,
): AppearanceDraftState {
  const normalized = normalizeButtonIdentifierColor(state.hexText);
  if (!normalized) {
    return state;
  }
  const part = getAppearanceEditedPart(state);
  const changed = normalized !== state.appearance[part].color;
  const prevHsv = state.hsv[part];
  const nextHsv =
    normalized === "#000000"
      ? { h: prevHsv.h, s: prevHsv.s, v: 0 }
      : hexToHsv(normalized);
  const nextAppearance = cloneButtonIdentifierAppearance(state.appearance);
  nextAppearance[part].color = normalized;
  const nextHsvMap = clonePartHsv(state.hsv);
  nextHsvMap[part] = nextHsv;
  return {
    ...state,
    appearance: nextAppearance,
    hsv: nextHsvMap,
    defaultsSnapshot: changed ? null : state.defaultsSnapshot,
    hexText: normalized,
    hexInvalid: false,
    isHexEditing: false,
  };
}

export function closeAppearanceHexEditor(
  state: AppearanceDraftState,
): AppearanceDraftState {
  const part = getAppearanceEditedPart(state);
  const committedColor = state.appearance[part].color;
  if (
    !state.isHexEditing &&
    !state.hexInvalid &&
    state.hexText === committedColor
  ) {
    return state;
  }
  return {
    ...state,
    hexText: committedColor,
    hexInvalid: false,
    isHexEditing: false,
  };
}

export function startAppearanceOpacityMatch(
  state: AppearanceDraftState,
): AppearanceDraftState {
  if (
    state.activeTab !== "quick" ||
    !hasMixedVisibleOpacity(state.appearance, state.contentMode)
  ) {
    return state;
  }
  return { ...state, match: "pending" };
}

export function cancelAppearanceOpacityMatch(
  state: AppearanceDraftState,
): AppearanceDraftState {
  return state.match === null ? state : { ...state, match: null };
}

export function commitAppearanceOpacity(
  state: AppearanceDraftState,
  value: number,
): AppearanceDraftState {
  const part = getAppearanceEditedPart(state);
  const step = clampOpacityStep(value, state.appearance[part].opacity);
  if (step === state.appearance[part].opacity) {
    return state;
  }
  const nextAppearance = cloneButtonIdentifierAppearance(state.appearance);
  let nextMatch = state.match;
  if (state.activeTab === "quick") {
    if (hasMixedVisibleOpacity(state.appearance, state.contentMode)) {
      nextMatch = {
        circle: state.appearance.circle.opacity,
        icon: state.appearance.icon.opacity,
        label: state.appearance.label.opacity,
      };
    } else if (nextMatch === "pending") {
      nextMatch = null;
    }
    for (const visiblePart of getVisibleIdentifierParts(state.contentMode)) {
      nextAppearance[visiblePart].opacity = step;
    }
  } else {
    nextMatch = null;
    nextAppearance[part].opacity = step;
  }
  return {
    ...state,
    appearance: nextAppearance,
    match: nextMatch,
    defaultsSnapshot: null,
  };
}

export function undoAppearanceOpacityMatch(
  state: AppearanceDraftState,
): AppearanceDraftState {
  if (!state.match || state.match === "pending") return state;
  const nextAppearance = cloneButtonIdentifierAppearance(state.appearance);
  for (const visiblePart of getVisibleIdentifierParts(state.contentMode)) {
    nextAppearance[visiblePart].opacity = state.match[visiblePart];
  }
  return {
    ...state,
    appearance: nextAppearance,
    match: null,
    defaultsSnapshot: null,
  };
}

export function restoreAppearanceDefaults(
  state: AppearanceDraftState,
): AppearanceDraftState {
  const editedPart = getAppearanceEditedPart(state);
  const snapshot: AppearanceDefaultsSnapshot = {
    appearance: cloneButtonIdentifierAppearance(state.appearance),
    hsv: clonePartHsv(state.hsv),
    match: cloneOpacityMatch(state.match),
    hexText: state.hexText,
    hexInvalid: state.hexInvalid,
  };
  const quick = state.activeTab === "quick";
  const nextAppearance = quick
    ? restoreDefaultAppearanceForQuick(state.appearance, state.contentMode)
    : restoreDefaultAppearanceForPart(state.appearance, editedPart);
  const nextHsv = clonePartHsv(state.hsv);
  const restoredParts = quick
    ? getVisibleIdentifierParts(state.contentMode)
    : [editedPart];
  for (const part of restoredParts) {
    nextHsv[part] = hexToHsv(nextAppearance[part].color);
  }
  return {
    ...state,
    appearance: nextAppearance,
    hsv: nextHsv,
    match: null,
    defaultsSnapshot: snapshot,
    hexText: nextAppearance[editedPart].color,
    hexInvalid: false,
  };
}

export function undoAppearanceDefaults(
  state: AppearanceDraftState,
): AppearanceDraftState {
  if (!state.defaultsSnapshot) return state;
  const editedPart = getAppearanceEditedPart(state);
  const { appearance, hsv, match, hexText, hexInvalid } = state.defaultsSnapshot;
  const restoredAppearance = cloneButtonIdentifierAppearance(appearance);
  return {
    ...state,
    appearance: restoredAppearance,
    hsv: clonePartHsv(hsv),
    match: cloneOpacityMatch(match),
    defaultsSnapshot: null,
    hexText: state.isHexEditing ? hexText : restoredAppearance[editedPart].color,
    hexInvalid: state.isHexEditing ? hexInvalid : false,
  };
}
