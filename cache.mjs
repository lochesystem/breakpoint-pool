import fs from "node:fs";
const files = [
  "./",
  ...fs
    .readdirSync("dist", { recursive: true })
    .filter((f) => fs.statSync("dist/" + f).isFile())
    .map((f) => "./" + f),
];
fs.writeFileSync(
  "dist/sw.js",
  `
const v='breakpoint-${Date.now()}'
self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('breakpoint-')&&k!==v).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))}
`,
);
