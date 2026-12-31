// M31 · Farm details. Geometry is generated once from a stable seed, never saved.
function garden31(){
 let seed=671;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const parts=[];
 let restoreSeed41;
 for(let layer=0;layer<4;layer++){
  if(layer===3)restoreSeed41=seed;
  const p=[],c=[],idx=[],n=[];
  function point(x,y,z,r,g,b){p.push(x,y,z);c.push(r,g,b,1);return p.length/3-1}
  function tuft(x,z,h){
   const v=.82+rand()*.55;
   for(let j=0;j<5;j++){
    const a=rand()*6.283,u=Math.sin(a),w=Math.cos(a),X=x+u*.088,Z=z+w*.088,H=h*(.5+rand()*.66),l=.022+rand()*.02;
    const start=point(X-w*l,-.01,Z+u*l,.03,.13,.012);
    point(X+w*l,-.01,Z-u*l,.04,.19,.009);
    point(X-w*l*.53+u*H*.19,H*.61,Z+u*l*.53+w*H*.19,.16*v,.49*v,.02);
    point(X+w*l*.53+u*H*.19,H*.61,Z-u*l*.53+w*H*.19,.26*v,.61*v,.027);
    point(X+u*H*.54,H,Z+w*H*.54,.38*v,.78*v,.047);
    idx.push(start,start+2,start+1,start+1,start+2,start+3,start+2,start+4,start+3)
   }
  }
  for(let i=0;i<(layer===3?950:layer?420:790);i++){
   const sign=rand()<.5?1:-1,t=rand(),j=i%6,b=.36*Math.sin(17*t)+rand()*.77;
   let x,z;
   if(j<2){x=sign*(3.18+b*.54);z=1.2+t*7.09}
   if(j===2){x=-9+19*t;z=10.2+sign*(1.53+b*.67)}
   if(j===3){x=-1.62+9.63*t;z=13.65+sign*(1.24+b*.48)}
   if(j===4){x=18+sign*(1.15+b*1.65);z=14+t*8}
   if(j===5){x=-4+sign*(1.7+b*1.46);z=-8+t*5}
   if(Math.abs(x-1)<.91&&z>11||Math.abs(x+4)<1.16&&z<-5||Math.abs(x-18)<1.17&&z>15||Math.abs(x)<1.6&&z<0||Math.abs(x)<2.7&&z<9&&z>0)continue;
   tuft(x,z,.11+rand()*.22+.035*Math.sin(x*6))
  }
  const mesh=new B.Mesh('Meadow verge '+layer,scene),v=new B.VertexData();
  B.VertexData.ComputeNormals(p,idx,n);Object.assign(v,{positions:p,normals:n,colors:c,indices:idx});v.applyToMesh(mesh);mesh.material=mats[8];mesh.hasVertexAlpha=false;mesh.isPickable=false;parts.push(mesh)
 }
 // Keep the original prop locations on all presets, including live switches.
 seed=restoreSeed41;
 let previous41=-2;
 scene.onBeforeRenderObservable.add(()=>{
  const visible=indoors||farm.region?-1:level;
  if(previous41===visible)return;
  previous41=visible;
  parts.forEach((m,i)=>m.setEnabled(visible>=0&&i<=[0,1,3][visible]))
 });
 const w=workshop();
 for(let j=0;j<96;j++){
  const s=j%2?1:-1,z=1+rand()*7,x=s*(2.99+rand()*.64),y=.12+rand()*.21;
  w.blade(x,0,z,1.57,.032,y,.011,'59812b');
  for(let a=0;a<5;a++)w.blade(x+.032,y,z,a*1.257,.069,.023,.032,['fff5be','ffb116','f88c53'][j%3])
 }
 for(let i=0;i<3;i++){
  const [,x,z]=field88(i+1);
  for(let s of [-1,1]){
   for(let k=-1;k<=1;k++){
    const X=x+1.29*k,Z=z+.8*s;
    w.solid(X,0,Z,.108,.52+rand()*.06,.118,k?'844323':'a15b2b',[[0,1],[.9,.96],[1,.85]]);
    for(let j=0;j<2;j++)w.disc(X,.36+.028*j,Z,.148,.024,.148,'d79e53');
    w.disc(X,.52,Z,.094,.025,.094,'d49959')
   }
   for(let k=0;k<3;k++)for(let j=0;j<10;j++){
    const t=j/10,f=v=>.393-.32*v*(1-v),a=k===2?x+s*1.29:x+(k-1+t)*1.29,b=k===2?z-.8+t*1.6:z+s*.8;
    w.beam(a,f(t),b,k===2?a:a+.129,f(t+.1),k===2?b+.16:b,.029,j%2?'ae743a':'eab571')
   }
  }
 }
 for(let k=0;k<155;k++){
  const x=-9+rand()*19,z=10.2+.24*Math.sin(1.3*x)+(rand()<.5?-1:1)*(.8+rand()*.63);
  w.solid(x,.002,z,.03+.11*rand(),.008+rand()*.016,.03+.08*rand(),['bc8854','d69e60','ebbf80'][k%3],[[0,1],[1,.63]],false,rand()*3)
 }
 const mesh=w.finish('Cedar posts and flax rope');mesh.isPickable=false
}
function barn31(w){
 const red=['9c3324','bc4229','ac3825','a53422'],trim='ffdf9e',dark='52302a';
 const beam=(x,y,X,Y,z,h,c)=>w.beam(18+x,y,z,18+X,Y,z,h,c);
 w.box(18,0,21,2.52,2.06,2.34,dark);
 for(let k=-8;k<=8;k++){
  const x=k*.148,H=3.19-.62*Math.abs(x);
  w.box(18+x,0,21,.145,H,2.39,red[(k+8)%4]);
  w.box(18+x+.056,0,19.795,.018,H,.026,'75251d')
 }
 for(const s of [-1,1]){
  for(let k=-7;k<=7;k++)w.box(18+s*1.28,0,21+k*.156,.06,2.36,.151,red[(k+7)%4]);
  for(const h of [.08,1.89,2.32])w.box(18+s*1.325,h,21,.1,.08,2.49,trim);
  for(const z of [19.77,22.23])w.box(18+s*1.26,0,z,.14,2.37,.14,trim);
  for(let j=0;j<5;j++)w.box(18+s*(.06+j*.103),.04,19.758,.098,1.68,.092,j%2?'71321d':'834022');
  for(let j=0;j<2;j++)beam(s*.51,.08+j*1.48,s*.025,1.56-j*1.48,19.68,.048,trim);
  w.box(18+s*.533,0,19.69,.08,1.72,.115,trim);
  w.ball(18+s*.095,.79,19.58,.089,.1,.09,'e8ab40');
  const X=18+s*.91;
  w.box(X,.8,19.717,.51,.65,.13,trim);
  for(const dx of [-1,1])for(const y of [.856,1.136])w.box(X+.11*dx,y,19.64,.185,.243,.038,'ffb53c');
  w.box(X,.768,19.59,.59,.071,.24,dark);w.flowers(X,.82,19.52);
  // Overlapping cedar shakes on paired rafters, with a deep shadow under the eaves.
  for(let k=0;k<7;k++){
   const a=k*.227,b=a+.258;
   for(let j=0;j<11;j++)w.beam(18+s*a,3.34-a*.635,19.59+j*.282,18+s*b,3.34-b*.635,19.59+j*.282,.116,['643729','78482e','633229','865434'][(j*7+k*3)%4],.295)
  }
  for(const z of [19.393,22.61])beam(0,3.36,1.61*s,2.335,z,.137,trim);
  beam(s*.4,2.11,s*1.03,2.47,19.69,.072,trim)
 }
 w.box(18,2.025,19.71,2.64,.103,.15,trim);
 w.box(18,2.22,19.68,.81,.63,.1,trim);w.box(18,2.28,19.604,.68,.51,.08,'452c28');
 for(let k=0;k<5;k++)w.box(18,2.3+k*.096,19.55,.66,.04,.09,'a25b32');
 sunrise53(w,18,2.92,19.52,.56);
 w.box(18,3.34,21,.21,.16,3.27,'542f2a');
 w.box(18,3.4,21.32,.56,.54,.56,'963527');
 for(let k=0;k<4;k++)w.box(18,3.48+k*.09,21.028,.41,.049,.05,trim);
 w.solid(18,3.91,21.32,.85,.42,.85,'265654',[[0,1],[.12,1],[1,.09]]);
 w.disc(18,4.28,21.32,.046,.5,.046,dark);w.ball(18,4.73,21.32,.116,.12,.116,'fcc042');
 w.box(18.175,4.55,21.32,.35,.122,.04,'fcba30')
}

