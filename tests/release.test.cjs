const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { webcrypto } = require('node:crypto');
const captures = { notices: [], requests: [], handler: null };
global.window = { crypto: webcrypto, setTimeout, clearTimeout, document: {}, activeDocument: {} };
global.fetch = async () => { throw new Error('Real network disabled by publication tests'); };
Object.assign(window, { fetch: global.fetch, Headers, Request, Response, URL, URLSearchParams, TextEncoder, TextDecoder, atob, btoa });
const moment = value => ({ format: () => new Date(value ?? Date.now()).toISOString(), locale() { return this; } });
moment.locale = () => 'en';
class TAbstractFile {}
class TFile extends TAbstractFile { constructor(p, size) { super(); this.path=p; this.stat={size,mtime:1700000000123,ctime:1700000000123}; } }
class TFolder extends TAbstractFile {}
class Plugin {
  constructor(app,manifest) { this.app=app;this.manifest=manifest;this.handlers={}; }
  registerObsidianProtocolHandler(n,f) { this.handlers[n]=f; }
  registerEvent() {} addRibbonIcon(){return {};} addCommand() {} addSettingTab() {}
  async saveData(v) { this.savedData=v; }
}
class Modal { constructor(app){this.app=app;this.contentEl={createEl(){return this;},empty(){}};} open(){} close(){} }
const obsidian = {
  Plugin, Modal, TAbstractFile,TFile,TFolder,PluginSettingTab:class{},FileSystemAdapter:class{},Setting:class{},SettingGroup:class{},Vault:class{},
  Platform:{isAndroidApp:false,isMobileApp:false,isMobile:false,isIosApp:false},requireApiVersion:()=>true,moment,setIcon:()=>{},
  Notice:class{constructor(message){captures.notices.push(message);}},
  normalizePath:p=>p.replace(/\\/g,'/').replace(/\/{2,}/g,'/').replace(/\/$/,''),
  requestUrl:async o=>{captures.requests.push(o);if(!captures.handler)throw new Error('Unexpected cloud request');return captures.handler(o);},
};
const originalLoad=Module._load;
Module._load=function(request,parent,isMain){return request==='obsidian'?obsidian:originalLoad.call(this,request,parent,isMain);};
const artifactRoot=process.env.SYNC_TEST_ARTIFACT_ROOT || path.resolve(__dirname,'..');
const runtime=require(path.join(artifactRoot,'main.js')).default;
const readable=require(path.join(artifactRoot,'code/main.readable.js')).default;
afterEach(()=>{captures.handler=null;captures.requests=[];});
const ab=value=>(typeof value==='string'?new TextEncoder().encode(value):new Uint8Array(value)).slice().buffer;
const reply=(json={},status=200,headers={})=>({json,text:JSON.stringify(json),status,headers,arrayBuffer:new ArrayBuffer(0)});
const missing=()=>reply({error:{'.tag':'path',path:{'.tag':'not_found'}}},409);
function table(){const m=new Map();return{getItem:async k=>m.get(k)??null,setItem:async(k,v)=>{m.set(k,v);return v;},removeItem:async k=>m.delete(k),keys:async()=>[...m.keys()],iterate:async cb=>{for(const[k,v]of m)cb(v,k);},clear:async()=>m.clear()};}
class Dropbox {
  constructor(){this.entries=new Map();this.calls=[];this.sessions=new Map();this.refreshes=0;}
  folder(p){this.entries.set(p.toLowerCase(),{'.tag':'folder',name:p.split('/').pop(),path_lower:p.toLowerCase(),path_display:p,id:'id:'+p});}
  file(p,content,time='2023-11-14T22:13:20Z'){
    const parts=p.split('/').slice(1,-1);for(let i=1;i<=parts.length;i++){const f='/'+parts.slice(0,i).join('/');if(!this.entries.has(f.toLowerCase()))this.folder(f);}
    const data=ab(content);const e={'.tag':'file',name:p.split('/').pop(),path_lower:p.toLowerCase(),path_display:p,size:data.byteLength,client_modified:time,server_modified:time,rev:'rev'+this.calls.length,id:'id:'+p,data};this.entries.set(p.toLowerCase(),e);return e;
  }
  metadata(e,tag=true){const{data,...v}=e;if(!tag)delete v['.tag'];return v;}
  handle=async o=>{
    const u=new URL(o.url);assert.equal(u.protocol,'https:');assert.ok(['api.dropboxapi.com','content.dropboxapi.com'].includes(u.hostname));this.calls.push(o);
    if(u.pathname==='/oauth2/token'){const f=new URLSearchParams(o.body);assert.equal(f.has('client_secret'),false);this.refreshes++;return reply({access_token:'NEW-ACCESS',refresh_token:'NEW-REFRESH',expires_in:14400});}
    const content=u.hostname==='content.dropboxapi.com';if(content)assert.ok(!/[^\x20-\x7e]/.test(o.headers['Dropbox-API-Arg']));
    assert.match(o.headers.Authorization,/^Bearer /);const a=JSON.parse(content?o.headers['Dropbox-API-Arg']:o.body);const e=a?.path?this.entries.get(a.path.toLowerCase()):undefined;const r=u.pathname.replace(/^\/2\//,'');
    if(r==='users/get_current_account')return reply({name:{display_name:'Test Dropbox'}});
    if(r==='auth/token/revoke')return reply();
    if(r==='files/list_folder'){
      if(!e)return missing();const prefix=a.path.toLowerCase()+'/';const all=[...this.entries.values()].filter(x=>x.path_display.toLowerCase().startsWith(prefix)&&(a.recursive||!x.path_display.slice(prefix.length).includes('/')));const limit=a.limit??2000;
      return reply({entries:all.slice(0,limit).map(x=>this.metadata(x)),has_more:all.length>limit,cursor:'test-cursor'});
    }
    if(r==='files/get_metadata')return e?reply(this.metadata(e)):missing();
    if(r==='files/create_folder_v2'){if(e)return reply({error:{'.tag':'path',path:{'.tag':'conflict'}}},409);this.folder(a.path);return reply({metadata:this.entries.get(a.path.toLowerCase())});}
    if(r==='files/upload')return reply(this.metadata(this.file(a.path,o.body,a.client_modified),false));
    if(r==='files/download')return e?{...reply(),arrayBuffer:e.data.slice(0)}:missing();
    if(r==='files/delete_v2'){if(!e)return missing();for(const key of this.entries.keys())if(key===a.path.toLowerCase()||key.startsWith(a.path.toLowerCase()+'/'))this.entries.delete(key);return reply({metadata:this.metadata(e)});}
    if(r==='files/upload_session/start'){this.sessions.set('test-session',Buffer.from(o.body));return reply({session_id:'test-session'});}
    if(r==='files/upload_session/append_v2'||r==='files/upload_session/finish'){
      const old=this.sessions.get(a.cursor.session_id);assert.equal(a.cursor.offset,old.length);const data=Buffer.concat([old,Buffer.from(o.body)]);this.sessions.set(a.cursor.session_id,data);
      return r.endsWith('append_v2')?reply(null):reply(this.metadata(this.file(a.commit.path,data,a.commit.client_modified),false));
    }
    assert.fail('Unexpected Dropbox route '+r);
  };
}
async function prepare(C,initial={}){
  const data=new Map(Object.entries(initial).map(([k,v])=>[k,ab(v)]));const secrets=new Map();const folders=new Set(['','/','.obsidian']);
  const app={secretStorage:{getSecret:k=>secrets.get(k),setSecret:(k,v)=>secrets.set(k,v)},vault:{configDir:'.obsidian',getName:()=> 'AuditVault',on:()=>({}),getAllLoadedFiles:()=>[...data].map(([k,v])=>new TFile(k,v.byteLength)),adapter:{
    stat:async k=>data.has(k)?{type:'file',size:data.get(k).byteLength,mtime:1700000000123,ctime:1700000000123}:folders.has(k)?{type:'folder',mtime:0,ctime:0,size:0}:null,
    list:async()=>({files:[],folders:[]}),exists:async k=>data.has(k)||folders.has(k.replace(/\/$/,'')),mkdir:async k=>folders.add(k.replace(/\/$/,'')),
    readBinary:async k=>{assert.ok(data.has(k));return data.get(k).slice(0);},writeBinary:async(k,v)=>data.set(k,v.slice(0)),trashSystem:async()=>{throw new Error('Unexpected deletion');},trashLocal:async()=>{throw new Error('Unexpected deletion');},
  }}};
  const p=new C(app,JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.json'))));
  p.loadSettings=async()=>{p.settings={s3:{},webdav:{},onedrive:{clientID:'ad95e28f-d89a-43db-8ce6-0e64ef1283aa',authority:'https://login.microsoftonline.com/consumers/',accessToken:'',refreshToken:'',accessTokenExpiresAtTime:0,accessTokenExpiresInSeconds:0,deltaLink:'',username:''},password:'',serviceType:'dropbox',lang:'en',agreeToUploadExtraMetadata:true,enableStatusBarInfo:false,syncConfigDir:false,syncTrash:false,syncBookmarks:false,syncUnderscoreItems:false,autoRunEveryMilliseconds:-1,syncOnSaveAfterMilliseconds:-1,skipSizeLargerThan:-1,syncDirection:'bidirectional',protectModifyPercentage:100,deleteToWhere:'system_trash',concurrency:1,lastSynced:1000};};
  p.checkIfPresetRulesFollowed=async()=>{};p.tryToAddIgnoreFile=async()=>{};p.getVaultBasePath=()=>'/TEST/NO-REAL-VAULT';
  p.prepareDBAndVaultRandomID=async()=>{p.db=Object.fromEntries(['fileHistoryTbl','syncMappingTbl','prevSyncRecordsTbl'].map(k=>[k,table()]));p.vaultRandomID='AUDIT';};p.enableFeaturesAfterAgreement=()=>{};
  await p.onload();p.syncStatus='idle';p.updateStatusBar=()=>{};p.setSyncIcon=()=>{};p.dropboxTokenStorage.setTokens('DROPBOX-ACCESS','DROPBOX-REFRESH',14400);
  return {p,app,data,secrets};
}
for(const[label,C]of[['built runtime',runtime],['maintained source',readable]]){
  test(label+': external settings URI cannot replace destination or credentials',async()=>{const{p}=await prepare(C);const before=structuredClone(p.settings);await p.handlers['third-party-sync-hardened']({func:'settings',vault:'AuditVault',data:JSON.stringify({serviceType:'webdav',password:'',webdav:{address:'https://untrusted.invalid'},dropbox:{refreshToken:'INJECTED'}})});assert.deepEqual(p.settings,before);});
  test(label+': reviewed imports preserve OAuth state and stop automatic sync',async()=>{const{p}=await prepare(C);p.settings.autoRunEveryMilliseconds=300000;await p.db.prevSyncRecordsTbl.setItem('AUDIT\tnote.md',{key:'note.md'});const cfg=structuredClone(p.settings.dropbox);await p.applyImportedSettings({serviceType:'dropbox',dropbox:{clientID:'INJECTED',remoteBaseDir:'wrong'},onedrive:{authority:'https://untrusted.invalid'},autoRunEveryMilliseconds:1});assert.deepEqual(p.settings.dropbox,cfg);assert.equal(p.dropboxTokenStorage.getRefreshToken(),'DROPBOX-REFRESH');assert.equal(p.settings.autoRunEveryMilliseconds,-1);assert.deepEqual(await p.db.prevSyncRecordsTbl.keys(),[]);});
  test(label+': Unicode file round-trip and guarded folder deletion',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p,app,data}=await prepare(C,{'수업/사회.md':'# 수업 노트'});const c=p.getRemoteClient();const meta=await c.uploadToRemote('수업/사회.md',app.vault);assert.equal(meta.key,'수업/사회.md');const expected=data.get('수업/사회.md');data.delete('수업/사회.md');await c.downloadFromRemote('수업/사회.md',app.vault,meta.lastModified);assert.deepEqual(data.get('수업/사회.md'),expected);await assert.rejects(c.deleteFromRemote('수업/'),/non-empty/);await c.deleteFromRemote('수업/사회.md');await c.deleteFromRemote('수업/');assert.deepEqual((await c.listFromRemote()).Contents,[]);});
  test(label+': first sync completes and unchanged files are not uploaded again',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p}=await prepare(C,{'note.md':'Test note'});await p.syncRun('manual');assert.ok(p.settings.lastSynced>1000);assert.ok((await p.db.prevSyncRecordsTbl.keys()).length);assert.equal(s.calls.filter(x=>x.url.endsWith('/files/upload')).length,1);await p.syncRun('manual');assert.equal(s.calls.filter(x=>x.url.endsWith('/files/upload')).length,1);});
  test(label+': encrypted names and AES-GCM contents round-trip',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p,app,data}=await prepare(C,{'노트.md':'암호화 검증'});p.settings.password='TEST-ONLY-LONG-ENCRYPTION-PASSWORD';await p.syncRun('manual');assert.ok(p.settings.lastSynced>1000);const c=p.getRemoteClient();const listing=await c.listFromRemote();assert.equal(listing.Contents.length,1);const item=listing.Contents[0];assert.notEqual(item.key,'노트.md');assert.equal(item.size,data.get('노트.md').byteLength+44);const expected=data.get('노트.md');data.delete('노트.md');await c.downloadFromRemote('노트.md',app.vault,item.lastModified,p.settings.password,item.key);assert.deepEqual(data.get('노트.md'),expected);});
  test(label+': dry run does not create a missing remote folder or save a baseline',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p}=await prepare(C,{'note.md':'Test'});const before=p.settings.lastSynced;const notices=captures.notices.length;await p.syncRun('dry');assert.equal(s.entries.size,0);assert.equal(p.settings.lastSynced,before);assert.deepEqual(await p.db.prevSyncRecordsTbl.keys(),[]);assert.ok(captures.notices.slice(notices).some(x=>String(x).includes('No files were changed')));});
  test(label+': large file sessions use exact offsets and preserve bytes',async()=>{const bytes=new Uint8Array(16*1024*1024+101);bytes.fill(73);const s=new Dropbox();captures.handler=s.handle;const{p,app}=await prepare(C,{'large.bin':bytes});assert.equal((await p.getRemoteClient().uploadToRemote('large.bin',app.vault)).size,bytes.byteLength);assert.deepEqual(new Uint8Array(s.entries.get('/auditvault-hardened/large.bin').data),bytes);assert.equal(s.calls.filter(x=>x.url.includes('/upload_session/')).length,3);});
  test(label+': empty files, folders and missing deletions work',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p,app}=await prepare(C,{'empty.md':''});const c=p.getRemoteClient();assert.equal((await c.uploadToRemote('empty.md',app.vault)).size,0);await c.uploadToRemote('empty/',app.vault);assert.ok((await c.listFromRemote()).Contents.some(x=>x.key==='empty/'));await c.deleteFromRemote('missing.md');});
  test(label+': expired Dropbox tokens refresh once and never enter settings',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p}=await prepare(C);p.tokenStorage.setTokens('ONEDRIVE-ACCESS','ONEDRIVE-REFRESH',3600);p.dropboxTokenStorage.setTokens('EXPIRED','DROPBOX-REFRESH',-1);await Promise.all([p.getRemoteClient().getUser(),p.getRemoteClient().getUser(),p.getRemoteClient().getUser()]);assert.equal(s.refreshes,1);assert.equal(p.tokenStorage.getAccessToken(),'ONEDRIVE-ACCESS');await p.saveSettings();const decoded=JSON.parse(Buffer.from([...p.savedData.d].reverse().join(''),'base64url').toString());assert.equal(JSON.stringify(decoded).includes('NEW-REFRESH'),false);});
  test(label+': out-of-domain routes, traversal and plugin credentials are blocked',async()=>{const{p,app}=await prepare(C);const c=p.getRemoteClient();captures.requests=[];await assert.rejects(c.dropboxClient.rpc('https://untrusted.invalid/token',{}));await assert.rejects(c.uploadToRemote('../outside.md',app.vault));await assert.rejects(c.uploadToRemote('.obsidian/plugins/remotely-save/data.json',app.vault));await assert.rejects(c.downloadFromRemote('.obsidian/plugins/third-party-sync-hardened/main.js',app.vault,1));assert.equal(captures.requests.length,0);});
  test(label+': connectivity checks do not create cloud folders',async()=>{const s=new Dropbox();captures.handler=s.handle;const{p}=await prepare(C);assert.equal(await p.getRemoteClient().checkConnectivity(),true);assert.equal(s.entries.size,0);assert.ok(s.calls.every(x=>/\/(get_current_account|list_folder)$/.test(x.url)));});
  test(label+': invalid metadata and long rate limits abort without leaking responses',async()=>{const{p}=await prepare(C);captures.handler=async()=>reply({entries:[{'.tag':'folder',path_display:'/Outside/path'}],has_more:false});await assert.rejects(p.getRemoteClient().listFromRemote(),/outside/);captures.handler=async()=>reply({error:'SECRET-RESPONSE'},429,{'Retry-After':'120'});await assert.rejects(p.getRemoteClient().listFromRemote(),e=>e.message.includes('retry_later')&&!e.message.includes('SECRET-RESPONSE'));});

  test(label+': listing the sync folder itself does not enter vault planning',async()=>{
    const {p}=await prepare(C);const root=p.getRemoteClient().dropboxClient.root;
    captures.handler=async()=>reply({entries:[{'.tag':'folder',name:'AuditVault-Hardened',path_lower:root.toLowerCase(),path_display:root},{'.tag':'file',name:'Note.md',path_lower:root.toLowerCase()+'/note.md',path_display:root+'/Note.md',size:1,client_modified:'2026-11-30T00:00:00Z',rev:'rev1'}],has_more:false});
    assert.deepEqual((await p.getRemoteClient().listFromRemote()).Contents.map(x=>x.key),['Note.md']);
  });
  test(label+': authoritative Dropbox path wins over an inconsistent display prefix',async()=>{
    const {p}=await prepare(C);const c=p.getRemoteClient().dropboxClient;
    const item=c.item({'.tag':'file',name:'Note.md',path_lower:c.root.toLowerCase()+'/note.md',path_display:'/DisplayHint/Note.md',size:1,client_modified:'2026-11-30T00:00:00Z',rev:'rev1'});
    assert.equal(item.key,'Note.md');
  });
  test(label+': a missing display path preserves case-sensitive encrypted filenames',async()=>{
    const {p}=await prepare(C);const c=p.getRemoteClient().dropboxClient;
    assert.equal(c.item({'.tag':'file',name:'AbC_dEf-123',path_lower:c.root.toLowerCase()+'/abc_def-123',path_display:null,size:44,client_modified:'2026-11-30T00:00:00Z'}).key,'AbC_dEf-123');
  });
  test(label+': Korean default folder normalization does not look like a foreign folder',async()=>{
    const {p,app}=await prepare(C);app.vault.getName=()=> '고양이';const c=p.getRemoteClient().dropboxClient;
    const metadata={'.tag':'file',name:'한글.md',path_lower:(c.root+'/한글.md').normalize('NFD').toLowerCase(),path_display:(c.root+'/한글.md').normalize('NFD'),size:1,client_modified:'2026-11-30T00:00:00Z'};
    assert.equal(c.item(metadata).key,'한글.md');
  });
  test(label+': display metadata cannot disguise an actual out-of-folder path',async()=>{
    const {p}=await prepare(C);const c=p.getRemoteClient().dropboxClient;
    assert.throws(()=>c.item({'.tag':'file',name:'Note.md',path_lower:'/ExistingVault/note.md',path_display:c.root+'/Note.md',size:1,client_modified:'2026-11-30T00:00:00Z'}),/outside/);
    assert.throws(()=>c.item({'.tag':'file',name:'secret.md',path_lower:c.root.toLowerCase()+'/../secret.md',path_display:c.root+'/secret.md',size:1,client_modified:'2026-11-30T00:00:00Z'}),/Unsafe/);
    assert.throws(()=>c.item({'.tag':'file',name:'AuditVault-Hardened',path_lower:c.root.toLowerCase(),path_display:c.root,size:1,client_modified:'2026-11-30T00:00:00Z'}),/folder.*file|outside/);
  });
  test(label+': filename metadata must agree with its actual scoped path',async()=>{
    const {p}=await prepare(C);const c=p.getRemoteClient().dropboxClient;
    assert.throws(()=>c.item({'.tag':'file',name:'OTHER.md',path_lower:c.root.toLowerCase()+'/note.md',path_display:c.root+'/Note.md',size:1,client_modified:'2026-11-30T00:00:00Z'}),/inconsistent/);
  });
  test(label+': nested Korean folder metadata reconstructs a single normalized parent',async()=>{
    const {p}=await prepare(C);const root=p.getRemoteClient().dropboxClient.root;
    captures.handler=async()=>reply({entries:[{'.tag':'folder',name:'고양이',path_lower:root.toLowerCase()+'/고양이',path_display:root+'/'+'고양이'.normalize('NFD')},{'.tag':'file',name:'Note.md',path_lower:root.toLowerCase()+'/'+'고양이'.normalize('NFD')+'/note.md',path_display:root+'/고양이/Note.md',size:1,client_modified:'2026-11-30T00:00:00Z'}],has_more:false});
    assert.deepEqual((await p.getRemoteClient().listFromRemote()).Contents.map(x=>x.key),['고양이/','고양이/Note.md']);
  });
  test(label+': real Obsidian root/folder entries and repeated sync stay inside the new destination',async()=>{
    const server=new Dropbox();server.file('/ExistingVault/keep.enc','KEEP-EXISTING-BACKUP');const old=structuredClone(server.entries.get('/existingvault/keep.enc'));
    const {p,app,data}=await prepare(C,{'Notes/Note.md':'New note'});
    app.vault.getAllLoadedFiles=()=>[Object.assign(new TFolder(),{path:''}),Object.assign(new TFolder(),{path:'Notes'}),...Array.from(data,([k,v])=>new TFile(k,v.byteLength))];
    const root=p.getRemoteClient().dropboxClient.root;
    captures.handler=async options=>{const result=await server.handle(options);if(options.url.endsWith('/files/list_folder')&&result.status===200){result.json.entries.unshift(server.metadata(server.entries.get(root.toLowerCase())));result.text=JSON.stringify(result.json);}return result;};
    await p.syncRun('manual');assert.ok(p.settings.lastSynced>1000);
    const writes=server.calls.filter(x=>x.url.endsWith('/files/upload')).length;
    await p.syncRun('manual');assert.equal(server.calls.filter(x=>x.url.endsWith('/files/upload')).length,writes);
    assert.deepEqual(server.entries.get('/existingvault/keep.enc'),old);
    assert.deepEqual((await p.getRemoteClient().listFromRemote()).Contents.map(x=>x.key),['Notes/','Notes/Note.md']);
  });
}
