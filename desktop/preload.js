const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('dvnet',{host:p=>ipcRenderer.invoke('dv-host',p),stop:()=>ipcRenderer.invoke('dv-stop'),announce:i=>ipcRenderer.send('dv-announce',i),games:()=>ipcRenderer.invoke('dv-games'),
  onUpdate:f=>ipcRenderer.on('dv-update',(e,v)=>f(Number(v)||0)),restart:()=>ipcRenderer.invoke('dv-restart'),version:()=>ipcRenderer.invoke('dv-version'),fwCheck:()=>ipcRenderer.invoke('dv-fw-check'),fwFix:()=>ipcRenderer.invoke('dv-fw-fix')});
