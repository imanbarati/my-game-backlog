import fs from "node:fs/promises";
const source=await fs.readFile("games.js","utf8");
const block=source.match(/window\\.GAMES\\s*=\\s*\\[([\\s\\S]*?)\\]\\.filter/);
if(!block)throw new Error("Could not locate game list in games.js");
const titles=[...block[1].matchAll(/"((?:\\\\.|[^"])*)"/g)].map(m=>m[1].replace(/\\\\(["\\\\])/g,"$1"));
const dir="assets/covers";await fs.mkdir(dir,{recursive:true});
const map={};let downloaded=0,missing=0;
for(let i=0;i<titles.length;i++){
 const title=titles[i],id=String(i+1);
 try{
  const url=new URL("https://store.steampowered.com/api/storesearch/");url.searchParams.set("term",title);url.searchParams.set("cc","us");url.searchParams.set("l","en");
  const response=await fetch(url);if(!response.ok)throw Error("Steam search "+response.status);
  const data=await response.json();const items=data.items||[];
  const exact=items.find(x=>(x.name||"").toLowerCase()===title.toLowerCase())||items[0];
  if(!exact?.id)throw Error("No matching Steam listing");
  const image=await fetch("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/"+exact.id+"/library_600x900.jpg");
  if(!image.ok)throw Error("Cover "+image.status);
  const bytes=Buffer.from(await image.arrayBuffer());if(bytes.length<1000)throw Error("Invalid image");
  await fs.writeFile(dir+"/"+id+".jpg",bytes);map[id]={title,appid:exact.id,file:"assets/covers/"+id+".jpg"};downloaded++;
 }catch(error){missing++;console.warn("No cover:",title,error.message)}
 if(i%20===0)console.log("Progress",i+1,"/",titles.length);
 await new Promise(resolve=>setTimeout(resolve,200));
}
await fs.writeFile("covers.json",JSON.stringify(map,null,2)+"\n");
console.log("Downloaded",downloaded,"covers; missing",missing,"of",titles.length);
