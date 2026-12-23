import fs from "node:fs/promises";
import path from "node:path";

const source=await fs.readFile("games.js","utf8");
const titles=[...source.matchAll(/\{id:"(\\d+)",title:"((?:\\\\.|[^"])*)"\}/g)].map(m=>({id:m[1],title:m[2].replace(/\\\\/g,"")}));
if(!titles.length) throw new Error("Could not read game catalogue from games.js");
const dir="assets/covers"; await fs.mkdir(dir,{recursive:true});
const map={}; let downloaded=0,missing=0;
for(let i=0;i<titles.length;i++){
 const game=titles[i],file=path.join(dir,game.id+".jpg");
 try{
  const q=new URL("https://store.steampowered.com/api/storesearch/");
  q.searchParams.set("term",game.title);q.searchParams.set("cc","us");q.searchParams.set("l","en");
  const res=await fetch(q,{headers:{"User-Agent":"MyGameBacklog/1.0 cover-art-fetcher"}});
  if(!res.ok)throw new Error("search HTTP "+res.status);
  const data=await res.json();
  const results=data.items||[];
  const exact=results.find(x=>(x.name||"").toLowerCase()===game.title.toLowerCase())||results[0];
  if(!exact?.id)throw new Error("no Steam match");
  const image=await fetch("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/"+exact.id+"/library_600x900.jpg");
  if(!image.ok)throw new Error("cover HTTP "+image.status);
  const bytes=Buffer.from(await image.arrayBuffer());
  if(bytes.length<1000)throw new Error("cover too small");
  await fs.writeFile(file,bytes);map[game.id]={title:game.title,appid:exact.id,file:"assets/covers/"+game.id+".jpg"};downloaded++;
 }catch(e){missing++;console.warn("Missing cover:",game.title,"—",e.message)}
 if(i%20===0)console.log("Cover progress",i+1,"/",titles.length);
 await new Promise(r=>setTimeout(r,180));
}
await fs.writeFile("covers.json",JSON.stringify(map,null,2)+"\n");
console.log("Cover download complete:",downloaded,"downloaded,",missing,"missing,",titles.length,"games.");
