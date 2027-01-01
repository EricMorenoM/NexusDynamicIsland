/*
 * NEXUS ISLAND — JinSB SpringBoard script
 *
 * Stage 0.1: verified JinSB source scaffold and preferences.
 * The gesture recognizer and launcher UI are intentionally not hooked yet:
 * we first need to validate the correct SpringBoard/Dynamic Island classes
 * and selectors on the target iOS build to avoid breaking native interactions.
 */

log("NEXUS ISLAND loaded", device.model, "iOS", device.system);

function nexusEnabled() {
  return !!pref("enabled");
}

onPrefs(() => {
  log(
    "NEXUS ISLAND preferences changed",
    "enabled:", nexusEnabled(),
    "darkGlass:", pref("darkGlass"),
    "showMedia:", pref("showMedia"),
    "columns:", pref("columns")
  );
});

onSwitch(on => {
  log("NEXUS ISLAND", on ? "enabled" : "disabled");
});

log("NEXUS ISLAND scaffold ready; gesture and panel modules are pending.");
