import { chromium } from "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/node_modules/@playwright/test/index.mjs"
const b = await chromium.launch()
const m = (p)=>p.evaluate(()=>({iw:innerWidth,nodes:document.querySelectorAll("*").length,h:document.documentElement.scrollHeight,imgs:[...document.images].map(i=>i.currentSrc).filter(Boolean).length}))
for (const w of [810,390]) {
  const f = await b.newPage({ viewport:{width:w,height:900}}); await f.goto("https://towmotive.com/",{waitUntil:"load"}); await f.waitForTimeout(2500)
  const r = await b.newPage({ viewport:{width:1200,height:900}}); await r.goto("https://towmotive.com/",{waitUntil:"load"}); await r.waitForTimeout(1500)
  await r.setViewportSize({width:w,height:900}); await r.waitForTimeout(2500)
  console.log(w,"fresh",await m(f),"resized",await m(r))
}
await b.close()
