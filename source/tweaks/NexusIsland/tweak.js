/*
 * NEXUS ISLAND 0.2.0 — experimental JinSB SpringBoard source.
 * Uses JinSB's documented JavaScript bridge. First device-test build.
 */

log("NEXUS ISLAND 0.2.0 starting", device.model, "iOS", device.system);
let panel = null, panelWindow = null;
let tracking = false, trackingPanelTap = false;
let startX = 0, startY = 0, opened = false, lastToggle = 0;

const shortcuts = [
  { title: "Spotify", url: "spotify://" },
  { title: "Camera", url: "camera://" },
  { title: "Photos", url: "photos-redirect://" },
  { title: "Settings", url: "App-prefs:" }
];

function color(r, g, b, a) {
  return cls("UIColor").colorWithRed_green_blue_alpha_(r / 255, g / 255, b / 255, a);
}
function makeLabel(text, frame, size, weight) {
  const label = cls("UILabel").alloc().initWithFrame_(frame);
  label.setText_(text);
  label.setTextColor_(color(255, 255, 255, 0.96));
  label.setBackgroundColor_(cls("UIColor").clearColor());
  label.setTextAlignment_(1);
  label.setFont_(cls("UIFont").systemFontOfSize_weight_(size, weight || 0));
  label.setUserInteractionEnabled_(false);
  return label;
}
function closePanel() {
  if (panel) { panel.removeFromSuperview(); panel = null; }
  opened = false;
}
function openShortcut(index) {
  const item = shortcuts[index];
  if (!item) return;
  try {
    const url = cls("NSURL").URLWithString_(item.url);
    cls("UIApplication").sharedApplication().openURL_(url);
    log("NEXUS ISLAND opened shortcut", item.title, item.url);
  } catch (e) { log("NEXUS ISLAND could not open", item.title, String(e)); }
}
function showPanel() {
  if (!pref("enabled")) return;
  if (opened && panel) { closePanel(); return; }
  const wins = views("UIWindow");
  if (!wins || !wins.length) { log("NEXUS ISLAND: no visible UIWindow found"); return; }
  panelWindow = wins[wins.length - 1];
  const bounds = panelWindow.bounds(), screenW = bounds[2];
  const width = Math.min(330, screenW - 28), height = 184;
  const x = (screenW - width) / 2, y = 62;
  panel = cls("UIView").alloc().initWithFrame_([x, y, width, height]);
  panel.setBackgroundColor_(color(17, 18, 24, 0.96));
  panel.setUserInteractionEnabled_(false);
  panel.layer().setCornerRadius_(27);
  panel.layer().setBorderWidth_(1);
  panel.layer().setBorderColor_(color(255, 255, 255, 0.16).CGColor());
  panel.layer().setMasksToBounds_(true);
  panel.addSubview_(makeLabel("NEXUS ISLAND", [16, 12, width - 32, 25], 13, 0.6));
  panel.addSubview_(makeLabel("QUICK ACCESS", [16, 35, width - 32, 16], 9, 0));
  const cellW = (width - 36) / 4;
  const symbols = ["♫", "●", "▧", "⚙"];
  for (let i = 0; i < shortcuts.length; i++) {
    const tileW = cellW - 7, cx = 18 + i * cellW;
    const tile = cls("UIView").alloc().initWithFrame_([cx, 66, tileW, 76]);
    tile.setBackgroundColor_(color(255, 255, 255, 0.09));
    tile.layer().setCornerRadius_(17);
    tile.setUserInteractionEnabled_(false);
    panel.addSubview_(tile);
    tile.addSubview_(makeLabel(symbols[i], [0, 7, tileW, 34], 23, 0.5));
    if (pref("showLabels")) tile.addSubview_(makeLabel(shortcuts[i].title, [1, 43, tileW - 2, 22], 10, 0));
  }
  panel.addSubview_(makeLabel("Swipe down again to close", [12, 151, width - 24, 20], 10, 0));
  panelWindow.addSubview_(panel);
  opened = true;
  log("NEXUS ISLAND panel opened");
}
function handleTouch(touch, window) {
  const phase = touch.phase(), point = touch.locationInView_(window);
  const x = point[0], y = point[1];
  if (phase === 0) {
    tracking = false; trackingPanelTap = false;
    startX = x; startY = y;
    if (opened && panel) {
      const b = panel.frame();
      trackingPanelTap = x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    }
    if (!trackingPanelTap) tracking = y >= 0 && y < 115 && Math.abs(x - device.width / 2) < 105;
    return;
  }
  if (phase !== 3 && phase !== 4) return;
  if (trackingPanelTap && opened && panel) {
    trackingPanelTap = false;
    const b = panel.frame();
    const inside = x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    if (!inside) { closePanel(); return; }
    const localX = x - b[0], localY = y - b[1];
    if (localY >= 60 && localY <= 150) {
      const cellW = (b[2] - 36) / 4, index = Math.floor((localX - 18) / cellW);
      if (index >= 0 && index < shortcuts.length) { closePanel(); openShortcut(index); }
    }
    return;
  }
  if (!tracking) return;
  tracking = false;
  const dy = y - startY, dx = Math.abs(x - startX);
  if (dy > 38 && dx < 100) {
    const now = Date.now();
    if (now - lastToggle > 450) { lastToggle = now; showPanel(); }
  }
}

hook("UIApplication", "sendEvent:", (app, orig, event) => {
  try {
    if (pref("enabled")) {
      const touches = event.allTouches();
      if (touches && touches.length) {
        const wins = views("UIWindow"), win = wins && wins.length ? wins[wins.length - 1] : null;
        if (win) for (const touch of touches) handleTouch(touch, win);
      }
    }
  } catch (e) { log("NEXUS ISLAND touch handler error", String(e)); }
  return orig(event);
});
onPrefs(() => { if (!pref("enabled")) closePanel(); log("NEXUS ISLAND preferences updated"); });
onSwitch(on => { if (!on) closePanel(); log("NEXUS ISLAND", on ? "enabled" : "disabled"); });
log("NEXUS ISLAND ready: swipe down from the top-center area");
