import { useEffect, useRef, useState } from "react";
import {
  Appearance,
  AppState,
  type AppStateStatus,
  useColorScheme,
} from "react-native";
import { resolveAppColorScheme } from "./tokens";
import type { AppColorScheme } from "./types";

function readCurrentSystemScheme(): AppColorScheme {
  return resolveAppColorScheme(Appearance.getColorScheme());
}

/**
 * Follows the device system appearance at cold launch, runtime updates,
 * and foreground resume, falling back deterministically to `"light"` when
 * the OS reports no preference. Never reads or stores an in-app override.
 */
export function useSystemColorScheme(): AppColorScheme {
  const hookScheme = useColorScheme();
  const prevHookSchemeRef = useRef(hookScheme);
  const [scheme, setScheme] = useState<AppColorScheme>(() =>
    resolveAppColorScheme(Appearance.getColorScheme() ?? hookScheme),
  );

  useEffect(() => {
    if (prevHookSchemeRef.current === hookScheme) {
      return;
    }
    prevHookSchemeRef.current = hookScheme;
    const next = resolveAppColorScheme(hookScheme);
    setScheme((prev) => (prev === next ? prev : next));
  }, [hookScheme]);

  useEffect(() => {
    const syncFromAppearance = () => {
      const next = readCurrentSystemScheme();
      setScheme((prev) => (prev === next ? prev : next));
    };

    const appearanceSub = Appearance.addChangeListener(({ colorScheme }) => {
      const next = resolveAppColorScheme(colorScheme);
      setScheme((prev) => (prev === next ? prev : next));
    });

    const appStateSub = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active") {
          syncFromAppearance();
        }
      },
    );

    return () => {
      appearanceSub.remove();
      appStateSub.remove();
    };
  }, []);

  return scheme;
}
