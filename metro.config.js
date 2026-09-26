const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
// Add 'mov' to the asset extensions array
config.resolver.assetExts.push("mov", "MOV");
module.exports = withNativeWind(config, { input: "./global.css" });
