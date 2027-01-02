import {
  createButtonItems,
  findDuplicateSelectedButton,
  findExactBuiltInButton,
} from "@/features/quick-panel/calibration/advanced/button-selection";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";

const outerRect = {
  x: 10,
  y: 20,
  width: 210,
  height: 110,
  radius: 0,
};

const createTranslator = (labels: Record<string, string>) => (key: string) =>
  labels[key.replace("buttonLabels.", "")] ?? key;

describe("createButtonItems", () => {
  it("preserves reviewed order and custom icons", () => {
    expect(createButtonItems([
      { label: "Wi-Fi", customIconId: null },
      { label: "快速分享", customIconId: "share-2" },
    ], outerRect)).toMatchObject([
      { id: "button-1", label: "Wi-Fi", customIconId: null },
      { id: "button-2", label: "快速分享", customIconId: "share-2" },
    ]);
  });

  it("keeps the existing two-column geometry", () => {
    const buttons = createButtonItems([
      { label: "Wi-Fi", customIconId: null },
      { label: "Bluetooth", customIconId: null },
    ], outerRect);

    expect(buttons.map((button) => button.rect)).toEqual([
      { x: 18, y: 28, width: 93, height: 94, radius: 0 },
      { x: 119, y: 28, width: 93, height: 94, radius: 0 },
    ]);
  });

  it("detects duplicate selected Buttons across canonical, localized and case-insensitive queries", () => {
    const translateZh = createTranslator(zh.translation.buttonLabels);
    const translateEs = createTranslator(es.translation.buttonLabels);
    const translateEn = createTranslator(en.translation.buttonLabels);
    const selected = createButtonItems([
      { label: "Wi-Fi", customIconId: null },
      { label: "Bluetooth", customIconId: null },
      { label: "Shazam", customIconId: "music" },
      { label: "Mobile Data", customIconId: null },
    ], outerRect);

    expect(findDuplicateSelectedButton(selected, "  wi-fi ", translateEn)?.label).toBe("Wi-Fi");
    expect(findDuplicateSelectedButton(selected, "SHAZAM", translateEn)?.label).toBe("Shazam");
    expect(findDuplicateSelectedButton(selected, "藍牙", translateZh)?.label).toBe("Bluetooth");
    expect(findDuplicateSelectedButton(selected, "datos móviles", translateEs)?.label).toBe("Mobile Data");
    expect(findDuplicateSelectedButton(selected, "Quick Share", translateEn)).toBeNull();
  });

  it("matches exact built-in Buttons across canonical and localized names", () => {
    const translateZh = createTranslator(zh.translation.buttonLabels);
    const translateEs = createTranslator(es.translation.buttonLabels);

    expect(findExactBuiltInButton("飛行模式", translateZh)?.label).toBe("Flight Mode");
    expect(findExactBuiltInButton("modo avión", translateEs)?.label).toBe("Flight Mode");
    expect(findExactBuiltInButton("Shazam", translateZh)).toBeNull();
  });
});
