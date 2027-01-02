import { Platform, type TextStyle } from "react-native";

const CJK_GLYPH_PATTERN = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const ANDROID_CJK_OPTICAL_OFFSET_DP = -1.25;

/**
 * Android's system CJK fallback under Inter places square ideographs ~1-1.5 dp
 * below the Latin cap-height midpoint, making CJK labels beside icons appear
 * bottom-aligned. A small optical translateY centers them visually without
 * changing line-box height or clipping glyphs.
 */
export function getInlineIconLabelStyle(label: string): TextStyle | undefined {
  if (Platform.OS !== "android" || !CJK_GLYPH_PATTERN.test(label)) {
    return undefined;
  }

  return { transform: [{ translateY: ANDROID_CJK_OPTICAL_OFFSET_DP }] };
}
