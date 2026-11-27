// Section 02 at 390: create the replica variant. Run once through Framer exec.
// Framer renames the new variant after the program ends: read the real id with the check in program 2.
const { tree } = api
const v = await tree.createVariant("A_afHX7yv", "bp-390-02", { gesture: null, left: -1400, width: "390px" })
return v
