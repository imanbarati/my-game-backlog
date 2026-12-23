const STORAGE_KEY="my-game-backlog-v1";const PROFILE="imanauditore";
const TOP_TITLES=["Red Dead Redemption 2","Cyberpunk 2077","The Witcher 3: Wild Hunt","Grand Theft Auto V","Elden Ring","Baldur's Gate 3","God of War","Marvel's Spider-Man Remastered","Horizon Zero Dawn","Ghost of Tsushima","The Last of Us Part I","Uncharted: Legacy of Thieves Collection","Resident Evil 4","Resident Evil 2","Alan Wake 2","Control Ultimate Edition","Metro Exodus","DOOM Eternal","Sekiro: Shadows Die Twice","Dark Souls III","Lies of P","Black Myth: Wukong","Hades","Hollow Knight","Celeste","Ori and the Will of the Wisps","Stardew Valley","Portal 2","Half-Life: Alyx","Disco Elysium","Outer Wilds","It Takes Two","Titanfall 2","Mass Effect Legendary Edition","Divinity: Original Sin 2","Persona 5 Royal","Yakuza: Like a Dragon","Forza Horizon 5","Euro Truck Simulator 2","Subnautica","The Witcher 3: Wild Hunt","Red Dead Redemption","Batman: Arkham Knight","Middle-earth: Shadow of War","Hitman World of Assassination","Death Stranding Director's Cut","Returnal","Sifu","Stray","A Plague Tale: Requiem","Resident Evil Village","DOOM","BioShock Infinite","The Talos Principle 2","Inscryption","Slay the Spire","Factorio","RimWorld","Terraria","Valheim","Deep Rock Galactic","Helldivers 2","Warframe","Counter-Strike 2","Hades II","Clair Obscur: Expedition 33","Split Fiction"];
const TOP=new Set(TOP_TITLES.map(norm));
let overrides=load(),steamGames=new Map(),games=window.GAMES||[],selected=new Set(),coverMap={};
const $=s=>document.querySelector(s);
function load(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}catch{return{}}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(overrides));localStorage.setItem("my-game-backlog-updated",String(Date.now()));queueRemoteSave()}
function norm(s){return String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"")}
function state(g){return overrides[g.id]?.status||(steamGames.has(norm(g.title))?"played":"unplayed")}
function tier(g){return overrides[g.id]?.tier||(TOP.has(norm(g.title))?"S":"Unranked")}
function isTop(g){return ["S","A"].includes(tier(g))}
function coverUrl(g){const local=coverMap[g.id]?.file;if(local)return local;const appid=steamGames.get(norm(g.title))?.appid;return appid?"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/"+appid+"/library_600x900.jpg":""}
function render(){
 const q=$("#search").value.toLowerCase(),tf=$("#tier-filter").value,pf=$("#filter").value,sort=$("#sort").value;
 let list=games.filter(g=>g.title.toLowerCase().includes(q)&&(tf==="all"||(tf==="top"?isTop(g):tier(g)===tf))&&(pf==="all"||state(g)===pf));
 const rank={S:0,A:1,B:2,C:3,Unranked:4};
 if(sort==="tier")list.sort((a,b)=>rank[tier(a)]-rank[tier(b)]||a.title.localeCompare(b.title));
 if(sort==="name")list.sort((a,b)=>a.title.localeCompare(b.title));
 if(sort==="playtime")list.sort((a,b)=>(steamGames.get(norm(b.title))?.playtime_forever||0)-(steamGames.get(norm(a.title))?.playtime_forever||0));
 if(sort==="recent")list.sort((a,b)=>(steamGames.get(norm(b.title))?.rtime_last_played||0)-(steamGames.get(norm(a.title))?.rtime_last_played||0));
 $("#grid").innerHTML=list.map(g=>{let st=state(g),tr=tier(g),sg=steamGames.get(norm(g.title)),mins=sg?.playtime_forever||0,cover=coverUrl(g);
 return '<article class="game '+(selected.has(g.id)?"is-selected":"")+'"><label class="game-check"><input type="checkbox" data-select="'+g.id+'" '+(selected.has(g.id)?"checked":"")+' aria-label="Select '+esc(g.title)+'"></label><div class="cover">'+(cover?'<img loading="lazy" src="'+cover+'" alt="" onerror="this.remove()">':'<div class="placeholder">✳</div>')+'<span class="status">'+st+'</span><span class="tier-badge tier-'+tr.toLowerCase()+'">'+tr+'</span></div><div class="game-body"><h3 title="'+esc(g.title)+'">'+esc(g.title)+'</h3><div class="meta">'+(sg?Math.round(mins/60)+'h on Steam':'Catalogue entry')+'</div><label class="field-label">TIER<select data-tier="'+g.id+'" aria-label="Tier for '+esc(g.title)+'"><option value="S" '+(tr==="S"?"selected":"")+'>S · Masterpiece</option><option value="A" '+(tr==="A"?"selected":"")+'>A · Excellent</option><option value="B" '+(tr==="B"?"selected":"")+'>B · Good</option><option value="C" '+(tr==="C"?"selected":"")+'>C · Low priority</option><option value="Unranked" '+(tr==="Unranked"?"selected":"")+'>Unranked</option></select></label><label class="field-label">PROGRESS<select data-status="'+g.id+'" aria-label="Progress for '+esc(g.title)+'"><option value="unplayed" '+(st==="unplayed"?"selected":"")+'>Unplayed</option><option value="played" '+(st==="played"?"selected":"")+'>Played</option><option value="completed" '+(st==="completed"?"selected":"")+'>Completed</option><option value="dropped" '+(st==="dropped"?"selected":"")+'>Dropped</option></select></label></div></article>'}).join("");
 $("#empty").hidden=!!list.length;$("#count").textContent=list.length+" shown";
 const top=games.filter(isTop),played=games.filter(g=>["played","completed","dropped"].includes(state(g))).length,completed=games.filter(g=>state(g)==="completed").length;
 $("#top-total").textContent=top.length;$("#played").textContent=played;$("#completed").textContent=completed;$("#top-unplayed").textContent=top.filter(g=>state(g)==="unplayed").length;
 document.querySelectorAll("[data-select]").forEach(el=>el.onchange=()=>{el.checked?selected.add(el.dataset.select):selected.delete(el.dataset.select);render()});
 document.querySelectorAll("[data-tier]").forEach(el=>el.onchange=()=>{overrides[el.dataset.tier]={...(overrides[el.dataset.tier]||{}),tier:el.value};save();render()});
 document.querySelectorAll("[data-status]").forEach(el=>el.onchange=()=>{overrides[el.dataset.status]={...(overrides[el.dataset.status]||{}),status:el.value};save();render()});
 const visible=list.filter(g=>selected.has(g.id)).length;$("#select-visible").checked=list.length>0&&visible===list.length;$("#select-visible").indeterminate=visible>0&&visible<list.length;
 $("#selected-count").textContent=selected.size+" selected";$("#apply-bulk").disabled=selected.size===0||(!$("#bulk-tier").value&&!$("#bulk-status").value);$("#clear-selection").disabled=selected.size===0;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function sync(){let status=$("#sync-status");status.textContent="Connecting to Steam…";$("#sync").disabled=true;try{let urls=["https://steamcommunity.com/id/"+PROFILE+"/games/?tab=all&xml=1","https://api.allorigins.win/raw?url="+encodeURIComponent("https://steamcommunity.com/id/"+PROFILE+"/games/?tab=all&xml=1")],xml=null,last;for(const url of urls){try{let res=await fetch(url);if(!res.ok)throw Error("HTTP "+res.status);xml=await res.text();if(xml.includes("<gamesList"))break}catch(e){last=e}}if(!xml||!xml.includes("<gamesList"))throw Error("Steam data unavailable. Set Game details to Public; browser access may also be blocked by Steam.");let doc=new DOMParser().parseFromString(xml,"text/xml");if(doc.querySelector("error"))throw Error(doc.querySelector("error").textContent);steamGames.clear();doc.querySelectorAll("game").forEach(el=>{let name=el.querySelector("name")?.textContent||"",appid=el.querySelector("appID")?.textContent||"",playtime_forever=Number(el.querySelector("hoursOnRecord")?.textContent||0)*60,rtime_last_played=Number(el.querySelector("lastPlayed")?.textContent||0);if(name)steamGames.set(norm(name),{name,appid,playtime_forever,rtime_last_played})});let matched=games.filter(g=>steamGames.has(norm(g.title))).length;status.textContent="Steam sync complete: "+steamGames.size+" owned games; "+matched+" catalogue matches. Your tier ratings and progress are preserved.";render()}catch(e){status.textContent=e.message+" — you can still edit your backlog manually."}finally{$("#sync").disabled=false}}
$("#sync").onclick=sync;$("#search").oninput=render;$("#tier-filter").onchange=render;$("#filter").onchange=render;$("#sort").onchange=render;
$("#select-visible").onchange=()=>{let q=$("#search").value.toLowerCase(),tf=$("#tier-filter").value,pf=$("#filter").value;games.filter(g=>g.title.toLowerCase().includes(q)&&(tf==="all"||(tf==="top"?isTop(g):tier(g)===tf))&&(pf==="all"||state(g)===pf)).forEach(g=>$("#select-visible").checked?selected.add(g.id):selected.delete(g.id));render()};
$("#apply-bulk").onclick=()=>{let tr=$("#bulk-tier").value,st=$("#bulk-status").value;if(!tr&&!st)return;selected.forEach(id=>{overrides[id]={...(overrides[id]||{}),...(tr?{tier:tr}:{}),...(st?{status:st}:{})}});save();$("#bulk-tier").value="";$("#bulk-status").value="";render();$("#sync-status").textContent="Bulk update saved for "+selected.size+" games."};
$("#clear-selection").onclick=()=>{selected.clear();render()};
$("#export").onclick=()=>{let blob=new Blob([JSON.stringify({version:2,profile:PROFILE,overrides},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-game-backlog.json";a.click();URL.revokeObjectURL(a.href)};
$("#import").onchange=async e=>{try{let file=e.target.files[0];if(!file)return;let data=JSON.parse(await file.text());if(!data.overrides||typeof data.overrides!=="object")throw Error("Invalid backup");overrides=data.overrides;save();render();$("#sync-status").textContent="Progress and tier ratings imported."}catch(err){$("#sync-status").textContent="Import failed: "+err.message}};
$("#bulk-tier").onchange=render;$("#bulk-status").onchange=render;render();\nfetch("covers.json").then(r=>r.ok?r.json():{}).then(data=>{coverMap=data||{};render()}).catch(()=>{});\n

// GitHub-backed cross-device progress sync. Local edits remain available offline.
const SYNC_CONFIG = window.BACKLOG_SYNC_CONFIG || {};
const TOKEN_KEY = "my-game-backlog-github-session";
let remoteSaveTimer = null, remoteSha = null, remoteReady = false, remoteBusy = false;
function syncMessage(message){ const el=$("#sync-status"); if(el) el.textContent=message; }
function githubToken(){ return sessionStorage.getItem(TOKEN_KEY); }
function takeOAuthToken(){
  const match = location.hash.match(/(?:^#|&)github_token=([^&]+)/);
  if(!match) return;
  sessionStorage.setItem(TOKEN_KEY, decodeURIComponent(match[1]));
  history.replaceState(null,"",location.pathname+location.search);
}
function connectGitHub(){
  if(!SYNC_CONFIG.workerUrl || SYNC_CONFIG.workerUrl.includes("REPLACE-WITH")) {
    syncMessage("GitHub sync setup is not finished: deploy the Cloudflare Worker and set its URL in config.js.");
    return;
  }
  location.href = SYNC_CONFIG.workerUrl.replace(/\/$/,"") + "/auth/start";
}
async function githubRequest(path, options={}){
  const response=await fetch("https://api.github.com"+path,{
    ...options,
    headers:{
      "Accept":"application/vnd.github+json",
      "Authorization":"Bearer "+githubToken(),
      "X-GitHub-Api-Version":"2022-11-28",
      ...(options.headers||{})
    }
  });
  if(!response.ok) throw new Error("GitHub API "+response.status+": "+(await response.text()).slice(0,180));
  return response.status===204?null:response.json();
}
function encodeBase64Utf8(value){const bytes=new TextEncoder().encode(value);let binary="";bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary)}
function decodeBase64Utf8(value){const binary=atob(value.replace(/\n/g,""));const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));return new TextDecoder().decode(bytes)}
function progressPayload(){return JSON.stringify({version:2,profile:PROFILE,overrides,updatedAt:new Date().toISOString()},null,2)+"\n"}
async function loadRemote(){
  if(!githubToken()) return;
  if(!SYNC_CONFIG.owner||!SYNC_CONFIG.repo) return;
  try{
    const me=await githubRequest("/user");
    const path="/repos/"+SYNC_CONFIG.owner+"/"+SYNC_CONFIG.repo+"/contents/progress.json?ref="+encodeURIComponent(SYNC_CONFIG.branch||"main");
    let remote;
    try{remote=await githubRequest(path)}catch(e){if(!String(e).includes("404"))throw e}
    if(remote){
      remoteSha=remote.sha;
      const data=JSON.parse(decodeBase64Utf8(remote.content));
      const localTime=Number(localStorage.getItem("my-game-backlog-updated")||0);
      const remoteTime=Date.parse(data.updatedAt||0)||0;
      if(data.overrides && remoteTime>localTime){overrides=data.overrides;localStorage.setItem(STORAGE_KEY,JSON.stringify(overrides));localStorage.setItem("my-game-backlog-updated",String(remoteTime));render()}
      else if(!remoteTime || localTime>=remoteTime){queueRemoteSave(300)}
    } else {remoteSha=null; await writeRemote()}
    remoteReady=true;
    syncMessage("GitHub connected as "+me.login+" · progress sync is on.");
  }catch(e){syncMessage("GitHub sync error: "+e.message)}
}
async function writeRemote(){
  if(!githubToken()||!SYNC_CONFIG.owner||!SYNC_CONFIG.repo||remoteBusy)return;
  remoteBusy=true;
  try{
    const path="/repos/"+SYNC_CONFIG.owner+"/"+SYNC_CONFIG.repo+"/contents/progress.json";
    const payload=progressPayload();
    let current=remoteSha;
    if(!current){try{const existing=await githubRequest(path+"?ref="+encodeURIComponent(SYNC_CONFIG.branch||"main"));current=existing.sha;remoteSha=current}catch(e){if(!String(e).includes("404"))throw e}}
    const body={message:"Sync game backlog progress",content:encodeBase64Utf8(payload),branch:SYNC_CONFIG.branch||"main"};
    if(current)body.sha=current;
    const saved=await githubRequest(path,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    remoteSha=saved.content.sha;
    localStorage.setItem("my-game-backlog-updated",String(Date.now()));
    syncMessage("Saved to GitHub · "+new Date().toLocaleTimeString());
  }catch(e){syncMessage("GitHub save failed: "+e.message+" · your changes remain saved locally. Use Sync now to retry.")}
  finally{remoteBusy=false}
}
function queueRemoteSave(delay=1200){
  if(!githubToken()||!remoteReady)return;
  clearTimeout(remoteSaveTimer);
  remoteSaveTimer=setTimeout(writeRemote,delay);
}
async function syncNow(){if(!githubToken()){connectGitHub();return}await loadRemote()}
takeOAuthToken();
if(localStorage.getItem(STORAGE_KEY)&&!localStorage.getItem("my-game-backlog-updated")) localStorage.setItem("my-game-backlog-updated",String(Date.now()));
const syncButton=document.createElement("button");
syncButton.id="github-sync";syncButton.className="secondary";syncButton.textContent=githubToken()?"Sync GitHub ↻":"Connect GitHub";
syncButton.addEventListener("click",()=>githubToken()?syncNow():connectGitHub());
document.querySelector(".hero-actions")?.append(syncButton);
if(githubToken())loadRemote();
