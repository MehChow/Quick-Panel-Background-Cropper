export type GalleryLocale = "en" | "zh" | "es";

export interface GalleryCopy {
  backLabel: string;
  brightness: string;
  clearSearchLabel: string;
  decrementLabel: string;
  genericTabLabel: string;
  incrementLabel: string;
  noticeErrorText: string;
  peek: string;
  presetTabLabel: string;
  searchPlaceholder: string;
  buildLabel: string;
  busyLabel: string;
  cancelAction: string;
  confirmAction: string;
  continueAction: string;
  defaultLabel: string;
  disabledLabel: string;
  downloadBody: string;
  downloadProgress: string;
  downloadTitle: string;
  errorLabel: string;
  focusedLabel: string;
  gotItAction: string;
  helpBody: string;
  helpButton: string;
  helpNote: string;
  helpRows: readonly { badge?: string; detail: string; name: string }[];
  helpTitle: string;
  heroCaption: string;
  heroSubtitle: string;
  heroTitle: string;
  keyboardPlaceholder: string;
  leaveBody: string;
  leaveConfirm: string;
  leaveStay: string;
  leaveTitle: string;
  pressedLabel: string;
  resetFitAction: string;
  selectedLabel: string;
  startCustomizing: string;
  successBody: string;
  successTitle: string;
  toolbarTitle: string;
  whatsNewItems: readonly string[];
  whatsNewTitle: string;
}

