// Builds index.html from src/page.html + every units/unit<N>.json (baked-in offline fallback; KV copies override).  node build.js
const fs=require("fs"),path=require("path");
const root=__dirname;const units={};
for(const f of fs.readdirSync(path.join(root,"units"))){const m=/^unit(\d+)\.json$/.exec(f);if(m)units[m[1]]=JSON.parse(fs.readFileSync(path.join(root,"units",f),"utf8"));}
const page=fs.readFileSync(path.join(root,"src/page.html"),"utf8");
const out=page.replace("/*__BUILTIN_UNITS__*/",JSON.stringify(units));
fs.writeFileSync(path.join(root,"index.html"),out);
console.log("index.html",out.length,"chars; units",Object.keys(units).join(","));
