# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 13:09
Finished: 13:18
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (QO7tUwVST), in Templates
Primary variant: QO7tUwVST
Components:
- Round Dot Button (APfI2P5NS) folder Buttons. Properties: Link (link, ZLVp7tUaK)
- Round Black Dot Button (TsGezJc2Z) folder Buttons. Properties: Link (link, p8HTQhr3T)
- Grey Pill Button (WQ9tbrjPv) folder Buttons. Properties: Label (string, lrtC2BS8E), Link (link, AGgO6FmUW)
- Model Card (MSv0yOwhq) folder Cards. Properties: Image (image, DbieHB7MK), Title (string, xnTAPom6M), Link (link, VSMc8ZUvB)
- Arrow Button (fdfViPiMa), owner brief 04, placed as the instances of n-000415 and n-000424 (no separate build)
Last step: 7
Layers: native only, 0 code
Missing:
- Arrow Button look (brief 04): its inner red 40px circle with chevron renders at the carousel arrow positions (12 x 12 instance boxes are correct). The source arrows are small grey chevrons. Owner component is not edited here; brief 04 owner must correct the look.
- Card title weight: brief says 900; source h5 is 700 with the strong run at 900. Built 900 per brief (text/body/poppins-28px-900-32px-0em-none, ZKjFik12H).
- Heading tag h3 and paragraph colour: paragraph renders darker in Framer than in the live screenshot (digest colour rgb(33,37,41) used). Cause not checked.
- Dot colours: Round Black Dot is black per brief; the source's inactive dots are grey.
- Wrapper frames: spacer of 16px before the Grey Pill is leading padding on "Button wrap n-000427", and 72px before the carousel is padding on "Carousel n-000298". A component instance takes no padding.
- Card photo corner radius 5px from the digest not set; the card clips at 16px.
- Linter warning on Model Card title (white text on white card root): false positive, the photo and gradient cover the root.
- Link property holds no default: the first instance carries each href. Round dots and arrows have no digest href.
Checks:
- Height: 923 vs 923 (0 px difference)
- Typography: none beyond the 900 weight in Missing
- Spacing: none
- Colour: paragraph colour, see Missing
- Text wrapping: Card title lines match the source after fix (T-Roc II, ID.Buzz, Polo GTI 2 lines; others 1)
- Overflow: none
- Clipping: Section clips horizontally (source overflowX hidden); cards overflow the Carousel as in source
- Preview: preview 06 (SsYQAf2ED) on /agent-preview, version 860a807d9, https://enchanting-whoever-200188--2026-12-29-1304-towmotive--um6tvr76u.framer.app
- Child branch: none (no branchChange reported)
