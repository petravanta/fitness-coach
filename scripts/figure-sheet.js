// Draws every figure in data/figures.json, first pose → `to` pose, on one sheet for eyeballing orientation and movement.
// Uses the app's own drawing code from index.html and the Playwright Chromium.
// usage: node scripts/figure-sheet.js . out.png [id,id,...] [columns]
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [dir,out,only,colsArg]=process.argv.slice(2);
const figs=JSON.parse(fs.readFileSync(path.join(dir,'data/figures.json')));
const ex=JSON.parse(fs.readFileSync(path.join(dir,'data/exercises.json')));
const src=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const figEls=src.slice(src.indexOf('function figEls'),src.indexOf('// Out and back'));
const GEAR=['barbell','dumbbell','kettlebell','medball','cable','band'];
const use={};ex.forEach(e=>{if(!e.figure)return;(use[e.figure]=use[e.figure]||[]).push(e)});
const list=figs.filter(f=>!only||only.split(',').includes(f.id)).map(f=>{
  const es=use[f.id]||[];let g=null;
  outer:for(const e of es)for(const o of e.equipment||[])for(const k of GEAR)if(o.includes(k)){g=k;break outer}
  return {f,g,names:es.map(e=>e.name).join(', ')}});
const cols=+colsArg||6;
const html=`<html><style>body{font:11px sans-serif;margin:8px;background:#fff;--ink:#222;--line:#bbb;--faint:#999;--accent:#c0392b}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px}.c{border:1px solid #ddd;padding:4px;text-align:center}
.fig{width:96px;height:96px}
.fig .fb{fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.fig .fh{fill:var(--ink)}.fig .ff{stroke-opacity:.4}
.fig .fl{stroke:var(--line);stroke-width:1}.fig .sc{fill:none;stroke:var(--faint);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.fig .dash{stroke-dasharray:2 2}.fig .gl{fill:none;stroke:var(--accent);stroke-width:1.6;stroke-linecap:round}.fig .gf{fill:var(--accent)}
.fig .gp{fill:none;stroke:var(--accent);stroke-width:2}.fig .gb{fill:none;stroke:var(--accent);stroke-width:1.4;stroke-dasharray:2 1.6}
b{font-size:12px}.n{color:#666;height:2.4em;overflow:hidden}.arrow{font-size:16px;color:#999}</style><body><div class=grid id=g></div>
<script>${figEls}
const L=${JSON.stringify(list)};
const svg=els=>'<svg class=fig viewBox="0 0 48 48"><path d="M2 45.5H46" class="fl"/>'+els.map(([t,a])=>'<'+t+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
g.innerHTML=L.map(({f,g,names})=>'<div class=c><b>'+f.id+'</b><div class=n>'+names+'</div>'+svg(figEls(f,f,g))+(f.to?'<span class=arrow>→</span>'+svg(figEls(f,Object.assign({},f,f.to),g)):'')+'</div>').join('');
</script>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:cols*230,height:400},deviceScaleFactor:2});
await p.setContent(html);await p.screenshot({path:out,fullPage:true});await b.close()})();
