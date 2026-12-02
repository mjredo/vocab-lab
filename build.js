// Builds index.html from src/page.html + units/unit7.json (baked-in offline fallback).  node build.js
const fs=require("fs"),path=require("path");
const root=__dirname;
const u7=JSON.parse(fs.readFileSync(path.join(root,"units/unit7.json"),"utf8"));
const page=fs.readFileSync(path.join(root,"src/page.html"),"utf8");
const out=page.replace("/*__BUILTIN_UNITS__*/",JSON.stringify({7:u7}));
fs.writeFileSync(path.join(root,"index.html"),out);
console.log("index.html",out.length,"chars");
