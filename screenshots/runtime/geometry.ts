import { getFitTransform, clampTransform } from "@/features/quick-panel/model/image-placement";
import type { ButtonCalibrationItem, PickedImage, QuickPanelPreset } from "@/features/quick-panel/model/types";
import { controls, type Flow, type Scenario } from "../inventory";

// Measured in the 1080 x 2340 fixture. Scale after the app's normal import processing.
export function layout(scene: Scenario, screenshot: PickedImage) {
  const sx = screenshot.width / 1080, sy = screenshot.height / 2340;
  const rect = (x: number, y: number, width: number, height: number) =>
    ({x: x*sx, y: y*sy, width: width*sx, height: height*sy, radius: 0});
  const full = scene.flow === "combined" || scene.flow === "buttons";
  const outerRect = full ? rect(46,340,990,1833) : rect(46,572,990,1138);
  const panels = {
    buttonBox: rect(48,574,986,438), brightness: rect(48,1038,986,204),
    volume: rect(48,1270,986,205), mediaPlayer: rect(48,1502,986,205),
  };
  let buttons: ButtonCalibrationItem[] = [
    {id:"button-1", label:"Wi-Fi", customIconId:null, rect:rect(48,342,480,204)},
    {id:"button-2", label:"Bluetooth", customIconId:null, rect:rect(553,342,480,204)},
    {id:"button-3", label:"Shazam", customIconId:"music", rect:rect(48,1734,480,436)},
    {id:"button-4", label:"Quick Share", customIconId:null, rect:rect(553,1734,480,204)},
    {id:"button-5", label:"Mobile Data", customIconId:null, rect:rect(553,1966,480,204)},
  ];
  if (scene.shape === "vertical") buttons[2].rect = rect(48,1734,230,436);
  if (scene.shape === "single") buttons[2].rect = rect(48,1734,230,204);
  if (scene.shape === "single-only") {
    buttons = [
      {id:"button-1", label:"Wi-Fi", customIconId:null, rect:rect(48,1734,230,204)},
      {id:"button-2", label:"Bluetooth", customIconId:null, rect:rect(298,1734,230,204)},
      {id:"button-3", label:"Shazam", customIconId:"music", rect:rect(553,1734,230,204)},
      {id:"button-4", label:"Mobile Data", customIconId:null, rect:rect(803,1734,230,204)},
    ];
  }
  if (scene.shape === "corner-only") {
    buttons = [
      {id:"button-1", label:"Wi-Fi", customIconId:null, rect:rect(48,1734,480,436)},
      {id:"button-2", label:"Bluetooth", customIconId:null, rect:rect(553,1734,480,436)},
    ];
  }
  if (scene.shape === "one") buttons = buttons.slice(0,1);
  if (scene.empty) buttons = [];
  if (scene.id.endsWith("-overlap")) {
    if (scene.flow === "controls") panels.brightness = rect(48,945,986,204);
    else buttons[1].rect = rect(480,342,480,204);
  }
  if (scene.id.endsWith("-bounds-error")) {
    if (scene.flow === "buttons") buttons[1].rect.x += 35;
    else panels.mediaPlayer.x += 35;
  }
  const [columns,rows] = scene.grid ?? [4, full ? 8 : 5];
  return {outerRect, panels, buttons, enabled: scene.controls ?? controls, grid: {columns,rows}};
}

// Anchor the wallpaper's eye line inside the Button box or across Wi-Fi and Bluetooth.
const framing = {
  controls: [1.13,0.49,0.20],
  combined: [1.08,0.49,0.25], buttons: [1.46,0.5,0.057],
};
export function placement(flow: Flow, image: PickedImage, preset: QuickPanelPreset) {
  const [zoom, anchorX, anchorY] = framing[flow];
  const scale = getFitTransform(image,preset).scale * zoom;
  const area = preset.customizationArea;
  return clampTransform({
    x: area.x + area.width * anchorX - image.width * scale * 0.487,
    y: area.y + area.height * anchorY - image.height * scale * 0.337, scale,
  },image,preset);
}