// Work in bind space so the blush and woven highlights follow all existing poses.
function farmer31(){
 for(const part of player.getChildMeshes()){
  if(!['Head','Chest','ArmL','ArmR','ThighL','ThighR'].includes(part.name))continue;
  const p=part.getVerticesData('position'),c=part.getVerticesData('color');
  if(!p||!c||c.length*3!==p.length*4)continue;
  const out=new Float32Array(c);
  for(let i=0,j=0;i<p.length;i+=3,j+=4){
   const x=Math.abs(p[i]),y=p[i+1],z=p[i+2],r=c[j],g=c[j+1],b=c[j+2];
   if(part.name==='Head'){
    if(z>.08&&r>g*1.4&&r>.2&&g>.045){
     const cheek=Math.exp(-((x-.146)**2+(y-.19)**2)*350);
     out[j]=Math.min(1,r*1.07+.17*cheek);out[j+1]=g*(1.03-.26*cheek);out[j+2]=b+.036*cheek
    }else if(g<.035&&r<.15&&y>.27){out[j]+=.021;out[j+1]+=.006}
   }else{
    const light=1+.045*Math.cos(99*y+5*x)+.025*Math.sin(83*z);
    out[j]*=light;out[j+1]*=light;out[j+2]*=light;
    if(part.name==='Chest'&&b>r*1.4){out[j+1]*=1.17;out[j+2]*=1.12}
   }
  }
  part.setVerticesData('color',out)
 }
}

