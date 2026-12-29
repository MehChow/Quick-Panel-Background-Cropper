export type ProbeLocale = "en" | "zh-TW" | "es";

export interface ProbeCopy {
  title: string;
  subtitle: string;
  back: string;
  continueAction: string;
  disabledAction: string;
  secondaryAction: string;
  textAction: string;
  searchPlaceholder: string;
  clearLabel: string;
  toggleLabel: string;
  disabledToggleLabel: string;
  snapLabel: string;
  snapStops: readonly [string, string, string];
  intensityLabel: string;
  catalogTitle: string;
  selectedCount: (count: number) => string;
  openHelpSheet: string;
  openInteractiveSheet: string;
  openComposeSheet: string;
  openDownloadDialog: string;
  helpTitle: string;
  helpBody: string;
  helpControlsTitle: string;
  helpControlsSummary: string;
  helpRecommended: string;
  helpButtonsTitle: string;
  helpButtonsSummary: string;
  helpCombinedTitle: string;
  helpCombinedSummary: string;
  helpSeparateNote: string;
  gotIt: string;
  downloadTitle: string;
  downloadBody: string;
  downloadProgressLabel: string;
  sheetTitle: string;
  sheetSubtitle: string;
  hexLabel: string;
  hexPlaceholder: string;
  hexInvalid: string;
  hexValid: string;
  opacitySliderLabel: string;
  externalDismissAction: string;
  cancel: string;
  confirm: string;
  captureTitle: string;
  captureButton: string;
  resetGesture: string;
}

const en: ProbeCopy = {
  title: "Expo UI Android Probe",
  subtitle: "Universal @expo/ui first, Compose escape hatches, RN gesture/capture outside Host.",
  back: "Back",
  continueAction: "Continue",
  disabledAction: "Unavailable action",
  secondaryAction: "Reset fit",
  textAction: "Learn more",
  searchPlaceholder: "Search or custom Button…",
  clearLabel: "Clear",
  toggleLabel: "Button box",
  disabledToggleLabel: "Disabled toggle row",
  snapLabel: "SNAP STRENGTH",
  snapStops: ["Low", "Balanced", "Strong"],
  intensityLabel: "BUTTON IMAGE INTENSITY",
  catalogTitle: "Button catalog",
  selectedCount: (count) => `${count} selected`,
  openHelpSheet: "Open Help sheet (T4)",
  openInteractiveSheet: "Open Universal interactive sheet",
  openComposeSheet: "Open Compose ModalBottomSheet",
  openDownloadDialog: "Open non-dismissible download (O15)",
  helpTitle: "Which target should I choose?",
  helpBody: "Pick what you want to theme. Each target stores its own calibration layout.",
  helpControlsTitle: "Controls only",
  helpControlsSummary: "Button box, brightness, volume and media controls.",
  helpRecommended: "Recommended",
  helpButtonsTitle: "Buttons only",
  helpButtonsSummary: "Individual quick setting tiles like Wi-Fi or Flashlight.",
  helpCombinedTitle: "Controls + Buttons",
  helpCombinedSummary: "One seamless background across both Controls and Buttons.",
  helpSeparateNote: "Each target keeps its own saved calibration layout.",
  gotIt: "Got it",
  downloadTitle: "Downloading update",
  downloadBody: "Keep the app open. It restarts automatically when the download finishes.",
  downloadProgressLabel: "Download progress",
  sheetTitle: "Interactive sheet probe",
  sheetSubtitle: "Catalog list, focused HEX entry, gesture slider, keyboard and equal footer.",
  hexLabel: "Icon color HEX",
  hexPlaceholder: "#7E5BA8",
  hexInvalid: "Enter a 6-digit HEX color like #7E5BA8.",
  hexValid: "Valid HEX color ready to confirm.",
  opacitySliderLabel: "GESTURE OPACITY SLIDER",
  externalDismissAction: "External close (3s)",
  cancel: "Cancel",
  confirm: "Confirm",
  captureTitle: "RN Gesture + ViewShot (outside Host)",
  captureButton: "Capture 1024×1024 PNG",
  resetGesture: "Reset",
};

