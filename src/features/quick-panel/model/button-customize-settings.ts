import {
  defaultButtonIdentifierBackgroundTheme,
  defaultButtonIdentifierColor,
  type ButtonIdentifierBackgroundTheme,
} from "./button-identifier-color";
import type { ButtonIdentifierContentMode } from "./button-identifier-content";
import {
  defaultButtonIdentifierArrangement,
  defaultHorizontalIdentifierPadding,
  defaultHorizontalIdentifierPosition,
  defaultVerticalIdentifierPosition,
  type ButtonIdentifierArrangement,
} from "./button-identifier-placement";

export interface ButtonIdentifierPlacementSettings {
  buttonIdentifierArrangement: ButtonIdentifierArrangement;
  horizontalIdentifierPadding: number;
  horizontalIdentifierPosition: number;
  verticalIdentifierPosition: number;
}

export interface ButtonCustomizeSettings extends ButtonIdentifierPlacementSettings {
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonIdentifierOpacity: number;
  buttonPanelOpacity: number;
}

export const defaultButtonCustomizeSettings: ButtonCustomizeSettings = {
  buttonIdentifierArrangement: defaultButtonIdentifierArrangement,
  buttonIdentifierBackgroundTheme: defaultButtonIdentifierBackgroundTheme,
  buttonIdentifierColor: defaultButtonIdentifierColor,
  buttonIdentifierContentMode: "both",
  buttonIdentifierOpacity: 70,
  buttonPanelOpacity: 78,
  horizontalIdentifierPadding: defaultHorizontalIdentifierPadding,
  horizontalIdentifierPosition: defaultHorizontalIdentifierPosition,
  verticalIdentifierPosition: defaultVerticalIdentifierPosition,
};

export const defaultCombinedButtonImageIntensity = 78;
