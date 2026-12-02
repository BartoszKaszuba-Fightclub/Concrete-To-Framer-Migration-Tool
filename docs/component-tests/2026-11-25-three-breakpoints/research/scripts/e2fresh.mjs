import { chromium } from "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/node_modules/@playwright/test/index.mjs"
const b = await chromium.launch()
const sig = (p)=>p.evaluate(()=>[...document.querySelectorAll("*")].map(e=>e.tagName+"."+(typeof e.className==="string"?e.className.slice(0,40):"")))
const load = async (w)=>{const p=await b.newPage({viewport:{width:w,height:900}});await p.goto("https://towmotive.com/",{waitUntil:"load"});await p.waitForTimeout(2500);const s=await sig(p);const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.close();return {s,h}}
const a=await load(1200), a2=await load(1200)
const div=(x,y)=>{let i=0;while(i<x.length&&x[i]===y[i])i++;return i}
console.log("1200 vs 1200 len",a.s.length,a2.s.length,"diverge",div(a.s,a2.s),"h",a.h,a2.h)
for(const w of [810,390]){const f=await load(w);const f2=await load(w);console.log(w,"len",f.s.length,"vs1200",a.s.length,"diverge vs 1200 at",div(a.s,f.s),"| fresh-vs-fresh same width diverge",div(f.s,f2.s),"h",f.h,f2.h)}
await b.close()
