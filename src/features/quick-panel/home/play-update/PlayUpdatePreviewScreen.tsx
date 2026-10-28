import { Button } from "@/components/ani-ui/button";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlayUpdateDialog, type UpdateDialogState } from "./PlayUpdateDialog";

type PreviewState = "offer" | "updating" | "progress" | "error";
const states: PreviewState[] = ["offer", "updating", "progress", "error"];

export function PlayUpdatePreviewScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selected, setSelected] = useState<PreviewState | null>(null);
  const state: UpdateDialogState = selected === "progress" ? "updating" : selected ?? "offer";
  const close = () => setSelected(null);
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <Text className="text-2xl font-semibold text-white">{t("playUpdate.previewPage")}</Text>
        <Text className="text-zinc-300">{t("playUpdate.previewHint")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {states.map(item => <Button key={item} variant="outline" onPress={() => setSelected(item)}>{t(`playUpdate.preview.${item}`)}</Button>)}
        </View>
        <Button variant="outline" onPress={() => router.back()}>{t("playUpdate.previewBack")}</Button>
      </ScrollView>
      <PlayUpdateDialog open={selected !== null} state={state} progress={selected === "progress" ? 50 : null} onPostpone={close} onUpdate={close} onClosePreview={close} />
    </SafeAreaView>
  );
}
