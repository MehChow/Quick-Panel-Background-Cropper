import type { LucideIconName } from "@react-native-vector-icons/lucide";

export const LANDING_ARTWORK_BASE_WIDTH = 248;
export const LANDING_ARTWORK_BASE_HEIGHT = 328;

export interface ButtonBoxTile {
  active: boolean;
  icon: LucideIconName;
}

export interface LandingArtworkPalette {
  activeBg: string;
  activeIcon: string;
  inactiveBg: string;
  inactiveIcon: string;
  level: string;
  mediaInk: string;
  playFill: string;
  tint: string;
  track: string;
  trailingDisc: string;
}

export const LANDING_BUTTON_BOX_ROWS: readonly (readonly ButtonBoxTile[])[] = [
  [
    { active: true, icon: "rotate-cw" },
    { active: false, icon: "plane" },
    { active: false, icon: "flashlight" },
    { active: true, icon: "arrow-up-down" },
  ],
  [
    { active: false, icon: "scan-line" },
    { active: false, icon: "camera" },
    { active: false, icon: "sun" },
    { active: false, icon: "map-pin" },
  ],
];

export function getLandingArtworkPalette(isDark: boolean): LandingArtworkPalette {
  if (isDark) {
    return {
      activeBg: "rgba(235, 229, 243, 0.90)",
      activeIcon: "#34284A",
      inactiveBg: "rgba(26, 22, 39, 0.68)",
      inactiveIcon: "#F9F4FF",
      level: "rgba(239, 222, 246, 0.88)",
      mediaInk: "#F6F0FC",
      playFill: "#F9F1FE",
      tint: "rgba(20, 14, 32, 0.28)",
      track: "rgba(35, 27, 55, 0.45)",
      trailingDisc: "rgba(242, 230, 250, 0.86)",
    };
  }
  return {
    activeBg: "rgba(249, 227, 200, 0.90)",
    activeIcon: "#352219",
    inactiveBg: "rgba(49, 31, 22, 0.68)",
    inactiveIcon: "#FFFBF4",
    level: "rgba(249, 227, 200, 0.88)",
    mediaInk: "#FFFBF4",
    playFill: "#FFFBF4",
    tint: "rgba(34, 23, 18, 0.28)",
    track: "rgba(49, 31, 22, 0.45)",
    trailingDisc: "rgba(249, 227, 200, 0.86)",
  };
}
