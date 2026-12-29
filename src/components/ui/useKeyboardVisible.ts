import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

export function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(() =>
    typeof Keyboard.isVisible === "function" ? Keyboard.isVisible() : false,
  );

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => setVisible(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return visible;
}
