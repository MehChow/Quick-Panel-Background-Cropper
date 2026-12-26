import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { PanelRect, PickedImage } from "../../../model/types";
import type { HandlePosition } from "../../shared/calibration-rect";
import { cropHandle, dragCrop } from "../outer-gesture";

interface Props {
  screenshot: PickedImage;
  rect: PanelRect;
  busy: boolean;
  onBegin: (token: number) => void;
  onCommit: (token: number, rect: PanelRect) => void;
}

export function OuterCropCanvas({ screenshot, rect, busy, onBegin, onCommit }: Props) {
  const { outer } = useAppTheme().calibration.overlay;
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const scale = Math.min((viewport.width - 20) / screenshot.width, (viewport.height - 20) / screenshot.height);
  const draft = useSharedValue(rect);
  const start = useSharedValue(rect);
  const token = useSharedValue(0);
  const handle = useSharedValue<HandlePosition | null>(null);
  useEffect(() => { draft.set(rect); }, [draft, rect]);

  const gesture = Gesture.Pan().withTestId("outer-drag").enabled(!busy)
    .onBegin(({ x, y }) => {
      start.set(draft.get());
      token.set(token.get() + 1);
      handle.set(cropHandle(start.get(), scale, x, y));
      scheduleOnRN(onBegin, token.get());
    })
    .onUpdate(({ translationX, translationY }) => {
      draft.set(dragCrop(start.get(), screenshot, handle.get(), scale, translationX, translationY));
    })
    .onFinalize(() => {
      scheduleOnRN(onCommit, token.get(), draft.get());
    });
  const bounds = useAnimatedStyle(() => {
    const crop = draft.get();
    return {
      left: crop.x * scale, top: crop.y * scale,
      width: crop.width * scale, height: crop.height * scale,
    };
  });

  return (
    <View
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      onLayout={(event) => setViewport(event.nativeEvent.layout)}
      testID="outer-stage"
    >
      {scale > 0 && (
        <GestureDetector gesture={gesture}>
          <View style={{ width: screenshot.width * scale, height: screenshot.height * scale }}>
            <Image source={{ uri: screenshot.uri }} contentFit="fill" style={{ flex: 1, borderRadius: 18 }} />
            <Animated.View pointerEvents="none" style={[{ position: "absolute" }, bounds]}>
              <View style={{ flex: 1, borderColor: outer, borderWidth: 2 }} />
              {[{ left: -7, top: -7 }, { right: -7, top: -7 }, { left: -7, bottom: -7 }, { right: -7, bottom: -7 }]
                .map((corner, index) => (
                  <View key={index} style={{
                    ...corner, position: "absolute", backgroundColor: outer, width: 14, height: 14, borderRadius: 7,
                  }} />
                ))}
            </Animated.View>
          </View>
        </GestureDetector>
      )}
    </View>
  );
}
