const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main" || active.id !== "zuvksfzm8") throw new Error("Not on the run branch: " + JSON.stringify(active))

const bp = "WQLkyLRf1"
tree.patch(bp, {
  name: "Desktop",
  width: "1440px",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  padding: "94px 0px 0px 0px",
  overflow: "clip",
})

const flow = [
  { id: "sec-02", name: "Kenniscentrum en distributeur van premium trekhaken en draagsystemen", component: "mKVAD1YJU" },
  { id: "sec-03", name: "Waarom kiest u voor TowMotive?", component: "khk082UJn" },
  { id: "sec-04", name: "Alle TowMotive producten", component: "kWIcQb4fq" },
  { id: "sec-05", name: "Altijd een trekhaak beschikbaar", component: "JxSYHjJEU" },
  { id: "sec-06", name: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar", component: "DdvQSOjnV" },
  { id: "sec-07", name: "Deze trekhaken zijn binnenkort beschikbaar", component: "eoBl0bBRe" },
  { id: "sec-08", name: "Het klant- en productportal van TowMotive", component: "Ht5oflGAG" },
  { id: "sec-09", name: "Uw partner in Trekhaken", component: "dl_vDQxCE" },
  { id: "sec-10", name: "Maak direct een account aan. Of neem contact op", component: "Uxt6W7g55" },
  { id: "sec-11", name: "Brieltjenspolder 30", component: "D1CybGLu4" },
]
const placed = []
for (const item of flow) {
  const inst = tree.insert("ComponentInstanceNode", item.id, {
    parent: bp,
    name: item.name,
    component: item.component,
    width: "1440px",
    height: "auto",
  })
  placed.push({ name: item.name, id: inst.id, component: item.component })
}

const overlay = tree.insert("ComponentInstanceNode", "sec-01", {
  parent: bp,
  name: "Account aanmaken",
  component: "Qw5EC7ixq",
  position: "absolute",
  left: "0px",
  top: "0px",
  width: "1440px",
  height: "auto",
})

const consent = tree.insert("FrameNode", "consent-widget", {
  parent: bp,
  name: "CookiebotWidget",
  position: "absolute",
  left: "10px",
  top: "1142px",
  width: "48px",
  height: "48px",
  layout: "stack",
  stackDirection: "vertical",
  stackAlignment: "center",
  stackDistribution: "center",
})
tree.insert("SVGNode", "consent-logo", {
  parent: consent.id,
  name: "Cookiebot logo",
  width: "24px",
  height: "24px",
  svg: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><g fill-rule=\"evenodd\"><circle cx=\"12\" cy=\"12\" r=\"12\"></circle><path d=\"M15.094 13.978c-1.146 0-1.946-.813-1.946-1.978s.8-1.978 1.946-1.978c1.145 0 1.945.813 1.945 1.978s-.8 1.978-1.945 1.978M9.07 10.022h3.883l-.094.09c-.537.515-.844 1.203-.844 1.888 0 1.738 1.294 3 3.079 3 1.786 0 3.082-1.262 3.082-3s-1.296-3-3.082-3H9.079C7.295 9 6 10.262 6 12s1.295 3 3.079 3h2.144v-1.022H9.07c-1.136 0-1.932-.813-1.937-1.978 0-1.146.815-1.978 1.937-1.978\" fill=\"#000\"></path></g></svg>",
})

tree.patch(bp, { height: "8116px" })

const after = await tree.serialize("augiA20Il", { depth: 2 })
return JSON.stringify({
  branch: active,
  placed,
  overlay: overlay.id,
  consent: consent.id,
  breakpoint: {
    id: bp,
    width: after.children[0].width,
    height: after.children[0].height,
    padding: after.children[0].padding,
    children: (after.children[0].children || []).map(c => ({ id: c.id, name: c.name, type: c.type })),
  },
}, null, 2)
