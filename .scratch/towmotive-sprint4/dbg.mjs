import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const S = JSON.parse(readFileSync("Database/digest/nesting/home/1200/default/structure.json","utf8"));
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1200,height:900}});
await p.goto("https://towmotive.com/",{waitUntil:"networkidle"});
console.log(await p.evaluate((s)=>({body:[...document.body.children].map(e=>e.tagName+"#"+e.id+"."+e.className).slice(0,8), a:!!document.querySelector(s.a), b:!!document.querySelector(s.b), wr: typeof window.__read}), {a:S.nodes["n-000065"]?.selector||S.nodes["n-000064"].selector, b:S.nodes["n-000003"].selector}));
await b.close();
