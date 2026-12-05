// Dig Valley desktop: opens the newest installed game at once, then keeps checking GitHub
// for updates in the background (at launch and every 2 minutes).
const {app,BrowserWindow,Menu,ipcMain}=require('electron');const path=require('path');const net=require('./server');const {pick,update,prune}=require('./updater');
const REPO='https://raw.githubusercontent.com/RedstoneSkew/DigValley/main/game/';
ipcMain.handle('dv-host',(e,p)=>net.host(p));
const {execFile}=require('child_process');
function fwCheck(){if(process.platform!=='win32')return Promise.resolve(true);return new Promise(r=>execFile('netsh',['advfirewall','firewall','show','rule','name=Dig Valley TCP 7777'],{windowsHide:true},(e,out)=>r(!e&&/7777/.test(String(out||'')))))}
ipcMain.handle('dv-fw-check',()=>fwCheck());
ipcMain.handle('dv-fw-fix',async()=>{if(process.platform!=='win32')return true;
  const cmd='netsh advfirewall firewall delete rule name="Dig Valley TCP 7777" & netsh advfirewall firewall delete rule name="Dig Valley UDP 7778" & netsh advfirewall firewall add rule name="Dig Valley TCP 7777" dir=in action=allow protocol=TCP localport=7777 profile=any & netsh advfirewall firewall add rule name="Dig Valley UDP 7778" dir=in action=allow protocol=UDP localport=7778 profile=any';
  await new Promise(r=>execFile('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-Command',"Start-Process -FilePath cmd.exe -ArgumentList '/c "+cmd+"' -Verb RunAs -WindowStyle Hidden -Wait"],{windowsHide:true},()=>r()));return fwCheck()});ipcMain.handle('dv-stop',()=>net.stop());ipcMain.on('dv-announce',(e,i)=>net.announce(i));ipcMain.handle('dv-games',()=>net.games());
let win=null,current=null,pending=null;
const bundled=path.join(__dirname,'game');
function dirs(){const u=app.getPath('userData');return{base:path.join(u,'games'),legacy:path.join(u,'game')}}
function load(c,updated){current=c;pending=null;win.loadFile(path.join(c.dir,'index.html'),{query:{v:String(c.ver),u:updated?'1':''}})}
async function check(){const {base,legacy}=dirs();const r=await update(REPO,bundled,base,legacy);if(r&&win&&!win.isDestroyed()){pending=r;win.webContents.send('dv-update',r.ver)}}
ipcMain.handle('dv-restart',()=>{const {base,legacy}=dirs();const c=pending||pick(bundled,base,legacy);const up=!!pending||(current&&c.ver>current.ver);net.stop();load(c,up);setTimeout(()=>prune(base,c.dir),5000)});
ipcMain.handle('dv-version',()=>current&&current.ver);
function go(){Menu.setApplicationMenu(null);win=new BrowserWindow({icon:require('path').join(__dirname,'icon.png'),width:1400,height:860,backgroundColor:'#1f1d1a',title:'Dig Valley',autoHideMenuBar:true,webPreferences:{contextIsolation:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.js')}});
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  const {base,legacy}=dirs();load(pick(bundled,base,legacy),false);setTimeout(()=>prune(base,current.dir),8000);setTimeout(check,2500);setInterval(check,120000)}
app.whenReady().then(go);app.on('window-all-closed',()=>{net.stop();app.quit()});