const zhTW: ProbeCopy = {
  title: "Expo UI Android 互動驗證",
  subtitle: "優先使用通用 @expo/ui，對照 Compose 方案，手勢與擷取保持在 Host 外。",
  back: "返回",
  continueAction: "繼續",
  disabledAction: "目前無法使用",
  secondaryAction: "重設位置",
  textAction: "瞭解更多",
  searchPlaceholder: "搜尋或自訂按鈕…",
  clearLabel: "清除",
  toggleLabel: "按鈕區塊",
  disabledToggleLabel: "停用的切換列",
  snapLabel: "吸附強度",
  snapStops: ["低", "平衡", "強"],
  intensityLabel: "按鈕背景強度",
  catalogTitle: "按鈕目錄",
  selectedCount: (count) => `已選擇 ${count} 個`,
  openHelpSheet: "開啟說明工作表 (T4)",
  openInteractiveSheet: "開啟通用互動工作表",
  openComposeSheet: "開啟 Compose 工作表",
  openDownloadDialog: "開啟不可關閉下載視窗 (O15)",
  helpTitle: "該選擇哪個目標？",
  helpBody: "選擇你要套用背景的項目。每個目標都會各自儲存校正版面。",
  helpControlsTitle: "僅控制項",
  helpControlsSummary: "按鈕區塊、亮度、音量與媒體控制項。",
  helpRecommended: "推薦",
  helpButtonsTitle: "僅按鈕",
  helpButtonsSummary: "個別快捷設定按鈕，例如 Wi-Fi 或手電筒。",
  helpCombinedTitle: "控制項 + 按鈕",
  helpCombinedSummary: "在控制項與按鈕間呈現連續一致的背景。",
  helpSeparateNote: "每個目標都會分開保留已儲存的校正版面。",
  gotIt: "我知道了",
  downloadTitle: "正在下載更新",
  downloadBody: "請保持應用程式開啟。下載完成後將會自動重新啟動。",
  downloadProgressLabel: "下載進度",
  sheetTitle: "互動工作表測試",
  sheetSubtitle: "可捲動清單、HEX 輸入、手勢滑桿、鍵盤與等寬底部按鈕。",
  hexLabel: "圖示顏色 HEX",
  hexPlaceholder: "#7E5BA8",
  hexInvalid: "請輸入 6 位數 HEX 色碼，例如 #7E5BA8。",
  hexValid: "有效的 HEX 色碼，可套用。",
  opacitySliderLabel: "手勢透明度滑桿",
  externalDismissAction: "外部關閉 (3秒)",
  cancel: "取消",
  confirm: "確認",
  captureTitle: "RN 手勢與擷取（位於 Host 外）",
  captureButton: "擷取 1024×1024 PNG",
  resetGesture: "重設",
};

const es: ProbeCopy = {
  title: "Prueba Expo UI en Android",
  subtitle: "Controles universales @expo/ui primero, Compose si hace falta y gestos RN fuera de Host.",
  back: "Atrás",
  continueAction: "Continuar",
  disabledAction: "Acción no disponible",
  secondaryAction: "Restablecer ajuste",
  textAction: "Más información",
  searchPlaceholder: "Buscar o botón personalizado…",
  clearLabel: "Borrar",
  toggleLabel: "Bloque de botones",
  disabledToggleLabel: "Interruptor desactivado",
  snapLabel: "INTENSIDAD DE AJUSTE",
  snapStops: ["Baja", "Equilibrada", "Fuerte"],
  intensityLabel: "INTENSIDAD DE IMAGEN",
  catalogTitle: "Catálogo de botones",
  selectedCount: (count) => `${count} seleccionados`,
  openHelpSheet: "Abrir hoja de ayuda (T4)",
  openInteractiveSheet: "Abrir hoja interactiva universal",
  openComposeSheet: "Abrir hoja Compose",
  openDownloadDialog: "Abrir descarga fija (O15)",
  helpTitle: "¿Qué objetivo debo elegir?",
  helpBody: "Elige qué paneles quieres personalizar. Cada objetivo guarda su propia calibración.",
  helpControlsTitle: "Solo controles",
  helpControlsSummary: "Bloque de botones, brillo, volumen y reproductor multimedia.",
  helpRecommended: "Recomendado",
  helpButtonsTitle: "Solo botones",
  helpButtonsSummary: "Botones individuales como Wi-Fi o Linterna.",
  helpCombinedTitle: "Controles + Botones",
  helpCombinedSummary: "Un fondo continuo en controles y botones a la vez.",
  helpSeparateNote: "Cada objetivo conserva su propia calibración guardada.",
  gotIt: "Entendido",
  downloadTitle: "Descargando actualización",
  downloadBody: "Mantén la app abierta. Se reiniciará automáticamente al terminar la descarga.",
  downloadProgressLabel: "Progreso de descarga",
  sheetTitle: "Hoja interactiva de prueba",
  sheetSubtitle: "Lista desplazable, campo HEX, deslizador táctil, teclado y pie simétrico.",
  hexLabel: "Color HEX del icono",
  hexPlaceholder: "#7E5BA8",
  hexInvalid: "Introduce un color HEX de 6 dígitos como #7E5BA8.",
  hexValid: "Color HEX válido listo para confirmar.",
  opacitySliderLabel: "DESLIZADOR DE OPACIDAD",
  externalDismissAction: "Cierre externo (3 s)",
  cancel: "Cancelar",
  confirm: "Confirmar",
  captureTitle: "Gestos RN y captura (fuera de Host)",
  captureButton: "Capturar PNG 1024×1024",
  resetGesture: "Restablecer",
};

const copyByLocale: Record<ProbeLocale, ProbeCopy> = {
  en,
  "zh-TW": zhTW,
  es,
};

export function resolveProbeLocale(locale: string): ProbeLocale {
  const normalized = locale.toLowerCase();
  if (normalized.startsWith("zh")) {
    return "zh-TW";
  }
  if (normalized.startsWith("es")) {
    return "es";
  }
  return "en";
}

export function getProbeCopy(locale: ProbeLocale): ProbeCopy {
  return copyByLocale[locale];
}
