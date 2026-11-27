// Section 06 at 390: create the replica variant. Run once through Framer exec.
// Framer renames the new variant after the program ends: read the real id with the check in program 2.
const { tree } = api
const v = await tree.createVariant("sUfe4cRO7", "bp-390-06", { gesture: null, left: -1400, width: "390px" })
return v
