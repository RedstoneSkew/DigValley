// Embed the Dig Valley icon into the inner app exe (pure JS, no wine needed)
const fs=require('fs'),path=require('path');
exports.default=async function(ctx){if(ctx.electronPlatformName!=='win32')return;
  const ResEdit=await import('resedit');const R=ResEdit.default||ResEdit;
  const exe=path.join(ctx.appOutDir,`${ctx.packager.appInfo.productFilename}.exe`);
  const data=fs.readFileSync(exe);const e=R.NtExecutable.from(data,{ignoreCert:true});const res=R.NtExecutableResource.from(e);
  const ico=R.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'build','icon.ico')));
  const groups=R.Resource.IconGroupEntry.fromEntries(res.entries);const gid=groups.length?groups[0].id:1,lang=groups.length?groups[0].lang:1033;
  R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,gid,lang,ico.icons.map(i=>i.data));
  const vi=R.Resource.VersionInfo.fromEntries(res.entries)[0];const vlang={lang:1033,codepage:1200};
  for(const l of vi.getAllLanguagesForStringValues())vi.removeAllStringValues(l);
  vi.setStringValues(vlang,{CompanyName:'Redstoneskew',FileDescription:'Dig Valley',ProductName:'Dig Valley',LegalCopyright:'Copyright © 2026 Redstoneskew',OriginalFilename:'Dig Valley.exe',InternalName:'Dig Valley',FileVersion:ctx.packager.appInfo.version,ProductVersion:ctx.packager.appInfo.version});
  const [a,b,c]=ctx.packager.appInfo.version.split('.').map(Number);vi.setFileVersion(a,b,c,0,1033);vi.setProductVersion(a,b,c,0,1033);vi.outputToResourceEntries(res.entries);
  res.outputResource(e);fs.writeFileSync(exe,Buffer.from(e.generate()));console.log('  • icon embedded into',path.basename(exe))};
