import type { QpbcTheme } from "@/theme";
import type { ProbeCopy } from "./probe-copy";

interface ComposeModalSheetProbeProps {
  bottomInset: number;
  copy: ProbeCopy;
  isPresented: boolean;
  onDismiss: (source: "cancel" | "system" | "confirm") => void;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ComposeModalSheetProbe(_props: ComposeModalSheetProbeProps) {
  return null;
}
