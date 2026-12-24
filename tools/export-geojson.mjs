// 由 data/*.json 生成可直接叠加到 MapLibre / Leaflet 的 GeoJSON（经纬度，WGS84）。
// 用法：node tools/export-geojson.mjs <site目录>
import fs from 'fs';import path from 'path';
import {Delaunay} from 'd3-delaunay';import {geoConicConformal} from 'd3-geo';import pc from 'polygon-clipping';
const dir=process.argv[2]||'.';const rd=f=>JSON.parse(fs.readFileSync(path.join(dir,'data',f)));
const P=rd('polities.json').polities,R=rd('regions.json').regions,LAND=rd('land.geojson').features[0].geometry.coordinates;
const Y0=304,Y1=439;
const proj=geoConicConformal().parallels([25,45]).rotate([-107,0]).scale(2000).translate([0,0]);
const pts=[],reg=[],zh=[];R.forEach((r,i)=>r.seeds.forEach((s,k)=>{pts.push(proj(s));reg.push(i);zh.push(r.zhou[k])}));
const vor=Delaunay.from(pts).voronoi([-3000,-3000,3000,3000]);
// densify edges so lines stay correct after inverse projection
const inv=ring=>{const o=[];for(let i=0;i<ring.length-1;i++){const [a,b]=[ring[i],ring[i+1]];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8));for(let t=0;t<n;t++)o.push(proj.invert([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n]).map(v=>+v.toFixed(4)))}o.push(o[0]);return o};
const bbox=[70,15,135,52];
const land=LAND.filter(p=>p[0].some(([x,y])=>x>bbox[0]&&x<bbox[2]&&y>bbox[1]&&y<bbox[3]));
const landClip=pc.intersection(land,[[[bbox[0],bbox[1]],[bbox[2],bbox[1]],[bbox[2],bbox[3]],[bbox[0],bbox[3]],[bbox[0],bbox[1]]]]);
const cells=pts.map((_,i)=>{const g=pc.intersection([[inv(vor.cellPolygon(i))]],landClip);return g});
const own=(r,y)=>{let o=null;for(const [yy,p,k] of r.tl){if(yy<=y)o=p&&p+(k?'|'+k:'');else break}return o};
const round=g=>g.map(p=>p.map(r=>r.map(([x,y])=>[+x.toFixed(4),+y.toFixed(4)])));
// territories: group consecutive years with identical cell sets per polity
const feats=[];const PM=new Map(P.map(p=>[p.id,p]));
for(const p of P)for(const rel of ['','臣属']){const key=p.id+(rel?'|'+rel:'');let prev=null,from=null;
  const flush=to=>{if(prev&&prev.length){const g=pc.union(...prev.map(i=>cells[i]).filter(c=>c.length));if(g.length)feats.push({type:'Feature',properties:{polity:p.id,name:p.name,color:p.color,sixteen:p.sixteen,vassal:!!rel,from,to},geometry:{type:'MultiPolygon',coordinates:round(g)}})}};
  for(let y=Y0;y<=Y1+1;y++){const s=y>Y1?null:pts.map((_,i)=>i).filter(i=>own(R[reg[i]],y)===key);const k=s&&s.join(',');
    if(prev===null||k!==prev.join(',')||y>Y1){if(prev!==null)flush(y-1);prev=s;from=y}}
}
fs.mkdirSync(path.join(dir,'geo'),{recursive:true});
fs.writeFileSync(path.join(dir,'geo/territories.geojson'),JSON.stringify({type:'FeatureCollection',features:feats}));
// zhou (provinces): same cells as the territories, province of every cell and year from zhou_own.json
const J=rd('jun.json').jun.filter(j=>j.lon!=null&&j.status!=='pending');
const ZO=rd('zhou_own.json');
const zat=(c,y)=>{let n=-1;for(let m=0;m<c.length&&c[m]<=y;m+=2)n=c[m+1];return n};
fs.writeFileSync(path.join(dir,'geo/jun_seats.geojson'),JSON.stringify({type:'FeatureCollection',features:J.map(j=>({type:'Feature',properties:{id:j.id,name:j.name,seat:j.seat,zhou:j.zhou,modern:j.modern,status:j.status,source:j.source,coord_from:j.coord_from,from:j.from??Y0,to:j.to??Y1,...(j.gone?{gone:j.gone}:{}),...(j.note?{note:j.note}:{})},geometry:{type:'Point',coordinates:[j.lon,j.lat]}}))}));
const zf=[],cut=new Map();
ZO.names.forEach((k,n)=>{const [polity,name]=k.split('|');let prev='',from=Y0;
  for(let y=Y0;y<=Y1+1;y++){const s=y>Y1?'end':ZO.cells.map((c,i)=>zat(c,y)===n?i:-1).filter(i=>i>=0).join(',');if(s===prev)continue;
    if(prev){if(!cut.has(prev))cut.set(prev,round(pc.union(...prev.split(',').map(i=>cells[i]).filter(c=>c.length))));
      zf.push({type:'Feature',properties:{polity,name,seat:((ZO.seat[k]||[]).filter(t=>t[0]<=from).pop()||[])[1]||'',from,to:y-1},geometry:{type:'MultiPolygon',coordinates:cut.get(prev)}})}
    prev=s;from=y}});
fs.writeFileSync(path.join(dir,'geo/zhou.geojson'),JSON.stringify({type:'FeatureCollection',features:zf}));
// cities + capitals
const C=rd('cities.json').cities;const caps={};
// capital only while the polity still holds the place at year end
const D0=Delaunay.from(pts);
for(const p of P){let last=null;for(let y=Math.max(Y0,p.ctrl||p.start);y<=Math.min(Y1,p.end);y++){let c=null;for(const k of p.capitals)if(k[0]<=y)c=k;
  const n=c&&c[1]&&(own(R[reg[D0.find(...proj([c[2],c[3]]))]],y)||'').split('|')[0]===p.id?c[1].replace(/（.*/,''):null;
  if(n&&last&&last.n===n&&last.o.to===y-1){last.o.to=y;continue}
  if(n){const o={polity:p.id,from:y,to:y};(caps[n]??=[]).push(o);last={n,o}}}}
fs.writeFileSync(path.join(dir,'geo/cities.geojson'),JSON.stringify({type:'FeatureCollection',features:C.map(([n,m,x,y,r,f])=>({type:'Feature',properties:{name:n,modern:m,rank:r,...(f?{from:f}:{}),capital_of:caps[n]||[]},geometry:{type:'Point',coordinates:[x,y]}}))}));
for(const f of ['territories','zhou','jun_seats','cities'])console.log(f,(fs.statSync(path.join(dir,`geo/${f}.geojson`)).size/1024).toFixed(0)+'KB');
console.log('territory features',feats.length);
