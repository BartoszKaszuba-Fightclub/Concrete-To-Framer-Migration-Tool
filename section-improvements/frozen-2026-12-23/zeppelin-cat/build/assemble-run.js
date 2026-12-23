const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main" || active.id !== "pl4tungw3") throw new Error("Not on the run branch: " + JSON.stringify(active))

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
  padding: "0px",
  overflow: "clip",
})

const flow = [
  { id: "sec-02", name: "Voorraadactie", component: "tUT2YOw6F" },
  { id: "sec-03", name: "Machines die het verschil maken", component: "X5Pqe1b2W" },
  { id: "sec-04", name: "Duurzame oplossingen voor de bouwplaats", component: "qoEpjWzr4" },
  { id: "sec-05", name: "Meer inzicht, meer controle", component: "BYPjgbVXt" },
  { id: "sec-06", name: "Wat vraagt uw bouwplaats vandaag?", component: "F6xfn2GQs" },
  { id: "sec-07", name: "Samen vooruit. Kom werken bij Zeppelin Equipment", component: "Lp0UURXtl" },
  { id: "sec-08", name: "Meer dan machines alleen", component: "QNz_KfhGF" },
  { id: "sec-09", name: "Uw Bouwplaats, onze oplossing", component: "zVQUL2yBk" },
  { id: "sec-10", name: "Zeppelin Equipment", component: "fWoscF5Bx" },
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
  name: "Contact",
  component: "DZXWhyO5e",
  position: "absolute",
  left: "0px",
  top: "0px",
  width: "1440px",
  height: "auto",
})

tree.patch(bp, { height: "8600px" })

const after = await tree.serialize("augiA20Il", { depth: 2 })
return JSON.stringify({
  branch: active,
  placed,
  overlay: { id: overlay.id, component: "DZXWhyO5e" },
  breakpoint: { id: bp, width: "1440px", height: "8600px" },
  children: (after.children || []).map(c => ({ id: c.id, name: c.name, children: (c.children || []).map(ch => ({ id: ch.id, name: ch.name })) })),
}, null, 2)
