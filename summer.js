// Batch curved blades, fruit, post profiles and sagging lines into a single coloured mesh.
function summer(){
 lib.Turnip.root.setEnabled(false);
 dressTrees();dressTrees(true);
 // Background windbreaks beyond the existing walkable boundary.
 for(let j=0;j<14;j++){
  planting.DistantTree.push([23.7+Math.sin(j*5)*.87,0,17.4+j*1.61,j*2.41,.84+.39*Math.cos(j*4.16)]);
  planting.DistantTree.push([-12+j*2.55,0,36.7+Math.cos(j*2),j*1.7,1.13+.4*Math.sin(j*3.9)])
 }
 farmer31();
 let seed=31241;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pos=[],idx=[],col=[],norm=[],tau=Math.PI*2;
 function point(x,y,z,c,k=1){pos.push(x,y,z);col.push(...c.map(v=>v*k),1);return pos.length/3-1}
 function quad(i,j,k,l){idx.push(i,j,k,i,k,l)}
 function shape(x,y,z,r,h,c,profile,n=8,lean=0){
  for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
   const a=i*tau/n,t=j/(profile.length-1),w=r*profile[j];
   let b=point(x+w*Math.cos(a)+lean*t,y+t*h,z+w*Math.sin(a),c,.64+.43*t+.08*rand());
   if(j){let d=i?b-1:b+n-1;quad(d-n,d,b,b-n)}
  }
 }
 const round=[.01,.76,1,.87,.01],green=[.086,.38,.025],gold=[1,.51,.015];
 function leaf(x,y,z,a,l,h,w,c,curve){
  for(let j=0;j<=4;j++){
   let t=j/4,b=w*Math.sin(.07+t*3.06)*(.9+.16*Math.sin(5*t+a)),u=x+l*t*Math.cos(a),v=z+l*t*Math.sin(a),Y=y+h*t+curve*Math.sin(Math.PI*t);
   for(let i=-1;i<=1;i++){
    const q=point(u+i*b*Math.sin(a),Y+(i===0?b*.35:i*b*.25*Math.sin(a+t*4)),v-i*b*Math.cos(a),c,.31+t*.85+(i===0?.24:0));
    if(i>-1&&j)quad(q-4,q-1,q,q-3)
   }
  }
 }
 for(let [x,y,z,a,k] of planting.Turnip){
  if(x>0){
   const H=(1.39+rand()*.43)*(x<5?.86:1);
   shape(x,y,z,.024,H,green,[1,.84,.2],6);
   for(let j=0;j<8;j++)leaf(x,y+H*(.1+j*.103),z,a+j*2.94,.37+rand()*.21,.042+j*.037,.112,[.102,.36+rand()*.23,.019],.22);
   for(let d of [-1,1]){
    let u=x+d*.045,v=y+H*(d===1?.52:.32);
    const keep=seed,rows=11;
    for(let j=0;j<rows;j++)for(let i=0;i<12;i++){
     const t=j/(rows-1),angle=tau*i/12+.03*j;
     const r=.084*(1+.047*Math.cos(5*j))*Math.pow(Math.sin(.12+t*2.99),.48)*(1.14-.25*t);
     const X=u+d*.134*t+r*Math.sin(angle),Z=z+r*Math.cos(angle);
     const q=point(X,v+t*.371,Z,j===10?[1,.66,.082]:gold,.85+.15*t+.12*Math.sin(3*i+j*4));
     if(j){const e=i?q-1:q+11;quad(e-12,e,q,q-12)}
     if(i%2===0&&j>1&&j<10){
      const shade=.70+.11*Math.sin(j*15+i);
      col[q*4+1]*=shade
     }
    }
    seed=keep;for(let q=0;q<70;q++)rand();
    for(let j=0;j<3;j++)leaf(u,v,z,(d>0?0:Math.PI)+(j-1)*1.21,.175,.20+.027*j,.069,green,.04);
    for(let j=0;j<3;j++)leaf(u+.134*d,v+.351,z,j*2.1,.046,.082,.008,[.89,.53,.07],.032)
   }
   for(let j=-1;j<=1;j++)leaf(x,y+H-.03,z,a,j*.08,.16,.012,gold,.016)
  }else{
   for(let j=0;j<13;j++)leaf(x,y,z,j*2.4+a,.21+rand()*.145,.14+rand()*.246,.113,[.038,.215+rand()*.19,.026],.134)
   for(let j=0;j<7;j++){
    let b=a+j*2.4,u=x+.215*Math.cos(b),v=z+.215*Math.sin(b),h=.246+rand()*.185;
    // Preserve the original random stream for the surrounding garden.
    leaf(x,y+.062,z,b,.222,h-y+.09,.009,[.095,.318,.045],.035);
    if(!j&&Math.cos(a*4)>.31){
     for(let k=0;k<5;k++)leaf(x,h+.1,z,k*1.257,.08,.01,.034,[1,.902,.719],.015)
    }
    const R=.081+.009*Math.sin(b*8),H=.181+.013*Math.sin(b*12),lean=.029*Math.cos(b);
    shape(u,h,v,R,H,[.81+.11*Math.sin(b*4),.022,.011],[.04,.46,.75,1,.98,.018],8,lean);
    for(let row=1;row<=3;row++)for(let k=0;k<5;k++){
     const angle=1.2566*k+row*.57,t=.13+.175*row,r=R*[0,.614,.845,1][row];
     const X=u+lean*t+r*1.025*Math.cos(angle),Z=v+r*1.025*Math.sin(angle),Y=h+t*H;
     const a=point(X-.0035*Math.sin(angle),Y+.004,Z+.0035*Math.cos(angle),[1,.62,.14]);
     point(X+.0035*Math.sin(angle),Y+.004,Z-.0035*Math.cos(angle),[1,.59,.11]);
     point(X,Y-.006,Z,[1,.37,.08]);idx.push(a,a+1,a+2)
    }
    for(let d=0;d<3;d++)leaf(u+lean,h+H*.966,v,b+d*2.1,.067,-.022,.021,green,.017)
   }
  }
 }
 flush('Fruit and golden ears',null).material=mats[12];
 function post(x,z){
  const H=.616+.047*Math.sin(x*3.2+z*6.3);
  const start=pos.length/3;
  shape(x,0,z,.078,H,[.361,.135,.038],[1,1,.94,1,.96,.96,.02],9);
  for(let i=start;i<start+63;i++){
   const j=i-start,f=.88+.16*Math.cos(j%9*7.39);
   col[i*4]*=f;col[i*4+1]*=f;
   if(j>=45){pos[i*3+1]=H-.024+.009*Math.sin(j%9*1.397)+(j>=54?.007:0);col[i*4]=.606;col[i*4+1]=.314;col[i*4+2]=.105}
  }
  for(let y of [.356,.391])shape(x,y,z,.088,.028,[.74,.48,.19],[.94,1,.94],10)
 }
 for(let s of [-1,1]){
  let corners=[[s*1.92,.72],[s*4.23,.72],[s*4.23,3.96],[s*1.92,3.96]];
  corners=corners.map(([x,z])=>[x*mapScale,z*mapScale]);
  corners.forEach(([x,z],i)=>{
   let [X,Z]=corners[(i+1)%4],N=i%2?6:4;
   for(let k=0;k<N;k++){
    post(x+(X-x)*k/N,z+(Z-z)*k/N);
    for(let j=0;j<=16;j++){
     let t=j/16,f=(k+t)/N;
     for(let m=0;m<6;m++){
      let a=m*tau/6+j*.48,w=.023*Math.cos(a);
      let q=point(x+(X-x)*f+(i%2?w:0),.382-(.32+.061*Math.sin(k+z))*t*(1-t)+.023*Math.sin(a),z+(Z-z)*f+(i%2?0:w),[.61,.334,.102],m%2?.59:1);
      if(j){let d=m?q-1:q+5;quad(d-6,d,q,q-6)}
     }
    }
   }
  })
 }
 for(let i=0;i<5400;i++){
  let x=rand()*14-7,z=rand()*11-4,r=Math.abs(x);
  if((z>4.85&&x< -1.35&&x> -4.32)||(z>4.15&&z<5.96&&x>0)||z>.5&&z<4.2&&r>1.89&&r<4.26||r<.89+rand()*.56||z<.5&&x<0&&x>-3.2||z<.5&&r<3.45)continue;
  x*=mapScale;z*=mapScale;
  let H=(.11+.16*rand())*(.86+.25*Math.cos(4*x+z));
  for(let j=0;j<8;j++){
   let a=rand()*tau,u=x+rand()*.19,v=z+rand()*.19,c=[.16+rand()*.12,.43+rand()*.2,.025],d=.05*Math.cos(a),e=.05*Math.sin(a);
   const q=point(u,0,v,c,.29);point(u+d,0,v+e,c,.43);point(u+e*2,H*(.6+rand()*.7),v-d*2,c,1.24);idx.push(q,q+1,q+2)
  }
 }
 function flush(name,parent){
  const m=new B.Mesh(name,scene),d=new B.VertexData();
  B.VertexData.ComputeNormals(pos,idx,norm);d.positions=Float32Array.from(pos);d.colors=Float32Array.from(col);d.indices=Uint32Array.from(idx);d.normals=Float32Array.from(norm);d.applyToMesh(m);m.material=mats[0];m.hasVertexAlpha=false;m.parent=parent;
  pos.length=idx.length=col.length=norm.length=0;return m
 }
 flush('Summer garden',null);garden31();
 const straw=[.75,.416,.097];
 shape(0,1.535,0,.415,.064,straw,[.04,.89,1,.96,.56,.01],48);
 shape(0,1.56,0,.277,.206,straw,[1,1,.98,.96,.94,.91,.82,.55,.01],48);
 for(let i=0;i<5;i++)shape(0,1.574+i*.004,0,.407-i*.023,.004,[.56,.253,.048],[1,1],48);
 for(let i=0;i<4;i++)shape(0,1.659+i*.017,0,.271-i*.007,.006,[.9,.52,.15],[1,1],48);
 for(let i=0;i<48;i++){let a=i*tau/48;shape(.282*Math.cos(a),1.597,.282*Math.sin(a),.006,.008,[1,.71,.27],[1,1],5)}
 shape(0,1.59,0,.281,.061,[.025,.169,.16],[1,1,.97],48);
 for(let j=0;j<4;j++)leaf(.232,1.62,.152,j*1.56,.084,.04,.026,gold,.01)
 flush('Harvest hat',player).position.y=-.052;
 // A hand trowel follows the reach and return at the garden.
 shape(0,-.29,0,.024,.46,[.41,.155,.04],[.62,.8,.8,1,1,.6],10);
 shape(0,-.44,0,.085,.2,[.14,.46,.56],[.02,.66,1,.98,.48],12);
 const tool=flush('Trowel',player);tool.scaling.z=.39;
 let start=-2000;
 window.inspectCrop=()=>{start=performance.now()};
 scene.onBeforeRenderObservable.add(()=>{
  const t=clamp((performance.now()-start)/1300,0,1),reach=Math.pow(Math.sin(Math.PI*t),2);
  tool.setEnabled(t<1);
  tool.position.set(Math.sign(player.position.x)*.28,.71-.09*reach,.1+.41*reach);tool.rotation.x=-.99+.67*reach;
  if(!activityNow83&&!swimming84)player.rotation.x=.29*reach;
 });

}
// M45.2 · The same fork and crown locations define both tree levels.
// Local deformation is also used to generate the camera occlusion grids.
function treeType452(x,z){return Math.abs(Math.round(11*x+7*z))%3}
function treeScale452(i,y){
 const a=clamp((y-1.38)*.48,0,1),t=a*a*(3-2*a);
 return i===0?[1+t*.17,1-.13*t,1+t*.08]:
  i===1?[1-.31*t,1+.18*t,1-.19*t]:[1-.09*t,1+t*.06,1+t*.11]
}
function dressTrees(far=false){
 const m=lib[far?'DistantTree':'OrchardTree'].meshes[0],p=[],c=[],idx=[],n=[];
 let seed=752;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const TAU=6.2831853;
 function vertex(x,y,z,r,g,b,bright=1){
  p.push(x,y,z);c.push(r*bright,g*bright,b*bright,1);return p.length/3-1
 }
 // Flared roots, irregular channels and smaller branches at the forks.
 function branch(nodes,width){
  form451(p,c,idx,nodes.map(([y,x,z,d])=>[y,x,z,d,d*.91]),'63361e',false,.94,width,(q,a,j,u,v)=>{
   const f=Math.cos(5*a+j*.23)+.52*Math.sin(9*a-j*.28);
   q[0]+=u*.08*nodes[j][3]*f;q[2]+=v*.08*nodes[j][3]*f;
   return .75+.16*f+.12*Math.cos(a)
  })
 }
 branch([[-.1,0,0,.45],[.09,0,0,.345],[.42,.012,0,.257],[.89,-.054,.018,.217],[1.3,-.084,.046,.198],[1.67,-.022,.063,.19],[2.17,.102,.121,.142],[2.7,.242,.064,.098],[3.68,.09,.01,.032],[4.29,.049,0,.009]],far?9:24);
 const pads=[];
 for(let j=0;j<7;j++){
  const a=j*2.4+.34,u=Math.cos(a),v=Math.sin(a),h=2.67+.53*rand(),r=1.17+.22*rand();
  if(!far)branch([[-.064,u*.686,v*.686,.135],[.094,u*.368,v*.368,.14],[.33,u*.205,v*.205,.121],[.641,u*.08,v*.08,.066]],10);
  branch([[1.1+.077*j,-.065,.045,.123],[1.61+.065*j,u*.323,v*.324+.043,.113],[h-.72,u*.712,v*.717,.084],[h-.25,u*1.034,v*1.034,.064],[h+.19,u*r,v*r,.021]],far?5:10);
  if(!far)branch([[h-.82,u*.68,v*.68,.057],[h-.514,u*.82-v*.206,v*.82+u*.206,.041],[h+.19,u*1.02-v*.47,v*1.02+u*.47,.016]],7);
  pads.push([u*r,h,v*r,.787,.584,.768,j]);
  pads.push([u*.852,h+.753,v*.852,.892,.706,.837,j+8])
 }
 pads.push([0,4.13,.08,1.09,.816,.993,17],[-.11,3.06,.07,1.154,1,.97,18]);
 // Scalloped shaded undergrowth breaks up the silhouette beneath overlapping leaf sprays.
 for(const [X,Y,Z,W,H,D,id] of pads){
  const rows=far?5:8,cols=far?10:19;
  const hue=.124+.073*Math.sin(id*4),green=.309+.072*Math.cos(id*1.32);
  function shell(a,t){
   const f=Math.sin(t)*(.94+.099*Math.sin(5*a+id+t)+.085*Math.cos(9*a+t*4+id));
   return [X+W*f*Math.cos(a),Y+H*(Math.cos(t)+.142*Math.sin(a*5+id)*f+.072*Math.sin(9*a+t*3)*f),Z+D*f*Math.sin(a)]
  }
  for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
   const a=TAU*k/cols,t=j*Math.PI/rows;
   const f=.721+.278*Math.cos(t)+.119*Math.cos(4*a+id)+.047*Math.cos(a*11+t*7);
   const b=vertex(...shell(a,t),hue,green,.044,f),l=k===cols-1?b-cols+1:b+1;
   if(j)idx.push(b-cols,b,l,l,l-cols,b-cols)
  }
  const sprays=far?32:117;
  for(let j=0;j<sprays;j++){
   const a=2.4*j+id,t=Math.acos(1-2*(j+.44)/sprays);
   const [x,y,z]=shell(a,t),ux=Math.cos(a),uz=Math.sin(a);
   const glow=.95+.25*Math.cos(t)+rand()*.39;
   for(let k=0;k<(far?2:3);k++){
    const b=a+(k-1)*.79+rand()*.64-.28,dx=Math.cos(b),dz=Math.sin(b);
    const length=(far?.25:.158)+.135*rand(),w=length*(.24+.19*rand());
    const h=length*(.67*Math.cos(t)+.68*rand()-.63);
    const start=vertex(x-ux*.055,y,z-uz*.055,hue,green,.035,glow*.71);
    vertex(x+dx*length*.39-dz*w,y+h*.33,z+dz*length*.39+dx*w,hue,green,.036,glow);
    vertex(x+dx*length,y+h,z+dz*length,hue+.084,green+.098,.04,glow);
    vertex(x+dx*length*.39+dz*w,y+h*.33+w*.6,z+dz*length*.39-dx*w,hue+.028,green,.028,glow);
    if(far)idx.push(start,start+1,start+2,start,start+2,start+3);
    else{
     vertex(x+dx*length*.48,y+h*.48+.054,z+dz*length*.48,hue+.036,green+.052,.029,glow);
     for(let e=0;e<4;e++)idx.push(start+e,start+((e+1)%4),start+4)
    }
   }
  }
 }
 B.VertexData.ComputeNormals(p,idx,n);
 m.setVerticesData('position',new Float32Array(p));m.setVerticesData('normal',new Float32Array(n));
 m.setVerticesData('color',new Float32Array(c));m.setIndices(idx);m.refreshBoundingInfo()
}
