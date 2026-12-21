import fs from "node:fs";

// Keep the startup code and stylesheet in the same response as the menu.
// A previous HTML document can still start after the next Pages deployment.
let html = fs.readFileSync("dist/index.html", "utf8");
function inline(pattern, tag) {
  const match = html.match(pattern);
  if (!match) throw new Error("Missing entry for " + tag);
  const path = "dist/" + match[1];
  let code = fs.readFileSync(path, "utf8");
  if (tag === "style") {
    // Vite writes URLs relative to assets/*.css. Once the CSS lives inside
    // index.html, ../ would escape the Pages project directory.
    code = code.replace(/url\((["']?)\.\.\//g, "url($1./");
  } else {
    // Both menus must work even when a previous worker cached a missing sheet.
    const sheet = "./modes.webp";
    if (!code.includes(sheet)) throw new Error("Missing mode artwork reference");
    const data = fs.readFileSync("dist/modes.webp").toString("base64");
    code = code.replaceAll(sheet, "data:image/webp;base64," + data);
  }
  const name = tag.split(" ")[0];
  if (code.toLowerCase().includes("</" + name))
    throw new Error("Unsafe inline terminator");
  html = html.replace(
    pattern,
    () => "<" + tag + ">" + code + "</" + name + ">",
  );
  fs.unlinkSync(path);
}
inline(
  /<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/,
  'script type="module"',
);
inline(
  /<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/,
  "style",
);
fs.writeFileSync("dist/index.html", html);
fs.writeFileSync("dist/jogar.html", html);
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter(
    (f) =>
      fs.statSync("dist/" + f).isFile() &&
      !["index.html", "jogar.html", "modes.webp", "sw.js"].includes(f),
  );
fs.writeFileSync(
  "dist/sw.js",
  `
const v='breakpoint-${Date.now()}'
const root=self.registration.scope
const entry=new URL('index.html',root).href
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(v)
 await c.addAll(['index.html',...${JSON.stringify(files)}].map(f=>new Request(new URL(f,root),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('breakpoint-')&&k!==v).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 e.respondWith((async()=>{
 const c=await caches.open(v)
 if(req.mode==='navigate'){
   const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),4500)
   try{
    const res=await fetch(req,{cache:'no-store',signal:ctrl.signal})
    if(res.ok)return res
   }catch{}finally{clearTimeout(timer)}
   return (await c.match(entry))||Response.error()
 }
 return (await c.match(req,{ignoreSearch:true}))||fetch(req)
 })())
}
`,
);