const COPY: Record<GalleryLocale, GalleryCopy> = {
  en: {
    brightness: "Brightness",
    clearSearchLabel: "Clear search",
    decrementLabel: "Decrease count",
    genericTabLabel: "Generic (28)",
    incrementLabel: "Increase count",
    noticeErrorText: "Select at least one Button to continue.",
    peek: "Peek",
    presetTabLabel: "Preset (32)",
    searchPlaceholder: "Search or add…",
    backLabel: "Back",
    buildLabel: "Build: 1.7.5 (30000051)",
    busyLabel: "Busy",
    cancelAction: "Cancel",
    confirmAction: "Confirm",
    continueAction: "Continue",
    defaultLabel: "Default",
    disabledLabel: "Disabled",
    downloadBody: "Keep the app open while the update downloads. QPBC restarts automatically when ready.",
    downloadProgress: "Download progress",
    downloadTitle: "Downloading update",
    errorLabel: "Error",
    focusedLabel: "Focused",
    gotItAction: "Got it",
    helpBody: "Pick what you want to theme. Each target stores its own calibration layout.",
    helpButton: "Help",
    helpNote: "You can switch targets later without losing other saved layouts.",
    helpRows: [
      { badge: "Recommended", detail: "Button box, Brightness, Volume, and Media player.", name: "Controls only" },
      { detail: "Individual Quick Panel toggle tiles in your chosen order.", name: "Buttons only" },
      { detail: "One seamless background spanning both Controls and Buttons.", name: "Controls + Buttons" },
      { detail: "Scrollable overflow proof item: outer crop coordinates stay shared.", name: "Calibration note" },
      { detail: "Scrollable overflow proof item: 1024×1024 PNGs export in QuickStar order.", name: "Export note" },
    ],
    helpTitle: "Which target should I choose?",
    heroCaption: "One image, seamlessly across your panels",
    heroSubtitle: "Turn one photo into seamless Good Lock QuickStar panels.",
    heroTitle: "Quick Panel backgrounds",
    keyboardPlaceholder: "Type here to test IME & Back dismissal",
    leaveBody: "Your unsaved alignment changes will be discarded. Your previous saved layout stays intact.",
    leaveConfirm: "Leave calibration",
    leaveStay: "Stay",
    leaveTitle: "Leave calibration?",
    pressedLabel: "Pressed",
    resetFitAction: "Reset fit",
    selectedLabel: "Selected",
    startCustomizing: "Start customizing",
    successBody: "Your update is installed and ready to use.",
    successTitle: "Update complete",
    toolbarTitle: "Component gallery",
    whatsNewItems: [
      "Follows your device Dark and Light theme automatically across screens and overlays.",
      "Shared 2.0 actions, dialogs, and bottom sheets keep 48 dp touch targets and 24 dp insets.",
    ],
    whatsNewTitle: "What's new",
  },
  zh: {
    brightness: "亮度",
    clearSearchLabel: "清除搜尋",
    decrementLabel: "減少數量",
    genericTabLabel: "一般 (28)",
    incrementLabel: "增加數量",
    noticeErrorText: "請至少選擇一個按鈕再繼續。",
    peek: "預覽",
    presetTabLabel: "預設 (32)",
    searchPlaceholder: "搜尋或新增…",
    backLabel: "返回",
    buildLabel: "版本：1.7.5 (30000051)",
    busyLabel: "忙碌中",
    cancelAction: "取消",
    confirmAction: "確認",
    continueAction: "繼續",
    defaultLabel: "預設",
    disabledLabel: "已停用",
    downloadBody: "下載更新時請保持應用程式開啟，完成後將自動重新啟動。",
    downloadProgress: "下載進度",
    downloadTitle: "正在下載更新",
    errorLabel: "錯誤",
    focusedLabel: "聚焦",
    gotItAction: "知道了",
    helpBody: "選擇你想套用背景的項目，每個目標都會各自儲存校正版面。",
    helpButton: "說明",
    helpNote: "之後可隨時切換目標，不會覆蓋其他已儲存的版面。",
    helpRows: [
      { badge: "推薦", detail: "按鈕區、亮度、音量與媒體播放器。", name: "僅控制項" },
      { detail: "依照你選擇的順序設定個別快捷按鈕。", name: "僅按鈕" },
      { detail: "讓一張圖片無縫跨越所有控制項與按鈕。", name: "控制項 + 按鈕" },
      { detail: "捲動溢位驗證項目：外框座標在步驟間共用。", name: "校正說明" },
      { detail: "捲動溢位驗證項目：依 QuickStar 順序匯出 1024×1024 PNG。", name: "匯出說明" },
    ],
    helpTitle: "應該選擇哪個目標？",
    heroCaption: "一張圖片，無縫銜接你的快捷面板",
    heroSubtitle: "將一張照片裁切為無縫的 Good Lock QuickStar 面板背景。",
    heroTitle: "快捷面板背景裁切",
    keyboardPlaceholder: "輸入文字以測試鍵盤與返回鍵",
    leaveBody: "尚未儲存的對齊調整將會捨棄，先前儲存的版面仍會保留。",
    leaveConfirm: "離開校正",
    leaveStay: "留下",
    leaveTitle: "要離開校正嗎？",
    pressedLabel: "按下",
    resetFitAction: "重設位置",
    selectedLabel: "已選取",
    startCustomizing: "開始自訂",
    successBody: "更新已安裝完成，現在可以繼續編輯。",
    successTitle: "更新完成",
    toolbarTitle: "元件展示",
    whatsNewItems: [
      "自動跟隨裝置的深色與淺色主題，涵蓋畫面與彈出面板。",
      "共用 2.0 按鈕、對話框與底部工作表皆維持 48 dp 觸控區與 24 dp 邊距。",
    ],
    whatsNewTitle: "最新功能",
  },
  es: {
    brightness: "Brillo",
    clearSearchLabel: "Borrar búsqueda",
    decrementLabel: "Reducir cantidad",
    genericTabLabel: "Genéricos (28)",
    incrementLabel: "Aumentar cantidad",
    noticeErrorText: "Selecciona al menos un Botón para continuar.",
    peek: "Ver",
    presetTabLabel: "Predefinidos (32)",
    searchPlaceholder: "Buscar o añadir…",
    backLabel: "Atrás",
    buildLabel: "Compilación: 1.7.5 (30000051)",
    busyLabel: "Ocupado",
    cancelAction: "Cancelar",
    confirmAction: "Confirmar",
    continueAction: "Continuar",
    defaultLabel: "Normal",
    disabledLabel: "Desactivado",
    downloadBody: "Mantén la app abierta mientras se descarga la actualización. Se reiniciará automáticamente.",
    downloadProgress: "Progreso de descarga",
    downloadTitle: "Descargando actualización",
    errorLabel: "Error",
    focusedLabel: "Enfocado",
    gotItAction: "Entendido",
    helpBody: "Elige qué quieres personalizar. Cada objetivo guarda su propia calibración.",
    helpButton: "Ayuda",
    helpNote: "Puedes cambiar de objetivo más tarde sin perder otros diseños guardados.",
    helpRows: [
      { badge: "Recomendado", detail: "Caja de botones, Brillo, Volumen y Reproductor multimedia.", name: "Solo controles" },
      { detail: "Botones individuales del Panel rápido en el orden elegido.", name: "Solo botones" },
      { detail: "Un fondo continuo que abarca controles y botones.", name: "Controles + Botones" },
      { detail: "Elemento de desplazamiento: el recorte exterior se mantiene compartido.", name: "Nota de calibración" },
      { detail: "Elemento de desplazamiento: PNG de 1024×1024 en orden de QuickStar.", name: "Nota de exportación" },
    ],
    helpTitle: "¿Qué objetivo debo elegir?",
    heroCaption: "Una sola imagen continua en tus paneles",
    heroSubtitle: "Convierte una foto en paneles continuos para Good Lock QuickStar.",
    heroTitle: "Fondos del Panel rápido",
    keyboardPlaceholder: "Escribe aquí para probar teclado y Atrás",
    leaveBody: "Se descartarán los cambios sin guardar. Tu diseño guardado anterior permanecerá intacto.",
    leaveConfirm: "Salir de la calibración",
    leaveStay: "Quedarme",
    leaveTitle: "¿Salir de la calibración?",
    pressedLabel: "Pulsado",
    resetFitAction: "Restablecer ajuste",
    selectedLabel: "Seleccionado",
    startCustomizing: "Empezar a personalizar",
    successBody: "La actualización se instaló correctamente y está lista para usar.",
    successTitle: "Actualización completada",
    toolbarTitle: "Galería de componentes",
    whatsNewItems: [
      "Sigue automáticamente el tema oscuro y claro del dispositivo en pantallas y paneles.",
      "Botones, diálogos y hojas compartidas 2.0 mantienen áreas táctiles de 48 dp y márgenes de 24 dp.",
    ],
    whatsNewTitle: "Novedades",
  },
};

export function resolveGalleryLocale(language?: string): GalleryLocale {
  const normalized = language?.toLowerCase() ?? "en";
  if (normalized.startsWith("zh")) return "zh";
  if (normalized.startsWith("es")) return "es";
  return "en";
}

export function getGalleryCopy(locale: GalleryLocale): GalleryCopy {
  return COPY[locale];
}
