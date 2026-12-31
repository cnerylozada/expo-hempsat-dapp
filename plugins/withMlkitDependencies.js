const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

// Persona and expo-camera set different values, which breaks the manifest merge
module.exports = (config) =>
  withAndroidManifest(config, (config) => {
    AndroidConfig.Manifest.ensureToolsAvailable(config.modResults);
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(
      config.modResults,
    );
    app["meta-data"] = app["meta-data"] ?? [];
    app["meta-data"].push({
      $: {
        "android:name": "com.google.mlkit.vision.DEPENDENCIES",
        "android:value": "ocr,face,barcode,barcode_ui",
        "tools:replace": "android:value",
      },
    });
    return config;
  });
