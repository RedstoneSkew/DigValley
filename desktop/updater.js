// Self-update: each downloaded version lives in its own folder (games/v<N>) so a running
// game is never overwritten. pick() chooses the newest valid copy; update() fetches newer ones.
const path=require('path');const fs=require('fs');const crypto=require('crypto');
function verOf(dir){try{const v=JSON.parse(fs.readFileSync(path.join(dir,'version.json'),'utf8'));return v&&Number.isFinite(v.version)&&fs.existsSync(path.join(dir,'index.html'))?v:null}catch(e){return null}}
function pick(bundled,base,legacy){const c=[];const b=verOf(bundled);if(b)c.push({dir:bundled,ver:b.version});
  if(legacy){const l=verOf(legacy);if(l)c.push({dir:legacy,ver:l.version})}
  try{for(const d of fs.readdirSync(base))if(/^v\d+$/.test(d)){const v=verOf(path.join(base,d));if(v)c.push({dir:path.join(base,d),ver:v.version})}}catch(e){}
  return c.sort((a,b)=>b.ver-a.ver)[0]}
async function get(url,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url+'?t='+Date.now(),{signal:c.signal,cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer())}finally{clearTimeout(t)}}
let busy=false;
async function update(REPO,bundled,base,legacy){if(busy)return null;busy=true;try{const cur=pick(bundled,base,legacy);
    const remote=JSON.parse((await get(REPO+'version.json',8000)).toString('utf8'));
    if(!remote||!Number.isInteger(remote.version)||!(remote.version>cur.ver)||typeof remote.files!=='object')return null;
    fs.mkdirSync(base,{recursive:true});const dest=path.join(base,'v'+remote.version),tmp=dest+'-tmp';fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});
    for(const f of Object.keys(remote.files)){if(!/^[\w.\-]+$/.test(f))throw new Error('bad file name');const buf=await get(REPO+f,90000);
      if(crypto.createHash('sha256').update(buf).digest('hex')!==remote.files[f])throw new Error('checksum mismatch for '+f);fs.writeFileSync(path.join(tmp,f),buf)}
    fs.writeFileSync(path.join(tmp,'version.json'),JSON.stringify(remote));fs.rmSync(dest,{recursive:true,force:true});fs.renameSync(tmp,dest);
    return{dir:dest,ver:remote.version}}catch(e){return null}finally{busy=false}}
function prune(base,keep){try{for(const d of fs.readdirSync(base)){const p=path.join(base,d);if(p!==keep&&/^v\d+(-tmp)?$/.test(d))fs.rmSync(p,{recursive:true,force:true})}}catch(e){}}
module.exports={pick,update,prune};
