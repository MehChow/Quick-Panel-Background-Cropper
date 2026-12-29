import { Host, type UniversalHostProps } from "@expo/ui";
import type { ComponentType } from "react";
import { Platform } from "react-native";
import { useAppTheme } from "./ThemeProvider";
import type { NativeHostMaterialColorOverrides } from "./types";

interface AndroidExtendedHostProps extends UniversalHostProps {
  colorOverrides?: Partial<NativeHostMaterialColorOverrides>;
}

const AndroidHost = Host as ComponentType<AndroidExtendedHostProps>;

export type NativeSurfaceHostProps = Omit<
  UniversalHostProps,
  "colorScheme" | "seedColor"
>;

/**
 * Configures an Expo UI `Host` surface from the resolved system appearance
 * and QPBC Foundation tokens without exposing Compose-specific props to screens.
 */
export function NativeSurfaceHost({
  children,
  ...props
}: NativeSurfaceHostProps) {
  const theme = useAppTheme();

  if (Platform.OS === "android") {
    return (
      <AndroidHost
        {...props}
        colorOverrides={theme.nativeHost.materialColorOverrides}
        colorScheme={theme.nativeHost.colorScheme}
        seedColor={theme.nativeHost.seedColor}
      >
        {children}
      </AndroidHost>
    );
  }

  return (
    <Host
      {...props}
      colorScheme={theme.nativeHost.colorScheme}
      seedColor={theme.nativeHost.seedColor}
    >
      {children}
    </Host>
  );
}
