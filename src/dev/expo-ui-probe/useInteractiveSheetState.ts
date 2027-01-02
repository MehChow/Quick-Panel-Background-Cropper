import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

export interface InteractiveSheetState {
  externalPending: boolean;
  hexText: string;
  keyboardHeight: number;
  opacity: number;
  selectedId: string;
  setExternalPending: (value: boolean) => void;
  setHexText: (value: string) => void;
  setOpacity: (value: number) => void;
  setSelectedId: (value: string) => void;
}

export function useInteractiveSheetState(
  isPresented: boolean,
  onExternalDismiss: () => void,
  onLog: (entry: string) => void,
): InteractiveSheetState {
  const [hexText, setHexText] = useState("#7E5BA8");
  const [selectedId, setSelectedId] = useState("wifi");
  const [opacity, setOpacity] = useState(70);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [externalPending, setExternalPending] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (event) => {
      const h = Math.round(event.endCoordinates.height);
      setKeyboardHeight(h);
      onLog(`sheet-keyboard:show:${h}`);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
      onLog("sheet-keyboard:hide");
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [onLog]);

  useEffect(() => {
    if (!externalPending || !isPresented) {
      return;
    }
    const timer = setTimeout(() => {
      setExternalPending(false);
      onExternalDismiss();
    }, 3000);
    return () => clearTimeout(timer);
  }, [externalPending, isPresented, onExternalDismiss]);

  return {
    externalPending,
    hexText,
    keyboardHeight,
    opacity,
    selectedId,
    setExternalPending,
    setHexText,
    setOpacity,
    setSelectedId,
  };
}
