// Section 04 at 810: create the replica variant. Run once through Framer exec.
// Framer renames the new variant after the program ends: read the real id with the check in program 2.
const { tree } = api
const v = await tree.createVariant("ckLjD7T_0", "bp-810-04", { gesture: null, left: -910, width: "810px" })
return v
