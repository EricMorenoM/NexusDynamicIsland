/*
 * NEXUS ISLAND 0.2.2 — emergency safe build.
 * The previous experimental UIApplication sendEvent: hook caused excessive
 * work on the main thread and may have contributed to SpringBoard instability.
 * This build deliberately installs no hooks and creates no UI.
 * It is intended only to replace the unstable build while gesture handling
 * is redesigned using a narrowly-scoped, low-frequency mechanism.
 */
log("NEXUS ISLAND 0.2.2 safe mode loaded", device.model, "iOS", device.system);
onPrefs(() => log("NEXUS ISLAND preferences changed; safe mode remains active"));
onSwitch(on => log("NEXUS ISLAND", on ? "enabled (safe mode)" : "disabled"));
