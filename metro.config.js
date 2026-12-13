// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

module.exports = withUniwindConfig(config, {
  // relative path to your global.css file (from previous step)
  cssEntryFile: "./global.css",
  // (optional) path where we gonna auto-generate typings
  // defaults to project's root
  dtsFile: "./uniwind-types.d.ts",
});

if (process.env.APP_VARIANT === "dev" && process.env.QPBC_CAPTURE === "1" &&
    process.env.NODE_ENV === "development") {
  module.exports.transformer.babelTransformerPath = require.resolve("./screenshots/transformer.cjs");
}
