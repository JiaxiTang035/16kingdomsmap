import fs from 'fs';import pc from 'polygon-clipping';
const f=process.argv[2];const g=JSON.parse(fs.readFileSync(f));const B=[60,0,150,62];
const box=[[[B[0],B[1]],[B[0],B[3]],[B[2],B[3]],[B[2],B[1]],[B[0],B[1]]]];
let m=pc.intersection(g.features[0].geometry.coordinates,box);
// d3 wants clockwise exterior rings: polygon-clipping returns CCW, so reverse
m=m.map(p=>p.map(r=>r.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)]).reverse()));
g.features[0].geometry.coordinates=m;g.features[0].properties.note='clipped to East Asia, rings clockwise (d3 convention)';
fs.writeFileSync(f,JSON.stringify(g));console.log(m.length,fs.statSync(f).size);
