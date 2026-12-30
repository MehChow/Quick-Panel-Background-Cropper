import type { LucideIconName } from "@react-native-vector-icons/lucide";
import type { CustomButtonIconId } from "./button-labels";

export type ControlPanelId = "buttonBox" | "brightness" | "volume" | "mediaPlayer";
export type ButtonPanelId = `button-${number}`;
export type PanelId = ControlPanelId | ButtonPanelId;
export type PanelFamily = "control" | "button";
export type AdvancedTarget = "controls" | "buttons" | "combined";

export interface PanelRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface PanelDefinition {
  id: PanelId;
  label: string;
  fileName: string;
  family: PanelFamily;
  rect: PanelRect;
  buttonIdentifier?: ButtonIdentifierDefinition;
}

export interface ButtonIdentifierDefinition {
  columnSpan: number;
  iconName: LucideIconName;
  referenceCellSize: number;
  rowSpan: number;
}

export interface QuickPanelPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  customizationArea: PanelRect;
  panels: Record<string, PanelDefinition>;
  visualOrder: PanelId[];
  goodLockOrder: PanelId[];
}

export type ControlPanelRects = Record<ControlPanelId, PanelRect>;
export type PanelRects = Record<string, PanelRect>;

export interface AdvancedSnapGrid {
  columns: number;
  rows: number;
}

export interface AdvancedCalibration {
  screenshotWidth: number;
  screenshotHeight: number;
  grid: AdvancedSnapGrid;
  outerRect: PanelRect;
  enabledPanels: ControlPanelId[];
  panels: ControlPanelRects;
}

export interface ButtonCalibrationItem {
  id: ButtonPanelId;
  label: string;
  customIconId: CustomButtonIconId | null;
  rect: PanelRect;
}

export interface EditablePanelItem {
  id: PanelId;
  label: string;
  family: PanelFamily;
  iconName?: LucideIconName;
}

export interface AdvancedButtonsCalibration {
  screenshotWidth: number;
  screenshotHeight: number;
  grid: AdvancedSnapGrid;
  outerRect: PanelRect;
  buttons: ButtonCalibrationItem[];
}

export interface AdvancedCombinedCalibration {
  screenshotWidth: number;
  screenshotHeight: number;
  grid: AdvancedSnapGrid;
  outerRect: PanelRect;
  enabledControls: ControlPanelId[];
  controlPanels: ControlPanelRects;
  buttons: ButtonCalibrationItem[];
}

export type ActiveCalibrationDraft =
  | {
      target: "controls";
      screenshot: PickedImage | null;
      outerRect: PanelRect | null;
      enabledControls: ControlPanelId[];
      controlPanels: ControlPanelRects | null;
    }
  | {
      target: "buttons";
      screenshot: PickedImage | null;
      outerRect: PanelRect | null;
      buttons: ButtonCalibrationItem[];
    }
  | {
      target: "combined";
      screenshot: PickedImage | null;
      outerRect: PanelRect | null;
      enabledControls: ControlPanelId[];
      controlPanels: ControlPanelRects | null;
      buttons: ButtonCalibrationItem[];
    };

export type ControlsCalibrationDraft = Extract<
  ActiveCalibrationDraft,
  { target: "controls" }
>;
export type ButtonsCalibrationDraft = Extract<
  ActiveCalibrationDraft,
  { target: "buttons" }
>;
export type CombinedCalibrationDraft = Extract<
  ActiveCalibrationDraft,
  { target: "combined" }
>;

export interface PickedImage {
  mimeType?: string;
  fileSize?: number;
  uri: string;
  width: number;
  height: number;
  fileName?: string | null;
  originalWidth?: number;
  originalHeight?: number;
  wasOptimized?: boolean;
  ownedCacheUris?: string[];
}

export interface ImageTransform {
  x: number;
  y: number;
  scale: number;
}

export interface GeneratedExport {
  id: PanelId;
  label: string;
  fileName: string;
  previewUri: string;
  uri: string;
}

export type QuickPanelStep =
  | "landing"
  | "selectMode"
  | "advancedCalibration"
  | "imageSelection"
  | "adjustBackground"
  | "exported";
