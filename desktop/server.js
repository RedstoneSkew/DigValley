// Dig Valley desktop multiplayer: relay server (host) + LAN discovery
const {WebSocketServer}=require('ws');const dgram=require('dgram');const os=require('os');
let wss=null,ann=null;const lan=new Map();
function ips(){const o=[];for(const a of Object.values(os.networkInterfaces()))for(const i of a||[])if(i.family==='IPv4'&&!i.internal)o.push(i.address);return o}
async function host(port){if(wss)return{ips:ips(),port};const s=new WebSocketServer({port,host:'0.0.0.0',maxPayload:64*1024});
  await new Promise((res,rej)=>{s.once('listening',res);s.once('error',rej)});wss=s;let n=0;const peers=new Map();
  const bc=(o,ex)=>{const t=JSON.stringify(o);for(const c of s.clients)if(c!==ex&&c.readyState===1)c.send(t)};
  s.on('connection',ws=>{const id='p'+(++n)+Math.random().toString(36).slice(2,7);
    ws.send(JSON.stringify({t:'welcome',peer:id,peers:[...peers.entries()].map(([peer,p])=>({peer,p}))}));peers.set(id,{});
    ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
      if(m.t==='pres'&&m.p&&typeof m.p==='object'){peers.set(id,m.p);bc({t:'pres',peer:id,p:m.p},ws)}
      else if(m.t==='ev'&&typeof m.topic==='string'&&m.topic.length<32)bc({t:'ev',peer:id,topic:m.topic,data:m.data},ws)});
    ws.on('close',()=>{peers.delete(id);bc({t:'left',peer:id})});ws.on('error',()=>{})});
  return{ips:ips(),port}}
function stop(){if(wss){for(const c of wss.clients)try{c.terminate()}catch(e){}wss.close();wss=null}ann=null}
const sock=dgram.createSocket({type:'udp4',reuseAddr:true});
sock.on('message',(msg,r)=>{try{const m=JSON.parse(msg);if(m&&m.dv===1)lan.set(r.address+':'+(m.port|0),{nm:String(m.nm||'Someone').slice(0,24),np:m.np|0,port:m.port|0,ip:r.address,t:Date.now()})}catch(e){}});
sock.on('error',()=>{});try{sock.bind(7778,()=>{try{sock.setBroadcast(true)}catch(e){}})}catch(e){}
setInterval(()=>{if(ann&&wss){const b=Buffer.from(JSON.stringify({dv:1,port:wss.options.port,nm:ann.nm,np:ann.np}));for(const a of ['255.255.255.255'])try{sock.send(b,7778,a)}catch(e){}}},2000);
function announce(info){ann={nm:String(info&&info.nm||'Someone').slice(0,24),np:(info&&info.np)|0}}
function games(){const now=Date.now(),mine=new Set(ips());return[...lan.values()].filter(g=>now-g.t<7000&&!(wss&&mine.has(g.ip)))}
module.exports={host,stop,announce,games};
