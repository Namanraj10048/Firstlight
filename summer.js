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
   let t=j/4,b=w*Math.sin(.15+t*2.98),u=x+l*t*Math.cos(a),v=z+l*t*Math.sin(a),Y=y+h*t+curve*Math.sin(Math.PI*t);
   for(let i=-1;i<=1;i++){
    const q=point(u+i*b*Math.sin(a),Y+(i===0?b*.36:0),v-i*b*Math.cos(a),c,.42+t*.72+(i===0?.17:0));
    if(i>-1&&j)quad(q-4,q-1,q,q-3)
   }
  }
 }
 for(let [x,y,z,a,k] of planting.Turnip){
  if(x>0){
   const H=(1.15+rand()*.34)*(x<5?.74:1);
   shape(x,y,z,.024,H,green,[1,.84,.2],6);
   for(let j=0;j<8;j++)leaf(x,y+H*(.1+j*.103),z,a+j*2.94,.29+rand()*.17,.08+j*.032,.065,[.12,.42+rand()*.19,.023],.18);
   for(let d of [-1,1]){
    let u=x+d*.045,v=y+H*(d===1?.52:.32);
    shape(u,v,z,.067,.32,gold,[.1,.87,1,1,.91,.69,.01],10,d*.12);
    leaf(u,v,z,d>0?0:Math.PI,.2,.24,.052,green,.02)
   }
   for(let j=-1;j<=1;j++)leaf(x,y+H-.03,z,a,j*.08,.16,.012,gold,.016)
  }else{
   for(let j=0;j<13;j++)leaf(x,y,z,j*2.4+a,.16+rand()*.14,.1+rand()*.23,.083,[.054,.27+rand()*.18,.035],.105)
   for(let j=0;j<7;j++){
    let b=a+j*2.4,u=x+.215*Math.cos(b),v=z+.215*Math.sin(b),h=.21+rand()*.18;
    // Preserve the original random stream for the surrounding garden.
    const R=.063+.007*Math.sin(b*8),H=.154+.013*Math.sin(b*12),lean=.029*Math.cos(b);
    shape(u,h,v,R,H,[.81+.11*Math.sin(b*4),.022,.011],[.04,.46,.75,1,.98,.018],8,lean);
    for(let row=1;row<=3;row++)for(let k=0;k<5;k++){
     const angle=1.2566*k+row*.57,t=.13+.175*row,r=R*[0,.614,.845,1][row];
     const X=u+lean*t+r*Math.cos(angle),Z=v+r*Math.sin(angle),Y=h+t*H;
     const a=point(X-.0035*Math.sin(angle),Y+.004,Z+.0035*Math.cos(angle),[1,.62,.14]);
     point(X+.0035*Math.sin(angle),Y+.004,Z-.0035*Math.cos(angle),[1,.59,.11]);
     point(X,Y-.006,Z,[1,.37,.08]);idx.push(a,a+1,a+2)
    }
    for(let d=0;d<3;d++)leaf(u+lean,h+H*.966,v,b+d*2.1,.067,-.022,.021,green,.017)
   }
  }
 }
 function post(x,z){
  shape(x,0,z,.059,.54,[.46,.211,.072],[1,1,.94,1,.96,.96,.02],9);
  for(let y of [.317,.35])shape(x,y,z,.068,.03,[.74,.48,.19],[.94,1,.94],10)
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
      let a=m*tau/6+j*.48,w=.018*Math.cos(a);
      let q=point(x+(X-x)*f+(i%2?w:0),.34-.33*t*(1-t)+.018*Math.sin(a),z+(Z-z)*f+(i%2?0:w),[.62,.36,.14],m%2?.68:1);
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
function dressTrees(far=false){
 const mesh=lib[far?'DistantTree':'OrchardTree'].meshes[0],p=[...mesh.getVerticesData('position')],n=[...mesh.getVerticesData('normal')],c=[...mesh.getVerticesData('color')],idx=[...mesh.getIndices()];
 const count=p.length/3;
 if(c.length!==4*count)return;
 let seed=7821;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<(far?86:1460);i++){
  const j=Math.floor(r()*count),x=p[j*3],y=p[j*3+1],z=p[j*3+2];
  if(y<1.9||c[j*4+1]<c[j*4]*.86)continue;
  let a=Math.atan2(z,x)+r()*2-1;
  for(let l=0;l<3;l++){
   a+=.75;
   const dx=Math.cos(a),dz=Math.sin(a),w=(far?.14:.085)+r()*.055,h=r()*.53-.31,k=p.length/3;
   for(const [d,b,t] of [[0,0,0],[.126,w,h*.38+.04],[far?.48:.37,0,h],[.126,-w,h*.38+.04]]){
    p.push(x+dx*d-dz*b,y+t,z+dz*d+dx*b);
    n.push(dx*.65,.6+h,dz*.65);
    const v=.68+r()*.62;
    c.push((.089+.124*r())*v,.46*v,.031*v,1)
   }
   idx.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 mesh.setVerticesData('position',p);mesh.setVerticesData('normal',n);mesh.setVerticesData('color',c);mesh.setIndices(idx)
}
