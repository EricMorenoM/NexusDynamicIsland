log("NEXUS ISLAND 0.2.0 starting", device.model, "iOS", device.system);
let panel = null, panelWindow = null, tracking = false, trackingPanelTap = false;
let startX = 0, startY = 0, opened = false, lastToggle = 0;
const shortcuts = [
  { title: "Spotify", url: "spotify://" },
  { title: "Camera", url: "camera://" },
  { title: "Photos", url: "photos-redirect://" },
  { title: "Settings", url: "App-prefs:" }
];
function color(r,g,b,a) { return cls("UIColor").colorWithRed_green_blue_alpha_(r/255,g/255,b/255,a); }
function makeLabel(text,frame,size,weight) {
  const v=cls("UILabel").alloc().initWithFrame_(frame);
  v.setText_(text); v.setTextColor_(color(255,255,255,0.96));
  v.setBackgroundColor_(cls("UIColor").clearColor()); v.setTextAlignment_(1);
  v.setFont_(cls("UIFont").systemFontOfSize_weight_(size,weight||0)); v.setUserInteractionEnabled_(false);
  return v;
}
function closePanel() { if(panel){panel.removeFromSuperview();panel=null;} opened=false; }
function openShortcut(i) {
  const item=shortcuts[i]; if(!item)return;
  try { cls("UIApplication").sharedApplication().openURL_(cls("NSURL").URLWithString_(item.url)); log("NEXUS opened",item.title); }
  catch(e) { log("NEXUS could not open",item.title,String(e)); }
}
function showPanel() {
  if(!pref("enabled"))return;
  if(opened&&panel){closePanel();return;}
  const wins=views("UIWindow"); if(!wins||!wins.length){log("NEXUS: no visible window");return;}
  panelWindow=wins[wins.length-1];
  const b=panelWindow.bounds(), sw=b[2], w=Math.min(330,sw-28), h=184, x=(sw-w)/2, y=62;
  panel=cls("UIView").alloc().initWithFrame_([x,y,w,h]);
  panel.setBackgroundColor_(color(17,18,24,0.96)); panel.setUserInteractionEnabled_(false);
  panel.layer().setCornerRadius_(27); panel.layer().setBorderWidth_(1);
  panel.layer().setBorderColor_(color(255,255,255,0.16).CGColor()); panel.layer().setMasksToBounds_(true);
  panel.addSubview_(makeLabel("NEXUS ISLAND",[16,12,w-32,25],13,0.6));
  panel.addSubview_(makeLabel("QUICK ACCESS",[16,35,w-32,16],9,0));
  const cw=(w-36)/4, symbols=["♫","●","▧","⚙"];
  for(let i=0;i<shortcuts.length;i++){
    const tw=cw-7, tile=cls("UIView").alloc().initWithFrame_([18+i*cw,66,tw,76]);
    tile.setBackgroundColor_(color(255,255,255,0.09)); tile.layer().setCornerRadius_(17);
    tile.setUserInteractionEnabled_(false); panel.addSubview_(tile);
    tile.addSubview_(makeLabel(symbols[i],[0,7,tw,34],23,0.5));
    if(pref("showLabels"))tile.addSubview_(makeLabel(shortcuts[i].title,[1,43,tw-2,22],10,0));
  }
  panel.addSubview_(makeLabel("Tap outside to close",[12,151,w-24,20],10,0));
  panelWindow.addSubview_(panel); opened=true; log("NEXUS panel opened");
}
function handleTouch(t,win) {
  const phase=t.phase(), p=t.locationInView_(win), x=p[0], y=p[1];
  if(phase===0){
    tracking=false; trackingPanelTap=false; trackingOutside=false; startX=x; startY=y;
    if(opened&&panel){const b=panel.frame();trackingPanelTap=x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3];}
    if(!trackingPanelTap){trackingOutside=opened;tracking=y>=0&&y<115&&Math.abs(x-device.width/2)<105&&!opened;}
    return;
  }
  if(phase!==3&&phase!==4)return;
  if(trackingPanelTap&&opened&&panel){
    trackingPanelTap=false; const b=panel.frame();
    const inside=x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3];
    if(!inside){closePanel();return;}
    const lx=x-b[0],ly=y-b[1];
    if(ly>=60&&ly<=150){const cw=(b[2]-36)/4,i=Math.floor((lx-18)/cw);if(i>=0&&i<shortcuts.length){closePanel();openShortcut(i);}}
    return;
  }
  if(trackingOutside){trackingOutside=false;closePanel();return;}
  if(!tracking)return; tracking=false;
  if(y-startY>38&&Math.abs(x-startX)<100){const now=Date.now();if(now-lastToggle>450){lastToggle=now;showPanel();}}
}
hook("UIApplication","sendEvent:",(app,orig,event)=>{
  try{
    if(pref("enabled")){
      const touches=event.allTouches(),wins=views("UIWindow"),win=wins&&wins.length?wins[wins.length-1]:null;
      if(touches&&touches.length&&win)for(const t of touches)handleTouch(t,win);
    }
  }catch(e){log("NEXUS touch error",String(e));}
  return orig(event);
});
onPrefs(()=>{if(!pref("enabled"))closePanel();log("NEXUS preferences updated");});
onSwitch(on=>{if(!on)closePanel();log("NEXUS",on?"enabled":"disabled");});
log("NEXUS ready: swipe down from top-center");
