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
const bbox=[85,15,135,52];
const land=LAND.filter(p=>p[0].some(([x,y])=>x>bbox[0]&&x<bbox[2]&&y>bbox[1]&&y<bbox[3]));
const landClip=pc.intersection(land,[[[bbox[0],bbox[1]],[bbox[2],bbox[1]],[bbox[2],bbox[3]],[bbox[0],bbox[3]],[bbox[0],bbox[1]]]]);
const cells=pts.map((_,i)=>{const g=pc.intersection([[inv(vor.cellPolygon(i))]],landClip);return g});
const own=(r,y)=>{let o=null;for(const [yy,p] of r.tl){if(yy<=y)o=p;else break}return o};
const round=g=>g.map(p=>p.map(r=>r.map(([x,y])=>[+x.toFixed(4),+y.toFixed(4)])));
// territories: group consecutive years with identical cell sets per polity
const feats=[];const PM=new Map(P.map(p=>[p.id,p]));
for(const p of P){let prev=null,from=null;
  const flush=to=>{if(prev&&prev.length){const g=pc.union(...prev.map(i=>cells[i]).filter(c=>c.length));if(g.length)feats.push({type:'Feature',properties:{polity:p.id,name:p.name,color:p.color,sixteen:p.sixteen,from,to},geometry:{type:'MultiPolygon',coordinates:round(g)}})}};
  for(let y=Y0;y<=Y1+1;y++){const s=y>Y1?null:pts.map((_,i)=>i).filter(i=>own(R[reg[i]],y)===p.id);const k=s&&s.join(',');
    if(prev===null||k!==prev.join(',')||y>Y1){if(prev!==null)flush(y-1);prev=s;from=y}}
}
fs.mkdirSync(path.join(dir,'geo'),{recursive:true});
fs.writeFileSync(path.join(dir,'geo/territories.geojson'),JSON.stringify({type:'FeatureCollection',features:feats}));
// jun (commanderies): Voronoi of seat points (+ outer filler seeds), clipped to land
const J=rd('jun.json').jun.filter(j=>j.lon!=null&&j.status!=='pending');
const outer=R.filter(r=>r.id.startsWith('x_')).flatMap(r=>r.seeds);
const jp=J.map(j=>proj([j.lon,j.lat])).concat(outer.map(s=>proj(s)));
const jv=Delaunay.from(jp).voronoi([-3000,-3000,3000,3000]);
const jcells=J.map((_,i)=>pc.intersection([[inv(jv.cellPolygon(i))]],landClip));
const jf=J.map((j,i)=>({type:'Feature',properties:{id:j.id,name:j.name,seat:j.seat,zhou:j.zhou,modern:j.modern,status:j.status,source:j.source},geometry:{type:'MultiPolygon',coordinates:round(jcells[i])}})).filter(f=>f.geometry.coordinates.length);
fs.writeFileSync(path.join(dir,'geo/jun_areas.geojson'),JSON.stringify({type:'FeatureCollection',features:jf}));
fs.writeFileSync(path.join(dir,'geo/jun_seats.geojson'),JSON.stringify({type:'FeatureCollection',features:J.map(j=>({type:'Feature',properties:{id:j.id,name:j.name,seat:j.seat,zhou:j.zhou,modern:j.modern,status:j.status,source:j.source,coord_from:j.coord_from},geometry:{type:'Point',coordinates:[j.lon,j.lat]}}))}));
const Z=rd('zhou.json').zhou;const zf=[];
for(const z of Z){const ids=J.map((j,i)=>j.zhou===z.id?i:-1).filter(i=>i>=0);if(!ids.length)continue;const g=pc.union(...ids.map(i=>jcells[i]).filter(c=>c.length));
  zf.push({type:'Feature',properties:{zhou:z.id,name:z.name},geometry:{type:'MultiPolygon',coordinates:round(g)}})}
fs.writeFileSync(path.join(dir,'geo/zhou.geojson'),JSON.stringify({type:'FeatureCollection',features:zf}));
// cities + capitals
const C=rd('cities.json').cities;const caps={};for(const p of P)p.capitals.forEach(([y,n],k)=>{const end=k+1<p.capitals.length?p.capitals[k+1][0]-1:p.end;(caps[n.replace(/（.*/,'')]??=[]).push({polity:p.id,from:Math.max(y,p.start),to:end})});
fs.writeFileSync(path.join(dir,'geo/cities.geojson'),JSON.stringify({type:'FeatureCollection',features:C.map(([n,m,x,y,r])=>({type:'Feature',properties:{name:n,modern:m,rank:r,capital_of:caps[n]||[]},geometry:{type:'Point',coordinates:[x,y]}}))}));
for(const f of ['territories','zhou','jun_areas','jun_seats','cities'])console.log(f,(fs.statSync(path.join(dir,`geo/${f}.geojson`)).size/1024).toFixed(0)+'KB');
console.log('territory features',feats.length);
