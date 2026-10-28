import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ani-ui/alert-dialog";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

interface PlayUpdateSuccessDialogProps {
  open: boolean;
  onAcknowledge: () => void;
}

export function PlayUpdateSuccessDialog({ open, onAcknowledge }: PlayUpdateSuccessDialogProps) {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onAcknowledge}>
      <AlertDialogContent className="border border-slate-700 bg-slate-950">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("playUpdate.successTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("playUpdate.successDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onPress={onAcknowledge} className="bg-white">
            <Text className="text-sm font-medium text-black">{t("playUpdate.successAction")}</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
