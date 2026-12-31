import { chromium } from "playwright";
const b = await chromium.launch();
for (let i=0;i<3;i++){ const p = await b.newPage({viewport:{width:1200,height:900}});
await p.goto("https://towmotive.com/",{waitUntil:"networkidle"});
console.log(await p.evaluate(()=>{const t=s=>[...document.querySelectorAll(s)].map(e=>e.innerText.trim()).filter(Boolean).slice(0,10).join(" | ");
 return [...document.querySelectorAll("h2,h3")].map(h=>h.innerText.trim().slice(0,25)).join(" / ").slice(0,200)+"\nA: "+[...document.querySelectorAll("a[href*='/automerken/']")].slice(0,10).map(a=>a.getAttribute("href").split("/").pop()).join(",")+"\nP: "+[...document.querySelectorAll("a[href*='/producten/']")].slice(0,12).map(a=>a.getAttribute("href").split("/").pop()).join(",")}));
await p.close();}
await b.close();
