import { createContext, useContext } from "react";

export interface BottomSheetScrollLockController {
  acquire: () => void;
  release: () => void;
}

export const BottomSheetScrollLockContext =
  createContext<BottomSheetScrollLockController | null>(null);

export function useBottomSheetScrollLock(): BottomSheetScrollLockController | null {
  return useContext(BottomSheetScrollLockContext);
}
