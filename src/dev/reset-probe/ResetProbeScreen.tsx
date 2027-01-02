import {
  ActionButton,
  AppText,
  QuietToolbar,
  ScreenShell,
} from "@/components/ui";
import {
  applyDevStorageFixture,
  inspectDevStorageDiagnostics,
  type StorageDiagnosticsSnapshot,
} from "@/features/quick-panel/store/startup-storage";
import { useAppTheme } from "@/theme";
import { useState } from "react";
import { View } from "react-native";
import { resetProbeFixturePresets } from "./reset-probe-fixtures";

interface ResetProbeScreenProps {
  onBack: () => void;
}

export function ResetProbeScreen({ onBack }: ResetProbeScreenProps) {
  const { colors, radii, spacing } = useAppTheme();
  const [status, setStatus] = useState("Ready");
  const [diag, setDiag] = useState<StorageDiagnosticsSnapshot>(() =>
    inspectDevStorageDiagnostics(),
  );

  const refresh = (label: string) => {
    setDiag(inspectDevStorageDiagnostics());
    setStatus(label);
  };

  const cardStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.large,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  };

  return (
    <ScreenShell
      centerContent={false}
      header={
        <QuietToolbar
          backAccessibilityLabel="Back"
          onBack={onBack}
          subtitle="DEV FIXTURES · FORCE-STOP TO RETEST"
          testID="reset-probe-toolbar"
          title="1.x -> 2.x Reset Probe"
        />
      }
      testID="reset-probe-screen"
    >
      <View style={cardStyle} testID="reset-probe-diagnostics">
        <AppText tone="highlight" variant="micro">{status}</AppText>
        <AppText tone="secondary" variant="caption">
          {`legacy quick-panel: ${diag.legacyExists ? `${diag.legacyKeys.length} keys` : "absent"}`}
        </AppText>
        <AppText tone="secondary" variant="caption">
          {`v2 quick-panel-v2: ${diag.v2Exists ? `${diag.v2Keys.length} keys` : "absent"}`}
        </AppText>
        <AppText tone="secondary" variant="caption">
          {`other store: ${diag.otherStoreExists ? `${diag.otherStoreKeys.length} keys` : "absent"}`}
        </AppText>
        <AppText tone="muted" variant="micro">
          {`boundary: ${diag.v2BoundaryRaw ?? "none"}`}
        </AppText>
      </View>

      <View style={cardStyle}>
        {resetProbeFixturePresets.map((preset) => (
          <ActionButton
            fullWidth
            key={preset.id}
            label={preset.label}
            onPress={() => {
              applyDevStorageFixture(preset.build());
              refresh(preset.statusLabel);
            }}
            size="compact"
            testID={preset.testID}
            variant="secondary"
          />
        ))}
        <ActionButton
          fullWidth
          label="Refresh diagnostics"
          onPress={() => refresh("Refreshed")}
          size="compact"
          testID="reset-probe-refresh"
          variant="primary"
        />
      </View>
    </ScreenShell>
  );
}
