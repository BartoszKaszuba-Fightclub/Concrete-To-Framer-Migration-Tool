const fs=require("fs");
const c=require("/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/Database/atomic/zeppelin-cat/candidates.json");
const byId=Object.fromEntries(c.blocks.map(b=>[b.id,b]));
const nodes=ids=>ids.flatMap(i=>byId[i].nodeIds);
const comps=[
 {name:"Primary Button",basis:"Primary Button",folder:"Buttons",blocks:["sig-002","sig-004","sig-001"],
  variants:[{name:"Large",blocks:["sig-002","sig-004"]},{name:"Small",blocks:["sig-001"]}],
  properties:["Label: string","Link: link"],cms:false,
  why:"One text in a filled frame with a link, like Primary Button; the three blocks share that structure and differ only in size (183x46 and 153x46 against 83x44), so they are variants."},
 {name:"Social Button",basis:"Social Button",folder:"Buttons",blocks:["sig-003"],
  variants:[],properties:["Icon: vector","Link: link"],cms:false,
  why:"One icon in a 40x40 frame with a link, like Social Button."},
 {name:"Card",basis:"Card",folder:"Cards",blocks:["sig-009","sig-011","sig-012","sig-017"],
  variants:[{name:"Overlay Wide",blocks:["sig-009"]},{name:"Overlay Tall",blocks:["sig-011"]},{name:"Split",blocks:["sig-012","sig-017"]}],
  properties:["Image: image","Headline: string","Description: string","Link: link"],cms:true,
  why:"Image, then a headline, a description and a link, like Card. Overlay blocks put text over the image, Split blocks put the image beside the text; the layer count differs (9 to 11), so Split is a variant of the same role. Five plus three plus three plus three occurrences give a CMS collection."},
 {name:"Feature Card",basis:"Feature Card",folder:"Cards",blocks:["sig-016"],
  variants:[],properties:["Show Icon: boolean","Icon: vector","Headline: string","Description: string"],cms:true,
  why:"Icon, then a headline and a description, like Feature Card; four identical occurrences give a CMS collection."},
 {name:"Section Heading",basis:"Tagline",folder:"Specials",blocks:["sig-015"],
  variants:[{name:"Large",blocks:["sig-015"]}],properties:["Title: string"],cms:false,
  why:"One large text line with no other parts, like Tagline; the Card candidate does not match a heading-only block."},
 {name:"Site Header",basis:"Navigation",folder:"Templates",blocks:["n-000004"],
  variants:[],properties:[],cms:false,
  why:"Logo, links and a button across the top of the page, like Navigation; a site header, so it sits in Templates."},
 {name:"Site Footer",basis:"Footer",folder:"Templates",blocks:["n-000346"],
  variants:[],properties:[],cms:false,
  why:"Columns of links and text with social icons at the bottom, like Footer."},
 {name:"Newsletter Form",basis:"Form",folder:"Forms",blocks:["n-000486"],
  variants:[],properties:["Title: string","Button Title: string"],cms:false,
  why:"Labelled text inputs with a submit control, like Form."}
];
const out={site:c.site,components:comps.map(k=>({name:k.name,basis:k.basis,folder:k.folder,blocks:k.blocks,nodeIds:nodes(k.blocks),variants:k.variants,properties:k.properties,cms:k.cms,why:k.why})),
 layout:[{block:"sig-018",why:"Two text layers that form one paragraph with no component role; the section worker sets it with the text styles."}],minutes:0};
// coverage check
const seen=[...out.components.flatMap(k=>k.blocks),...out.layout.map(l=>l.block)];
const all=c.blocks.map(b=>b.id);
const missing=all.filter(i=>!seen.includes(i)), dup=seen.filter((v,i)=>seen.indexOf(v)!==i);
console.error("missing",missing,"dup",dup);
const start=process.argv[2]; const mins=Math.max(1,Math.round((Date.now()/1000-Number(process.argv[3]))/60));
out.minutes=mins;
fs.writeFileSync("/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/Database/atomic/zeppelin-cat/components.json",JSON.stringify(out,null,2)+"\n");
console.log("ok minutes",mins, "components",out.components.length);
