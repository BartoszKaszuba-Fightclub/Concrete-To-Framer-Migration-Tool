import { createRequire } from "node:module"
const R = "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/"
const { chromium } = createRequire(R + "package.json")("playwright")
const b = await chromium.launch(); const p = await b.newPage()
await p.goto("https://www.zeppelin-cat.nl/nl", { waitUntil: "networkidle" })
console.log(JSON.stringify(await p.evaluate(async () => {
  const out = {}
  for (const fam of ["ZTypeVar", "ZType-Cn"]) for (const w of [400, 600, 700, 758, 900]) for (const syn of ["auto", "none"]) {
    await document.fonts.load(`${w} 40px ${fam}`); const c=document.createElement("canvas"); c.width=700; c.height=80; document.body.append(c); c.style.fontSynthesis=syn; const x=c.getContext("2d"); x.font=`${w} 40px ${fam}`; x.fillText("Zeppelin Cat machines HHHH",5,55); const d=x.getImageData(0,0,700,80).data; let n=0; for(let i=3;i<d.length;i+=4) n+=d[i]; out[`${fam} ${w} synth=${syn}`]=Math.round(n/255); c.remove()
  }
  return out
}), null, 1))
await b.close()
