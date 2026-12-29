import { runColdStartCacheMaintenance } from "@/features/quick-panel/cache/cache-maintenance";
import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import { type ReactNode, useEffect } from "react";
import { View } from "react-native";
import { StartupResetDialog } from "./StartupResetDialog";
import { useStartupResetGate } from "./useStartupResetGate";

export interface StartupResetGateProps {
  children: ReactNode;
}

function StartupReadyEffects() {
  useEffect(() => {
    void runColdStartCacheMaintenance();
  }, []);
  return null;
}

export function StartupResetGate({ children }: StartupResetGateProps) {
  const {
    handleContinue,
    handleExit,
    handleRetry,
    isWorking,
    resolution,
  } = useStartupResetGate();

  if (resolution.status !== "ready") {
    return (
      <View style={{ flex: 1 }} testID="startup-reset-gate-blocked">
        <AppGradientBackground />
        <StartupResetDialog
          busy={isWorking}
          mode={resolution.status}
          onContinue={handleContinue}
          onExit={handleExit}
          onRetry={handleRetry}
          visible
        />
      </View>
    );
  }

  return (
    <>
      <StartupReadyEffects />
      {children}
    </>
  );
}
