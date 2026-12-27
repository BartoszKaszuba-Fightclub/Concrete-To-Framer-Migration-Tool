// Chromium arguments for every measuring script. Pass them to chromium.launch({ args: BROWSER_ARGS }).
// Without --font-render-hinting=none, Chromium on a Linux machine with no screen rounds letter widths,
// so text wraps in other places and heights come out wrong (899 px recorded, 926 px measured). On a Mac the flag changes nothing.
export const BROWSER_ARGS = ["--font-render-hinting=none"];
