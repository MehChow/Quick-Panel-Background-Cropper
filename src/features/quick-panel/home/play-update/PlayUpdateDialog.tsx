import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ani-ui/alert-dialog";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";

export type UpdateDialogState = "offer" | "updating" | "error";

interface PlayUpdateDialogProps {
  open: boolean;
  state: UpdateDialogState;
  progress: number | null;
  onPostpone: () => void;
  onUpdate: () => void;
  actionsDisabled?: boolean;
  onClosePreview?: () => void;
}

export function PlayUpdateDialog({ open, state, progress, onPostpone, onUpdate, onClosePreview, actionsDisabled = false }: PlayUpdateDialogProps) {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={() => {}}>
      <AlertDialogContent className="border border-slate-700 bg-slate-950">
        <AlertDialogHeader>
          <AlertDialogTitle>🚀 {t("playUpdate.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {state === "offer" ? t("playUpdate.description") : state === "error" ? t("playUpdate.failed") : progress === null ? t("playUpdate.downloading") : t("playUpdate.progress", { progress })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {state === "updating" ? (
          <View className="items-center py-3" accessibilityLiveRegion="polite">
            <ActivityIndicator size="large" color="white" />
          </View>
        ) : (
          <AlertDialogFooter>
            <AlertDialogCancel onPress={onPostpone} disabled={actionsDisabled} className="border-0">
              <Text className="text-sm font-medium text-white">{t("playUpdate.notNow")}</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={onUpdate} disabled={actionsDisabled} className="bg-white">
              <Text className="text-sm font-medium text-black">{t(state === "error" ? "playUpdate.retry" : "playUpdate.update")}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        )}
        {onClosePreview && <Text accessibilityRole="button" onPress={onClosePreview} className="pt-4 text-center text-zinc-400">{t("playUpdate.closePreview")}</Text>}
      </AlertDialogContent>
    </AlertDialog>
  );
}
