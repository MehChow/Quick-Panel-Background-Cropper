import type { ComponentRef } from "react";
import { useState } from "react";
import type { View } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import { runOnJS, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { captureRef } from "react-native-view-shot";

export type CaptureViewInstance = ComponentRef<typeof View>;

export function useGestureCaptureProbe(onLog: (entry: string) => void) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const [offsetReadout, setOffsetReadout] = useState({ x: 0, y: 0 });
  const [captureUri, setCaptureUri] = useState<string | null>(null);
  const [captureStatus, setCaptureStatus] = useState("Ready (1024×1024 PNG)");

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.set(Math.max(-44, Math.min(44, savedX.get() + event.translationX)));
      translateY.set(Math.max(-28, Math.min(28, savedY.get() + event.translationY)));
    })
    .onEnd(() => {
      const nextX = translateX.get();
      const nextY = translateY.get();
      savedX.set(nextX);
      savedY.set(nextY);
      runOnJS(setOffsetReadout)({ x: Math.round(nextX), y: Math.round(nextY) });
      runOnJS(onLog)(`rn-gesture:end(${Math.round(nextX)},${Math.round(nextY)})`);
    });

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }, { translateY: translateY.get() }],
  }));

  const handleReset = () => {
    translateX.set(0);
    translateY.set(0);
    savedX.set(0);
    savedY.set(0);
    setOffsetReadout({ x: 0, y: 0 });
    onLog("rn-gesture:reset");
  };

  const handleCapture = async (target: CaptureViewInstance | null) => {
    if (!target) {
      return;
    }
    try {
      setCaptureStatus("Capturing…");
      const uri = await captureRef(target, {
        format: "png",
        height: 1024,
        quality: 1,
        result: "tmpfile",
        width: 1024,
      });
      setCaptureUri(uri);
      setCaptureStatus("Captured 1024×1024 PNG");
      onLog("view-shot:captured-1024");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCaptureStatus(`Failed: ${message}`);
      onLog(`view-shot:error:${message}`);
    }
  };

  return {
    animatedBoxStyle,
    captureStatus,
    captureUri,
    handleCapture,
    handleReset,
    offsetReadout,
    panGesture,
  };
}
