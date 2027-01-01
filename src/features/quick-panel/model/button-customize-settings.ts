import {
  defaultButtonIdentifierAppearance,
  type ButtonIdentifierAppearance,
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
  buttonIdentifierAppearance: ButtonIdentifierAppearance;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonPanelOpacity: number;
}

export const defaultButtonCustomizeSettings: ButtonCustomizeSettings = {
  buttonIdentifierAppearance: {
    circle: { ...defaultButtonIdentifierAppearance.circle },
    icon: { ...defaultButtonIdentifierAppearance.icon },
    label: { ...defaultButtonIdentifierAppearance.label },
  },
  buttonIdentifierArrangement: defaultButtonIdentifierArrangement,
  buttonIdentifierContentMode: "both",
  buttonPanelOpacity: 60,
  horizontalIdentifierPadding: defaultHorizontalIdentifierPadding,
  horizontalIdentifierPosition: defaultHorizontalIdentifierPosition,
  verticalIdentifierPosition: defaultVerticalIdentifierPosition,
};

export const defaultCombinedButtonImageIntensity = 60;
