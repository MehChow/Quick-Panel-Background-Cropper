import ComponentGalleryRoute from "@/app/component-gallery";
import {
  ActionButton,
  AppBottomSheet,
  AppDialog,
  AppText,
  CompactStepper,
  computeScrollFadeOpacity,
  IconAction,
  InlineNotice,
  PairedActionFooter,
  QuietToolbar,
  resolveContentWidth,
  resolveDialogWidth,
  resolveMaxContentWidth,
  resolveSheetBottomPadding,
  ScreenShell,
  SearchInput,
  SegmentedControl,
} from "@/components/ui";
import { ComponentGalleryScreen } from "@/dev/component-gallery/ComponentGalleryScreen";
import { darkTheme, lightTheme, ThemeProvider } from "@/theme";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { BackHandler, Keyboard } from "react-native";

const mockRouterBack = jest.fn();
const mockRouterReplace = jest.fn();

jest.mock("expo-router", () => {
  const React = jest.requireActual("react");
  const { Text: RNText } = jest.requireActual("react-native");
  return {
    Redirect: ({ href }: { href: string }) =>
      React.createElement(RNText, { testID: "router-redirect" }, href),
    useRouter: () => ({
      back: mockRouterBack,
      canGoBack: () => true,
      replace: mockRouterReplace,
    }),
  };
});

jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ i18n: { language: "en" } }),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: () => Promise.resolve(),
}));

jest.mock("expo-status-bar", () => ({ StatusBar: () => null }));

jest.mock("expo-navigation-bar", () => {
  const NavigationBar = () => null;
  NavigationBar.setStyle = jest.fn();
  return { NavigationBar };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 15, left: 0, right: 0, top: 34 }),
}));

