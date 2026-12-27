import { StyleSheet } from "react-native";

export const buttonIdentifierStyles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  content: { flex: 1 },
  horizontal: {
    alignItems: "center",
    bottom: 0,
    flexDirection: "row",
    position: "absolute",
    top: 0,
  },
  label: {
    fontFamily: "Inter",
    fontWeight: "600",
  },
  iconBackground: {
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    alignItems: "flex-start",
    flex: 1,
    justifyContent: "space-between",
  },
  cornerLabel: {
    alignSelf: "flex-end",
    textAlign: "right",
  },
  vertical: { alignItems: "center", left: 0, position: "absolute" },
});
