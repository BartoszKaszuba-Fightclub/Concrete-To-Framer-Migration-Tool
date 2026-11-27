// Section 09 at 810: create the replica variant. Run once through Framer exec.
// Framer renames the new variant after the program ends: read the real id with the check in program 2.
const { tree } = api
const v = await tree.createVariant("bcLbcIjnB", "bp-810-09", { gesture: null, left: -910, width: "810px" })
return v
