// Dig Valley desktop multiplayer: relay server (host) + LAN discovery
const {WebSocketServer}=require('ws');const dgram=require('dgram');const os=require('os');
let wss=null,ann=null,CODE='';const lan=new Map();
function ips(){const o=[];for(const[nm,a]of Object.entries(os.networkInterfaces()))for(const i of a||[])if(i.family==='IPv4'&&!i.internal){let sc=0;if(/^192\.168\./.test(i.address))sc+=3;else if(/^10\./.test(i.address))sc+=2;else if(/^172\.(1[6-9]|2\d|3[01])\./.test(i.address))sc+=1;else if(/^169\.254\./.test(i.address))sc-=5;
    if(/vEthernet|VirtualBox|VMware|Hyper-V|WSL|Loopback|Bluetooth|Tailscale|ZeroTier|Hamachi|vpn/i.test(nm))sc-=4;if(/wi-?fi|wlan|wireless|ethernet/i.test(nm))sc+=1;o.push({a:i.address,sc,nm})}
  return o.sort((x,y)=>y.sc-x.sc).map(x=>x.a)}
async function host(o){const port=(o&&typeof o=='object'?Number(o.port):Number(o))||7777;CODE=String(o&&o.code||'').trim().toUpperCase().slice(0,12);if(wss)return{ips:ips(),port};const s=new WebSocketServer({port,host:'0.0.0.0',maxPayload:64*1024});
  await new Promise((res,rej)=>{s.once('listening',res);s.once('error',rej)});wss=s;let n=0;const peers=new Map();
  const bc=(o,ex)=>{const t=JSON.stringify(o);for(const c of s.clients)if(c!==ex&&c.readyState===1&&c.dvok)c.send(t)};
  s.on('connection',ws=>{const id='p'+(++n)+Math.random().toString(36).slice(2,7);let ok=false;
    const welcome=()=>{ok=true;ws.dvok=true;ws.send(JSON.stringify({t:'welcome',peer:id,peers:[...peers.entries()].map(([peer,p])=>({peer,p}))}));peers.set(id,{})};
    if(!CODE)welcome();else setTimeout(()=>{if(!ok)try{ws.close()}catch(e){}},8000);
    ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
      if(m.t==='auth'){if(!ok){if(String(m.code||'').trim().toUpperCase()===CODE)welcome();else{ws.send(JSON.stringify({t:'denied'}));setTimeout(()=>{try{ws.close()}catch(e){}},200)}}return}if(!ok)return;
      if(m.t==='pres'&&m.p&&typeof m.p==='object'){peers.set(id,m.p);bc({t:'pres',peer:id,p:m.p},ws)}
      else if(m.t==='ev'&&typeof m.topic==='string'&&m.topic.length<32)bc({t:'ev',peer:id,topic:m.topic,data:m.data},ws)});
    ws.on('close',()=>{if(!ok)return;peers.delete(id);bc({t:'left',peer:id})});ws.on('error',()=>{})});
  return{ips:ips(),port}}
function stop(){CODE='';if(wss){for(const c of wss.clients)try{c.terminate()}catch(e){}wss.close();wss=null}ann=null}
const sock=dgram.createSocket({type:'udp4',reuseAddr:true});
sock.on('message',(msg,r)=>{try{const m=JSON.parse(msg);if(m&&m.dv===1)lan.set(r.address+':'+(m.port|0),{nm:String(m.nm||'Someone').slice(0,24),vl:String(m.vl||'').slice(0,28),lock:!!m.lock,np:m.np|0,port:m.port|0,ip:r.address,t:Date.now()})}catch(e){}});
sock.on('error',()=>{});try{sock.bind(7778,()=>{try{sock.setBroadcast(true)}catch(e){}})}catch(e){}
setInterval(()=>{if(ann&&wss){const b=Buffer.from(JSON.stringify({dv:1,port:wss.options.port,nm:ann.nm,np:ann.np,vl:ann.vl,lock:!!CODE}));for(const a of ['255.255.255.255'])try{sock.send(b,7778,a)}catch(e){}}},2000);
function announce(info){ann={nm:String(info&&info.nm||'Someone').slice(0,24),np:(info&&info.np)|0,vl:String(info&&info.vl||'').slice(0,28)}}
function games(){const now=Date.now(),mine=new Set(ips());return[...lan.values()].filter(g=>now-g.t<7000&&!(wss&&mine.has(g.ip)))}
module.exports={host,stop,announce,games};