describe("Shared 2.0 UI library", () => {
  beforeEach(() => {
    mockRouterBack.mockReset();
    mockRouterReplace.mockReset();
  });

  it("computes responsive width caps, 24 dp inset, dialog width and sheet bottom clearance", () => {
    expect(resolveMaxContentWidth(320, darkTheme)).toBe(430);
    expect(resolveMaxContentWidth(390, darkTheme)).toBe(430);
    expect(resolveMaxContentWidth(480, darkTheme)).toBe(460);
    expect(resolveMaxContentWidth(600, darkTheme)).toBe(520);

    expect(resolveContentWidth(390, darkTheme)).toBe(342);
    expect(resolveContentWidth(320, darkTheme)).toBe(272);
    expect(resolveContentWidth(640, lightTheme)).toBe(520);

    expect(resolveDialogWidth(390, darkTheme)).toBe(342);
    expect(resolveDialogWidth(320, darkTheme)).toBe(272);

    expect(resolveSheetBottomPadding(0, darkTheme)).toBe(48);
    expect(resolveSheetBottomPadding(15, darkTheme)).toBe(48);
    expect(resolveSheetBottomPadding(48, darkTheme)).toBe(72);

    expect(computeScrollFadeOpacity(400, 200, 0)).toBe(1);
    expect(computeScrollFadeOpacity(400, 200, 184)).toBe(0.5);
    expect(computeScrollFadeOpacity(400, 200, 200)).toBe(0);
    expect(computeScrollFadeOpacity(160, 200, 0)).toBe(0);
  });

  it("renders SearchInput, SegmentedControl and InlineNotice with typed callbacks", async () => {
    const onSearch = jest.fn();
    const onTab = jest.fn();

    await render(
      <ThemeProvider>
        <SearchInput
          clearAccessibilityLabel="Clear search"
          onChangeText={onSearch}
          placeholder="Search or add…"
          testID="test-search"
          value="Shazam"
        />
        <SegmentedControl
          onValueChange={onTab}
          options={[
            { label: "Preset (32)", value: "preset" },
            { label: "Generic (28)", value: "generic" },
          ]}
          testID="test-segmented"
          value="preset"
        />
        <InlineNotice message="Select at least one Button to continue." testID="test-notice" tone="error" />
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByTestId("test-search-clear"));
    expect(onSearch).toHaveBeenCalledWith("");
    await fireEvent.press(screen.getByRole("tab", { name: "Generic (28)" }));
    expect(onTab).toHaveBeenCalledWith("generic");
    expect(
      screen.getByText("Select at least one Button to continue."),
    ).toBeTruthy();
  });

  it("enforces CompactStepper bounds, integer clamping and 48 dp targets", async () => {
    const onChange = jest.fn();
    const { rerender } = await render(
      <ThemeProvider>
        <CompactStepper
          decrementAccessibilityLabel="Decrease"
          decrementTestID="step-dec"
          incrementAccessibilityLabel="Increase"
          incrementTestID="step-inc"
          max={8}
          min={1}
          onChange={onChange}
          testID="step"
          value={4}
          valueTestID="step-val"
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("step-val")).toHaveTextContent("4");
    await fireEvent.press(screen.getByTestId("step-dec"));
    await fireEvent.press(screen.getByTestId("step-inc"));
    expect(onChange).toHaveBeenNthCalledWith(1, 3);
    expect(onChange).toHaveBeenNthCalledWith(2, 5);

    onChange.mockClear();
    await rerender(
      <ThemeProvider>
        <CompactStepper
          decrementAccessibilityLabel="Decrease"
          decrementTestID="step-dec"
          incrementAccessibilityLabel="Increase"
          incrementTestID="step-inc"
          max={8}
          min={1}
          onChange={onChange}
          testID="step"
          value={8}
          valueTestID="step-val"
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("step-inc").props.accessibilityState).toEqual({ disabled: true });
    await fireEvent.press(screen.getByTestId("step-inc"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("renders typography, icon action, actions and paired footer with state enforcement", async () => {
    const onPrimary = jest.fn();
    const onDisabled = jest.fn();
    const onBusy = jest.fn();
    const onIcon = jest.fn();
    const onSecondary = jest.fn();
    const onConfirm = jest.fn();

    await render(
      <ThemeProvider>
        <AppText tabularNums testID="hero-text" variant="hero">
          Quick Panel backgrounds
        </AppText>
        <ActionButton
          fullWidth
          label="Start customizing"
          onPress={onPrimary}
          size="large"
          testID="btn-primary"
          trailingIcon="arrow-right"
        />
        <ActionButton
          fullWidth
          label="Open Good Lock"
          onPress={onPrimary}
          size="large"
          testID="btn-inline-icon"
          trailingIcon="external-link"
          trailingIconPlacement="inline"
        />
        <ActionButton
          disabled
          label="Disabled action"
          onPress={onDisabled}
          size="compact"
          testID="btn-disabled"
        />
        <ActionButton
          busy
          label="Busy action"
          onPress={onBusy}
          size="large"
          testID="btn-busy"
        />
        <IconAction
          accessibilityLabel="Help"
          icon="message-circle-question-mark"
          label="Help"
          onPress={onIcon}
          testID="icon-help"
        />
        <PairedActionFooter
          primaryAction={{ label: "Confirm", onPress: onConfirm, testID: "pair-confirm" }}
          secondaryAction={{ label: "Cancel", onPress: onSecondary, testID: "pair-cancel" }}
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("hero-text")).toHaveTextContent("Quick Panel backgrounds");
    expect(screen.getByTestId("btn-busy-spinner")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("btn-primary"));
    await fireEvent.press(screen.getByTestId("btn-disabled"));
    await fireEvent.press(screen.getByTestId("btn-busy"));
    await fireEvent.press(screen.getByTestId("icon-help"));
    await fireEvent.press(screen.getByTestId("pair-cancel"));
    await fireEvent.press(screen.getByTestId("pair-confirm"));

    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onDisabled).not.toHaveBeenCalled();
    expect(onBusy).not.toHaveBeenCalled();
    expect(onIcon).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("aligns the bare icon, wrapping title and frameless gradient version badge in one dialog row", async () => {
    await render(
      <ThemeProvider>
        <AppDialog
          badge="v2.0.0"
          body="Release notes"
          testID="version-dialog"
          title="What's new"
          visible
        />
      </ThemeProvider>,
    );

    const title = screen.getByText("What's new");
    const header = title.parent!;
    const badgeContainer = screen.getByTestId("version-dialog-badge");
    const badgeText = screen.getByText("v2.0.0");

    expect(header).toHaveStyle({ flexDirection: "row", alignItems: "center" });
    expect(header.children[0]).toHaveStyle({ fontSize: 20 });
    expect(header.children[1]).toBe(title);
    expect(title).toHaveStyle({ flex: 1, fontSize: darkTheme.typography.title.fontSize });
    expect(header.children[2]).toBe(badgeContainer);
    expect(badgeText.parent).toBe(badgeContainer);
    expect(badgeContainer.props.style.backgroundColor).toBeUndefined();
    expect(badgeContainer.props.style.borderWidth).toBeUndefined();
    expect(badgeText).toHaveStyle({ fontSize: 16, fontWeight: "700", lineHeight: 22 });
    expect(screen.getByText("Release notes").parent).toBe(header.parent);

    await fireEvent(badgeContainer, "layout", {
      nativeEvent: { layout: { height: 22, width: 52, x: 0, y: 0 } },
    });
    expect(badgeText).toHaveStyle({ opacity: 0 });
  });

  it("enforces dismissible and non-dismissible dialog and bottom sheet contracts", async () => {
    const onDismiss = jest.fn();
    const onBlocked = jest.fn();
    const onSheetDismiss = jest.fn();

    const { rerender } = await render(
      <ThemeProvider>
        <AppDialog
          dismissible={false}
          onBlockedDismissAttempt={onBlocked}
          onDismiss={onDismiss}
          testID="test-dialog"
          title="Downloading update"
          tone="highlight"
          visible
        />
        <AppBottomSheet
          onDismiss={onSheetDismiss}
          testID="test-sheet"
          title="Which target should I choose?"
          visible
        >
          <AppText>Sheet body</AppText>
        </AppBottomSheet>
      </ThemeProvider>,
    );

    await fireEvent.press(
      screen.getByTestId("test-dialog-scrim", { includeHiddenElements: true }),
    );
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onBlocked).toHaveBeenCalledTimes(1);

    await fireEvent.press(
      screen.getByTestId("test-sheet-scrim", { includeHiddenElements: true }),
    );
    expect(onSheetDismiss).toHaveBeenCalledTimes(1);

    await rerender(
      <ThemeProvider>
        <AppDialog
          dismissible
          onDismiss={onDismiss}
          testID="test-dialog"
          title="What's new"
          tone="highlight"
          visible
        />
      </ThemeProvider>,
    );

    await fireEvent.press(
      screen.getByTestId("test-dialog-scrim", { includeHiddenElements: true }),
    );
    expect(onDismiss).toHaveBeenCalledTimes(1);

    const onBackOnly = jest.fn();
    const onOutsideBlocked = jest.fn();
    const backOnlyDialog = await render(
      <ThemeProvider>
        <AppDialog
          dismissOnBackPress
          dismissOnClickOutside={false}
          dismissible={false}
          onBackPress={onBackOnly}
          onBlockedDismissAttempt={onOutsideBlocked}
          testID="back-only-dialog"
          title="Couldn't access app storage"
          tone="error"
          visible
        />
      </ThemeProvider>,
    );

    await fireEvent.press(
      screen.getByTestId("back-only-dialog-scrim", { includeHiddenElements: true }),
    );
    expect(onOutsideBlocked).toHaveBeenCalledTimes(1);
    expect(onBackOnly).not.toHaveBeenCalled();

    const modal = backOnlyDialog.container.queryAll((node) => node.type === "Modal")[0];
    await fireEvent(modal, "requestClose");
    expect(onBackOnly).toHaveBeenCalledTimes(1);
  });

  it("supports QuietToolbar and ScreenShell Back ownership", async () => {
    const onBack = jest.fn();
    const onHelp = jest.fn();
    const onHardwareBack = jest.fn(() => true);
    let capturedListener: (() => boolean) | undefined;
    const addListenerSpy = jest
      .spyOn(BackHandler, "addEventListener")
      .mockImplementation((_event, listener) => {
        capturedListener = listener as () => boolean;
        return { remove: jest.fn() };
      });

    await render(
      <ThemeProvider>
        <ScreenShell
          footer={<ActionButton label="Continue" testID="shell-cta" />}
          header={
            <QuietToolbar
              helpLabel="Help"
              onBack={onBack}
              onHelp={onHelp}
              subtitle="Step 1 of 6"
              testID="shell-toolbar"
              title="Controls only"
            />
          }
          onBackPress={onHardwareBack}
        >
          <AppText>Centered body</AppText>
        </ScreenShell>
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByTestId("shell-toolbar-back"));
    await fireEvent.press(screen.getByTestId("shell-toolbar-help"));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onHelp).toHaveBeenCalledTimes(1);
    expect(capturedListener?.()).toBe(true);
    expect(onHardwareBack).toHaveBeenCalledTimes(1);

    addListenerSpy.mockRestore();
  });

  it("uses compact 16 dp bottom clearance above the IME while keeping 48 dp bar clearance when closed", async () => {
    const listeners = new Map<string, () => void>();
    const keyboardVisibleSpy = jest.spyOn(Keyboard, "isVisible").mockReturnValue(false);
    const addListenerSpy = jest
      .spyOn(Keyboard, "addListener")
      .mockImplementation((event, listener) => {
        listeners.set(event, listener as () => void);
        return { remove: jest.fn() };
      });

    await render(
      <ThemeProvider>
        <ScreenShell
          footer={<ActionButton label="Next" testID="shell-ime-cta" />}
          testID="shell-ime-root"
        >
          <AppText>Body</AppText>
        </ScreenShell>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("shell-ime-root").props.style.paddingBottom).toBe(48);

    await act(async () => {
      listeners.get("keyboardDidShow")?.();
    });
    expect(screen.getByTestId("shell-ime-root").props.style.paddingBottom).toBe(16);

    await act(async () => {
      listeners.get("keyboardDidHide")?.();
    });
    expect(screen.getByTestId("shell-ime-root").props.style.paddingBottom).toBe(48);

    addListenerSpy.mockRestore();
    keyboardVisibleSpy.mockRestore();
  });

  it("renders /component-gallery in __DEV__ across locales, presets, overlays and Back priority, and redirects in production", async () => {
    const onBack = jest.fn();
    let capturedBack: (() => boolean) | undefined;
    const backSpy = jest
      .spyOn(BackHandler, "addEventListener")
      .mockImplementation((_event, listener) => {
        capturedBack = listener as () => boolean;
        return { remove: jest.fn() };
      });
    const keyboardVisibleSpy = jest.spyOn(Keyboard, "isVisible").mockReturnValue(false);

    await render(
      <ThemeProvider>
        <ComponentGalleryScreen deviceLocale="en" onBack={onBack} />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole("switch", { name: "Brightness", checked: true });
    await fireEvent.press(toggle);
    await fireEvent.press(screen.getByTestId("gallery-locale-es"));
    expect(screen.getByRole("switch", { name: "Brillo", checked: false })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ver" })).toBeTruthy();
    expect(screen.getByTestId("gallery-pair-reset")).toHaveTextContent("Restablecer ajuste");
    await fireEvent.press(screen.getByTestId("gallery-viewport-short"));
    expect(screen.getByText("Short-height bounded scroll overflow")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("gallery-open-help-sheet"));
    expect(screen.getByTestId("gallery-help-sheet")).toBeTruthy();
    await act(async () => {
      expect(capturedBack?.()).toBe(true);
    });
    expect(screen.queryByTestId("gallery-help-sheet")).toBeNull();
    expect(onBack).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("gallery-open-download-dialog"));
    expect(screen.getByTestId("gallery-downloading-dialog")).toBeTruthy();
    await act(async () => {
      expect(capturedBack?.()).toBe(true);
    });
    expect(screen.getByTestId("gallery-downloading-dialog")).toBeTruthy();
    expect(onBack).not.toHaveBeenCalled();

    backSpy.mockRestore();
    keyboardVisibleSpy.mockRestore();

    const devGlobal = globalThis as unknown as { __DEV__: boolean };
    const originalDev = devGlobal.__DEV__;
    devGlobal.__DEV__ = false;
    try {
      await render(<ComponentGalleryRoute />);
      expect(screen.getByTestId("router-redirect")).toHaveTextContent("/");
    } finally {
      devGlobal.__DEV__ = originalDev;
    }
  });
});
