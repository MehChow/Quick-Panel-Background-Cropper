import { useEffect, useRef, useState } from "react";
import {
  logCrashlytics,
  recordCrashlyticsError,
} from "@/lib/crashlytics";
import {
  openGoodLock,
  openGoodLockInSamsungStore,
} from "./services/good-lock-link";

interface GoodLockLinkState {
  isGoodLockDialogOpen: boolean;
  isOpeningGoodLock: boolean;
  isOpeningSamsungStore: boolean;
  closeGoodLockDialog: () => void;
  openGoodLockApp: () => Promise<void>;
  openSamsungStore: () => Promise<void>;
}

export function useGoodLockLink(): GoodLockLinkState {
  const [isGoodLockDialogOpen, setIsGoodLockDialogOpen] = useState(false);
  const [isOpeningGoodLock, setIsOpeningGoodLock] = useState(false);
  const [isOpeningSamsungStore, setIsOpeningSamsungStore] = useState(false);
  const isOpeningGoodLockRef = useRef(false);
  const isOpeningSamsungStoreRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(
    () => () => {
      isMountedRef.current = false;
    },
    [],
  );

  const closeGoodLockDialog = () => {
    if (isOpeningSamsungStoreRef.current || isOpeningSamsungStore) {
      return;
    }
    setIsGoodLockDialogOpen(false);
  };

  const openGoodLockApp = async () => {
    if (isOpeningGoodLockRef.current || isOpeningGoodLock) {
      return;
    }
    isOpeningGoodLockRef.current = true;
    setIsGoodLockDialogOpen(false);
    setIsOpeningGoodLock(true);

    let didOpenGoodLock = false;
    try {
      didOpenGoodLock = await openGoodLock();
      if (!didOpenGoodLock) {
        logCrashlytics("Good Lock app unavailable");
      }
    } catch (error) {
      void recordCrashlyticsError(error, { action: "open_good_lock" });
      didOpenGoodLock = false;
    } finally {
      isOpeningGoodLockRef.current = false;
      if (isMountedRef.current) {
        setIsOpeningGoodLock(false);
        setIsGoodLockDialogOpen(!didOpenGoodLock);
      }
    }
  };

  const openSamsungStore = async () => {
    if (isOpeningSamsungStoreRef.current || isOpeningSamsungStore) {
      return;
    }
    isOpeningSamsungStoreRef.current = true;
    setIsOpeningSamsungStore(true);
    try {
      await openGoodLockInSamsungStore();
    } catch (error) {
      void recordCrashlyticsError(error, { action: "open_samsung_store" });
    } finally {
      isOpeningSamsungStoreRef.current = false;
      if (isMountedRef.current) {
        setIsOpeningSamsungStore(false);
        setIsGoodLockDialogOpen(false);
      }
    }
  };

  return {
    closeGoodLockDialog,
    isGoodLockDialogOpen,
    isOpeningGoodLock,
    isOpeningSamsungStore,
    openGoodLockApp,
    openSamsungStore,
  };
}
