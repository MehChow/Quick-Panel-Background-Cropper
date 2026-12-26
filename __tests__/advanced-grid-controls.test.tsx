import { AdvancedGridControls } from "@/features/quick-panel/calibration/advanced/components/AdvancedGridControls";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Appearance, Dimensions } from "react-native";
import i18n from "../i18next/i18next";

const originalWindow = Dimensions.get("window");

afterEach(() => {
  jest.restoreAllMocks();
  Dimensions.set({ window: originalWindow });
});

describe("AdvancedGridControls", () => {
  it("renders Columns and Rows side by side with 48 dp targets, 5-dot divider and only Rows + disabled at 4 x 8", async () => {
    await i18n.changeLanguage("en");
    const onColumnsChange = jest.fn();
    const onRowsChange = jest.fn();

    await render(
      <ThemeProvider>
        <AdvancedGridControls
          columns={4}
          onColumnsChange={onColumnsChange}
          onRowsChange={onRowsChange}
          rows={8}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText("Columns")).toBeTruthy();
    expect(screen.getByText("Rows")).toBeTruthy();
    expect(screen.getByTestId("advanced-grid-columns-value")).toHaveTextContent("4");
    expect(screen.getByTestId("advanced-grid-rows-value")).toHaveTextContent("8");
    expect(screen.getByTestId("advanced-grid-divider")).toBeTruthy();
    for (let i = 0; i < 5; i++) {
      expect(screen.getByTestId(`advanced-grid-divider-dot-${i}`)).toBeTruthy();
    }

    const colDec = screen.getByTestId("advanced-grid-columns-decrement");
    const colInc = screen.getByTestId("advanced-grid-columns-increment");
    const rowDec = screen.getByTestId("advanced-grid-rows-decrement");
    const rowInc = screen.getByTestId("advanced-grid-rows-increment");

    for (const btn of [colDec, colInc, rowDec, rowInc]) {
      expect(btn.props.style).toEqual(expect.objectContaining({ height: 48, width: 48 }));
    }

    expect(colDec.props.accessibilityState).toEqual({ disabled: false });
    expect(colInc.props.accessibilityState).toEqual({ disabled: false });
    expect(rowDec.props.accessibilityState).toEqual({ disabled: false });
    expect(rowInc.props.accessibilityState).toEqual({ disabled: true });

    await fireEvent.press(colDec);
    await fireEvent.press(colInc);
    await fireEvent.press(rowDec);
    await fireEvent.press(rowInc);

    expect(onColumnsChange).toHaveBeenNthCalledWith(1, 3);
    expect(onColumnsChange).toHaveBeenNthCalledWith(2, 5);
    expect(onRowsChange).toHaveBeenCalledTimes(1);
    expect(onRowsChange).toHaveBeenCalledWith(7);
  });

  it.each([
    [1, 1, true, false, true, false],
    [1, 8, true, false, false, true],
    [8, 1, false, true, true, false],
    [8, 8, false, true, false, true],
  ] as const)(
    "enforces independent 1-8 limits at %i x %i",
    async (columns, rows, colDecDisabled, colIncDisabled, rowDecDisabled, rowIncDisabled) => {
      await i18n.changeLanguage("en");
      const onColumnsChange = jest.fn();
      const onRowsChange = jest.fn();

      await render(
        <ThemeProvider>
          <AdvancedGridControls
            columns={columns}
            onColumnsChange={onColumnsChange}
            onRowsChange={onRowsChange}
            rows={rows}
          />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("advanced-grid-columns-decrement").props.accessibilityState)
        .toEqual({ disabled: colDecDisabled });
      expect(screen.getByTestId("advanced-grid-columns-increment").props.accessibilityState)
        .toEqual({ disabled: colIncDisabled });
      expect(screen.getByTestId("advanced-grid-rows-decrement").props.accessibilityState)
        .toEqual({ disabled: rowDecDisabled });
      expect(screen.getByTestId("advanced-grid-rows-increment").props.accessibilityState)
        .toEqual({ disabled: rowIncDisabled });
    },
  );

  it.each([
    ["dark", "en", 320],
    ["light", "zh", 390],
    ["dark", "es", 600],
  ] as const)(
    "renders localized labels and divider in %s theme (%s at %i dp)",
    async (scheme, locale, width) => {
      Dimensions.set({ window: { ...originalWindow, width, height: 844 } });
      jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
      await i18n.changeLanguage(locale);

      await render(
        <ThemeProvider>
          <AdvancedGridControls
            columns={4}
            onColumnsChange={jest.fn()}
            onRowsChange={jest.fn()}
            rows={8}
          />
        </ThemeProvider>,
      );

      expect(screen.getByText(i18n.t("advancedCalibration.columns"))).toBeTruthy();
      expect(screen.getByText(i18n.t("advancedCalibration.rows"))).toBeTruthy();
      expect(screen.getByLabelText(i18n.t("advancedCalibration.decreaseColumns"))).toBeTruthy();
      expect(screen.getByLabelText(i18n.t("advancedCalibration.increaseRows"))).toBeTruthy();
    },
  );
});
