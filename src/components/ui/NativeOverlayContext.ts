import { createContext, useContext } from "react";

/**
 * Tracks when components are rendered inside an Android Jetpack Compose overlay
 * (`ModalBottomSheet` / `BasicAlertDialog` via `RNHostView`), preventing nested
 * `NativeSurfaceHost` ComposeView mounts inside the dialog window.
 */
export const NativeOverlayContext = createContext(false);

export function useIsInsideNativeOverlay(): boolean {
  return useContext(NativeOverlayContext);
}