// Regional beds stay outside the construction grid and never enter collision lists.
function countryside32(){
 let seed=329;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const routes=[];
 for(let r=0;r<4;r++){
  const leaves=workshop(),stone=workshop(),glass=workshop();
  function tuft(x,z,h){
   if(trails29.some(t=>t[2]===r&&t[3].some(([a,b])=>Math.hypot(a-x,b-z)<4.15)))return;
   const a=rnd()*6.28;
   for(let j=0;j<5;j++)leaves.blade(x,0,z,a+j*2.4,h*(.41+rnd()),h*(.54+rnd()),h*.17,
    [['719633','aabe45'],['527e5a','94bd57'],['226553','54903e'],['a5ad68','edd386']][r][j%2]);
   if(rnd()<.18)for(let j=0;j<5;j++)leaves.blade(x,h*.98,z,j*1.257,.078,.044,.038,['ffc44b','fa968b','bcabff','fff2c9'][r]);
   if(rnd()<.24)stone.ball(x+.14,0,z,.13+rnd()*.24,.09+rnd()*.09,.21,r===3?'d5ad87':'817d68')
  }
  for(let i=0;i<280;i++){
   const s=i%2?1:-1,u=rnd(),v=rnd();
   if(!r){
    if(i<100)tuft(i%4<2?-19+7*u:26+10*u,10.44+s*(1.47+.61*v),.24);
    else if(i<205){const a=u*6.28;if(Math.abs(Math.sin(a))>.5)tuft(-5.1+(4.65+v)*Math.cos(a),22.7+(3.78+v)*Math.sin(a),.42)}
    else tuft(6+7*u,17.4+s*(1.04+v*.65),.28)
   }else if(r===1)tuft(s*(7.77+.85*v),88+24*u,.28);
   else if(r===2)tuft(s*(2.9+v*4.7),88+34*u,.47);
   else tuft(s*(4+33*u),128.1-v*2.7,.33)
  }
  if(r)for(const x of [-3.65,3.65])for(let z=90;z<=114;z+=8){
   stone.disc(x,0,z,.125,1.17,.125,'70442b');
   stone.disc(x,1.12,z,.34,.09,.34,'b87d37');
   glass.ball(x,1.36,z,.28,.38,.28,'ffe2a2');
   stone.solid(x,1.57,z,.46,.23,.46,['','9f4837','285946','295578'][r],[[0,1],[1,.17]])
  }
  const group=[leaves.finish('Wild banks '+r),stone.finish('Wayside '+r)];
  group[0].material=mats[8];
  if(r){const g=glass.finish('Route lights '+r);g.material=flameMat;group.push(g)}
  for(const m of group){m.layerMask=r?portMask:0x0fffffff;m.isPickable=false;m.freezeWorldMatrix()}
  routes.push(group)
 }
 let last=-2;
 scene.onBeforeRenderObservable.add(()=>{
  const current=indoors?-1:farm.region;
  if(current!==last){routes.forEach((group,i)=>group.forEach(m=>m.setEnabled(i===current)));last=current}
 })
}
