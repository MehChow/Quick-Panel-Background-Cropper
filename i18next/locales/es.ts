import type { Translations } from "./en";

const es: Translations = {
  translation: {
    common: {
      preparingImage: "Preparando imagen...",
      cancel: "Cancelar",
      close: "Cerrar",
      confirm: "Confirmar",
    },
    home: {
      title: "Fondos del Panel rápido",
      subtitle:
        "Convierte una foto en paneles continuos para Good Lock QuickStar.",
    },
    releaseAnnouncement: {
      v2_0: {
        title: "Novedades",
        body: "• Sigue automáticamente el tema claro y oscuro de tu dispositivo.\n• La configuración guiada te permite elegir directamente Solo Controles, Solo Botones o Controles + Botones.\n• Nuevas herramientas de edición de Botones para posición, aspecto por partes y progreso de exportación.",
        gotIt: "Entendido",
      },
    },
    resetUpgrade: {
      title: "¿Volver a configurar los diseños?",
      body: "Si continúas, se borrarán para siempre los diseños guardados, los botones personalizados y los ajustes de la aplicación. Tendrás que volver a calibrar. Tus fotos y los PNG exportados seguirán en la Galería. Sal para conservar tus datos por ahora.",
      continueAction: "Continuar",
      exitAction: "Salir",
      errorTitle: "No se pudo acceder al almacenamiento",
      unreadableBody:
        "QPBC no pudo leer de forma segura los datos guardados de la aplicación. Tus datos no se han borrado. Inténtalo de nuevo o sal de la aplicación.",
      cleanupFailedBody:
        "QPBC no pudo terminar de borrar los ajustes anteriores. Inténtalo de nuevo para completar la configuración o sal de la aplicación.",
      retryAction: "Reintentar",
    },
    landing: {
      startCustomizing: "Empezar a personalizar",
      previewCaption: "Una imagen, sin cortes en tus paneles",
      previewAccessibilityLabel:
        "Vista previa de una foto continua en los Controles del Panel rápido",
      previewPlayLastSong: "Última canción",
      previewMediaOutput: "Salida",
      buildLabel: "Compilación: {{version}} ({{build}})",
      calibrated: "Calibrado.",
      recalibrate: "¿Quieres volver a calibrar?",
      calibration: "Calibración",
      example: "Ejemplo",
    },
    playUpdate: {
      title: "Actualización disponible",
      description:
        "Hay una nueva versión disponible en Google Play. La aplicación se reiniciará cuando termine la descarga.",
      notNow: "Ahora no",
      update: "Actualizar",
      downloadingTitle: "Descargando actualización",
      downloadingDescription:
        "Mantén la aplicación abierta. Se reiniciará automáticamente cuando termine la descarga.",
      downloadProgressLabel: "Progreso de descarga",
      downloading: "Descargando actualización…",
      progress: "Descargando actualización… {{progress}} %",
      installingTitle: "Instalando actualización",
      installing: "Instalando actualización…",
      failedTitle: "Error al actualizar",
      failed:
        "No se pudo completar la actualización. Inténtalo de nuevo ahora o posponla para más tarde.",
      retry: "Reintentar",
      successTitle: "Actualización completada",
      successDescription: "Quick Panel Background Cropper se ha actualizado.",
      successAction: "Entendido",
      previewPage: "Vista previa del diálogo de actualización",
      previewHint:
        "Elige un estado para ver los diálogos de inicio y actualización.",
      previewBack: "Volver",
      closePreview: "Cerrar vista previa",
      preview: {
        announcement: "Novedades",
        offer: "Actualización disponible",
        disabled: "Iniciando (desactivado)",
        updating: "Descargando (indeterminado)",
        progress: "Descargando (50 %)",
        installing: "Instalando",
        error: "Error al actualizar",
        complete: "Actualización completada",
      },
    },
    mode: {
      title: "Elige tu objetivo",
      subtitle: "Los paneles admiten cualquier diseño.",
      controls: "Solo Controles",
      buttons: "Solo Botones",
      combined: "Controles + Botones",
      saved: "Diseño guardado",
      setup: "Requiere configuración",
      previous: "Objetivo anterior",
      next: "Objetivo siguiente",
      continue: "Continuar",
      help: "Ayuda",
      helpTitle: "¿Qué objetivo elijo?",
      helpSubtitle: "Elige qué quieres personalizar. Cada objetivo conserva su propia calibración.",
      recommended: "Recomendado",
      note: "Cada diseño se guarda por separado.",
      gotIt: "Entendido",
      summary: {
        controls: "Caja de botones, brillo, volumen y multimedia",
        buttons: "Botones con iconos y etiquetas",
        combined: "Una imagen continua para ambos",
      },
    },
    calibration: {
      title: "Calibración",
      subtitle: "Adapta el diseño a tu dispositivo",
      greenBoxLabel: "cuadro verde",
      layoutBoundaryLabel: "borde del panel",
      instruction:
        "Arrastra cualquier borde o esquina para ajustar el cuadro verde alrededor de todo el panel de control personalizable, incluidos el cuadro de Botones, Brillo, Volumen y Reproductor multimedia.",
      bestResultTitle: "Para obtener el mejor resultado",
      bestResultGood:
        "Mantén el cuadro verde justo por fuera del borde del panel para conseguir el recorte más preciso.",
      bestResultBad:
        "No dejes que el borde del cuadro verde se superponga al borde del panel.",
      helpButton: "Abrir ayuda de calibración",
      helpTitle: "Cómo calibrar",
      importTitle: "Importar captura del Panel rápido",
      importSubtitle: "Usa un Panel rápido totalmente expandido",
      chooseFromAlbum: "Elegir del álbum",
      reImport: "Volver a importar",
    },
    customize: {
      title: "Personalizar",
      subtitle: "Elige una imagen y ajusta su posición",
      imagePlacementHelpButton: "Abrir ayuda de colocación de imagen",
      imagePlacementHelpTitle: "Por qué el movimiento de la imagen tiene límites",
      imagePlacementHelpBody:
        "QuickStar aplica una imagen cuadrada a cada panel. Los paneles anchos solo muestran la parte central de ese cuadrado, por lo que el área oculta también debe permanecer cubierta. Amplía la imagen para tener más espacio al moverla.",
      imagePlacementBoundaryHelp:
        "Si no puedes mover la imagen lo suficiente hacia arriba o abajo, puede que no haya bastante espacio alrededor del área que quieres mostrar. Prueba a ampliar la imagen e inténtalo de nuevo.",
      pickerTitle: "Elegir imagen de fondo",
      pickerSubtitle: "Se admiten PNG, JPG y WEBP.",
      layoutPreview: "Vista previa del diseño actual",
      buttonPanelOpacity: "Intensidad de imagen del Botón",
      buttonAdjustmentImageTab: "Imagen",
      buttonAdjustmentHorizontalTab: "Horiz.",
      buttonAdjustmentVerticalTab: "Vert.",
      buttonIdentifierContentTitle: "Mostrar etiquetas",
      buttonIdentifierContentBoth: "Ambos",
      buttonIdentifierContentIcon: "Icono",
      buttonIdentifierContentNone: "Ninguno",
      buttonIdentifierContentBothAccessibility: "Mostrar icono y texto",
      buttonIdentifierContentIconAccessibility: "Mostrar solo el icono",
      buttonIdentifierContentNoneAccessibility: "Ocultar icono y texto",
      buttonIdentifierOpacity: "Intensidad de etiqueta",
      horizontalIdentifierPosition: "Posición horizontal de etiqueta",
      verticalIdentifierPosition: "Posición vertical de etiqueta",
      buttonIdentifierAppearance: "Aspecto de etiqueta",
      chooseButtonIdentifierColor:
        "Elegir color de etiqueta, color actual {{color}}",
      buttonIdentifierBrightness: "Brillo",
      buttonIdentifierIntensity: "Intensidad",
      buttonIdentifierHex: "Color HEX",
      buttonIdentifierBackgroundLight: "Claro",
      buttonIdentifierBackgroundDark: "Oscuro",
      buttonIdentifierBackgroundThemeChoice:
        "Fondo del icono, opción actual {{theme}}",
      toggleButtonIdentifierBackgroundTheme:
        "Cambiar entre fondos claros y oscuros para los iconos",
      invalidButtonIdentifierHex:
        "Introduce un color HEX válido de seis dígitos.",
      buttonIdentifierColorWheel: "Rueda de color de etiqueta",
      cancelButtonIdentifierAppearance:
        "Cancelar cambios de aspecto de etiqueta",
      buttonAppearancePreview: "Vista previa del aspecto de {{label}}",
      buttonAppearanceOverallPreview: "Vista previa del diseño completo",
      buttonAppearanceOverallPreviewHint:
        "Toca para abrir la vista previa del diseño completo. Toca el fondo atenuado para cerrarla.",
      buttonAppearanceOverallPreviewClose:
        "Cerrar vista previa del diseño completo",
      buttonAppearancePrevious: "Botón anterior",
      buttonAppearanceNext: "Botón siguiente",
      buttonAppearanceUnavailable:
        "La vista previa del Botón no está disponible.",
      chooseAnotherImage: "Elegir otra imagen",
      resetPosition: "Restablecer posición",
      exportPngs: "Exportar PNG",
      defaultCalibrated: "Diseño predeterminado calibrado.",
      advancedCalibrated: "Diseño calibrado.",
      recalibrate: "¿Quieres volver a calibrar?",
    },
    setup: {
      step: "Paso {{current}} de {{total}}",
      importTitle: "Importar captura",
      importBody: "Usa una captura del Panel rápido totalmente desplegado para que se vean todos los paneles.",
      guide: "Despliega el Panel rápido y haz una captura de pantalla.",
      busy: "Preparando la captura…",
      failed: "No pudimos abrir la captura.",
      retry: "Prueba con otra de la Galería.",
      outerTitle: "Confirmar área exterior",
      outerBody: "Arrastra los bordes verdes hasta rodear todos los paneles que quieras calibrar.",
      tutorial: "Cómo ajustar el recorte",
      tutorialBody: "Ajusta el marco a los bordes exteriores de los paneles.",
      good: "Mejor resultado",
      goodBody: "No dejes huecos en los bordes exteriores.",
      avoid: "Evita esto",
      avoidBody: "No recortes los bordes de los paneles.",
      controlsTitle: "Seleccionar Controles",
      controlsBody: "Desactiva los Controles que no aparezcan en el área exterior.",
      controlsSection: "CONTROLES DEL ÁREA EXTERIOR",
      peek: "Ver",
      closePeek: "Cerrar la vista previa del área exterior",
      buttonsTitle: "Seleccionar Botones",
      gridTitle: "Configurar cuadrícula",
      alignmentTitle: "Alinear {{panel}}",
      confirmTitle: "Revisar diseño",
      panelCount: "Panel {{current}} de {{total}}",
      stay: "Quedarme",
    },
    advancedCalibration: {
      title: "Calibración avanzada",
      outerSubtitle: "Rodea toda la región que quieras calibrar",
      combinedOuterSubtitle:
        "Rodea todos los Controles y Botones que quieras calibrar",
      combinedButtonSelectionSubtitle:
        "Elige los botones de Ajustes rápidos en el orden de exportación de QuickStar.",
      combinedGridSubtitle:
        "Configura una cuadrícula para todos los Controles y Botones seleccionados",
      combinedConfirmSubtitle:
        "Revisa todos los cuadros de Controles y Botones antes de guardar",
      buttonSelectionSubtitle:
        "Elige los botones de Ajustes rápidos en el orden de exportación de QuickStar.",
      gridSubtitle:
        "Configura la cuadrícula antes de alinear los cuadros de paneles activados",
      buttonGridSubtitle:
        "Configura la cuadrícula antes de alinear los cuadros de Botones seleccionados",
      panelSubtitle: "Arrastra y ajusta el área de {{panel}}",
      confirmSubtitle:
        "Revisa los cuadros de paneles activados antes de guardar",
      buttonConfirmSubtitle:
        "Revisa los cuadros de Botones seleccionados antes de guardar",
      panelHelpTitle: "Cómo alinear esta área",
      panelHelpBody:
        "Arrastra y ajusta el cuadro morado para colocarlo exactamente sobre los bordes de esta área. Los puntos de la cuadrícula deben quedar en los espacios que la rodean, no bajo el borde morado. Cuando el cuadro esté bien alineado, estos puntos te ayudarán a evaluar el espaciado y mantener un diseño uniforme y preciso.",
      panelHelpGood:
        "Ajusta el cuadro morado a los bordes del área para que los puntos de la cuadrícula queden en los espacios.",
      panelHelpBad:
        "No coloques el borde morado sobre los puntos de la cuadrícula ni en el espacio alrededor del área.",
      buttonPanelHelpBody:
        "Arrastra y ajusta el cuadro azul para colocarlo exactamente sobre los bordes de este Botón. Los puntos de la cuadrícula deben quedar en los espacios que lo rodean, no bajo el borde azul. Cuando el cuadro esté bien alineado, estos puntos te ayudarán a evaluar el espaciado y mantener un diseño uniforme y preciso.",
      buttonPanelHelpGood:
        "Ajusta el cuadro azul a los bordes del Botón para que los puntos de la cuadrícula queden en los espacios.",
      buttonPanelHelpBad:
        "No coloques el borde azul sobre los puntos de la cuadrícula ni en el espacio alrededor del Botón.",
      reviewHelpTitle: "Cómo revisar la calibración",
      reviewHelpBody:
        "Antes de guardar, comprueba que cada cuadro naranja encaje bien en los bordes de su panel y que los espacios entre paneles sean uniformes. Una revisión precisa ayudará a que los recortes exportados se alineen correctamente en Good Lock.",
      leaveTitle: "¿Salir de la calibración?",
      leaveBody: "Los cambios actuales no se guardarán. El diseño guardado para este objetivo se conservará.",
      leaveConfirm: "Salir de la calibración",
      columns: "Columnas",
      rows: "Filas",
      back: "Atrás",
      next: "Siguiente",
      gridHelpButton: "Ayuda de cuadrícula",
      gridControlsTitle: "Configurar cuadrícula de ajuste",
      snapStrengthTitle: "Intensidad de ajuste",
      snapStrengthLow: "Baja",
      snapStrengthBalanced: "Equilibrada",
      snapStrengthStrong: "Alta",
      gridSheetTitle: "Cómo configurar la cuadrícula",
      gridSheetSubtitle:
        "Elige el número de filas y columnas que coloque los puntos de la cuadrícula en los espacios entre tus Controles. Usa los ejemplos siguientes para decidir qué cuadrícula se ajusta mejor a tu captura de pantalla.",
      buttonGridSheetSubtitle:
        "Elige el número de filas y columnas que coloque los puntos de la cuadrícula en los espacios entre tus Botones. Usa los ejemplos siguientes para decidir qué cuadrícula se ajusta mejor a tu captura de pantalla.",
      combinedGridSheetSubtitle:
        "Elige el número de filas y columnas que coloque los puntos de la cuadrícula en los espacios alrededor de los Controles y Botones.",
      buttonSearchPlaceholder: "Buscar o añadir…",
      clearSearch: "Borrar búsqueda",
      selectedButtons: "Seleccionados: {{count}}",
      noButtonsSelected:
        "Toca los Botones de abajo para añadirlos o busca para crear uno personalizado.",
      duplicateButtonNotice:
        "«{{label}}» ya está seleccionado. No se pueden añadir etiquetas duplicadas.",
      duplicateButtonHint:
        "Usa un nombre diferente para un Botón personalizado.",
      addCustomButtonLabel: "Añadir «{{label}}»",
      customIconDialogTitle: "Elegir un icono de Botón",
      customIconDialogBody:
        "Elige un icono para «{{label}}» para identificarlo al alinear y personalizar.",
      customIconPresetTab: "Predefinidos",
      customIconOtherTab: "Genéricos",
      customIconGridCount: "MOSTRANDO {{visible}} DE {{total}}",
      customIconStar: "Estrella",
      customIconZap: "Rayo",
      customIconSparkles: "Destellos",
      customIconCircle: "Círculo",
      customIconMusic: "Música",
      customIconGamepad: "Mando de juego",
      customIconGlobe: "Globo",
      customIconSliders: "Controles deslizantes",
      customIconHeart: "Corazón",
      customIconBell: "Campana",
      customIconBookmark: "Marcador",
      customIconBriefcase: "Maletín",
      customIconCalendar: "Calendario",
      customIconCar: "Coche",
      customIconCloud: "Nube",
      customIconCoffee: "Café",
      customIconGift: "Regalo",
      customIconKey: "Llave",
      customIconLightbulb: "Bombilla",
      customIconPalette: "Paleta",
      customIconRocket: "Cohete",
      customIconFlag: "Bandera",
      customIconShoppingBag: "Bolsa de compras",
      customIconTimer: "Temporizador",
      customIconDarkMode: "Modo oscuro",
      customIconSound: "Sonido",
      customIconVibrate: "Vibración",
      customIconMute: "Silencio",
      remove: "Eliminar",
    },
    export: {
      successTitle: "Exportación completada",
      successSubtitle: "Aplícalos en QuickStar en el orden indicado",
      openGoodLock: "Abrir Good Lock",
      openingGoodLock: "Abriendo Good Lock",
      goodLockUnavailableTitle: "No se puede abrir Good Lock",
      goodLockUnavailableDescription:
        "Puede que Good Lock no esté instalado o no se pueda abrir desde aquí. ¿Quieres abrir Galaxy Store para instalarlo?",
      openSamsungStore: "Abrir Galaxy Store",
      openingSamsungStore: "Abriendo Galaxy Store",
      backHome: "Volver al inicio",
      albumName: "Exportaciones del Panel rápido",
    },
    preset: {
      defaultLabel: "Galaxy S25+ / One UI 8.5 predeterminado",
      calibratedLabel: "{{label}} calibrado",
      advancedLabel: "Diseño avanzado personalizado de One UI 8.5",
      combinedLabel:
        "Diseño combinado de Controles y Botones de One UI 8.5",
    },
    panels: {
      buttonBox: "Cuadro de Botones",
      brightness: "Brillo",
      volume: "Volumen",
      mediaPlayer: "Reproductor multimedia",
    },
    buttonLabels: {
      "wi-fi": "Wi-Fi",
      bluetooth: "Bluetooth",
      "auto-rotate": "Giro automático",
      flashlight: "Linterna",
      "flight-mode": "Modo avión",
      location: "Ubicación",
      "mobile-data": "Datos móviles",
      "mobile-hotspot": "Punto de acceso móvil",
      "power-saving": "Ahorro de energía",
      "smart-view": "Smart View",
      "nearby-devices": "Dispositivos cercanos",
      "eye-comfort-shield": "Protector de la vista",
      "do-not-disturb": "No molestar",
      "link-to-windows": "Conexión a Windows",
      "quick-share": "Quick Share",
      nfc: "NFC",
      "wireless-powershare": "Wireless PowerShare",
      "screen-recorder": "Grabadora de pantalla",
      "take-screenshot": "Captura de pantalla",
      modes: "Modos",
      "dolby-atmos": "Dolby Atmos",
      "extra-dim": "Atenuación extra",
      "secure-folder": "Carpeta segura",
      "always-on-display": "Always On Display",
      "qr-code-scanner": "Escáner de códigos QR",
      "live-caption": "Subtítulos instantáneos",
      "performance-profile": "Perfil de rendimiento",
      "wireless-dex": "DeX inalámbrico",
      smartthings: "SmartThings",
      "camera-access": "Acceso a la cámara",
      "microphone-access": "Acceso al micrófono",
      "privacy-display": "Pantalla de privacidad",
    },
    errors: {
      mustCalibrate:
        "Calibra el área del Panel rápido antes de personalizarla.",
      importScreenshotFirst:
        "Importa primero una captura de pantalla del Panel rápido.",
      mediaLibraryPermission:
        "Se necesita permiso para acceder a la biblioteca multimedia y guardar las exportaciones.",
      exportSurfaceMissing:
        "La vista previa de exportación de {{panel}} no está disponible.",
      unableToOpenImagePicker: "No se puede abrir el selector de imágenes.",
      imagePickerRestartRequired:
        "Android ha detectado cambios en los ajustes del sistema. Reinicia la aplicación e inténtalo de nuevo.",
      unableToProcessImage: "No se puede procesar esta imagen.",
      unableToExport: "No se pueden exportar las imágenes.",
      confirmOuterFirst:
        "Confirma primero el área exterior de personalización.",
      invalidAdvancedPanels:
        "Mantén los cuadros de paneles seleccionados dentro del área exterior y sin superponerlos.",
      selectControl: "Selecciona al menos un Control.",
      selectAdvancedButton: "Selecciona al menos un Botón para continuar.",
      selectCombinedButton:
        "Selecciona al menos un Botón para continuar.",
      combinedPanelOverlap:
        "Mueve o ajusta el cuadro actual para que no se superponga a un cuadro completado.",
      invalidCombinedPanels:
        "Comprueba todos los cuadros de Controles y Botones seleccionados antes de guardar.",
    },
  },
};

export default es;
