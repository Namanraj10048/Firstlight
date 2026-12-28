// Keep each walker on a continuous loop away from the cafe tables.
const walks81=[
 [-1,4.12,96,4.35,.22],[1,4.34,104,4.38,.23],
 [-1,7.36,101,6.6,.25],[1,7.85,99,6.1,.23],
 [-1,5.36,104.5,4.04,.19],[1,5.5,95.6,3.95,.24]
];
let speaker81=-1,angle81=-1;
function stroll81(i,m,dt,mins){
 const [side,lane,center,len,speed]=walks81[i],p=player.position,q=m.position,h=m.metadata;
 if(by('bubble').hidden)speaker81=-1;
 const speaking=speaker81===i,active=!suspended&&screen==='play',night=mins>=1140||mins<420;
 h.phase??=1.2+i*2.39;h.stride??=0;h.rest??=+night;h.vx??=0;h.vz??=0;
 if(active&&!speaking){h.phase+=dt*speed;h.rest+=(Number(night)-h.rest)*(1-Math.exp(-dt*.36))}
 const t=h.phase;
 let x=side*(lane+.81*Math.cos(t)),z=center+len*Math.sin(t);
 z+=h.rest*(102+i+1.33*Math.sin(t)-z);
 if(!q.z)q.set(x,0,z);
 if(active){
  const blend=1-Math.exp(-dt*7),dx=x-q.x,dz=z-q.z;
  let vx=dx*3,vz=dz*3;
  for(const obj of [p,...people8.filter(b=>b!==m).map(b=>b.position)]){
   const a=q.x-obj.x,b=q.z-obj.z,d=Math.max(.001,Math.hypot(a,b)),limit=obj===p?1.29:.96;
   const strength=Math.max(0,limit+.24-d);
   vx+=strength*(a/d*4.7+b/d*1.35);vz+=strength*(b/d*4.7-a/d*1.35)
  }
  const scale=speaking?0:Math.min(1,1.58/Math.max(.001,Math.hypot(vx,vz)));
  h.vx+=(vx*scale-h.vx)*blend;h.vz+=(vz*scale-h.vz)*blend;
  const nx=q.x+h.vx*dt,nz=q.z+h.vz*dt;
  const pass=(a,b)=>portFree(a,b,1)&&Math.abs(a)<8.75&&Math.hypot(a-p.x,b-p.z)>=Math.min(1,Math.hypot(q.x-p.x,q.z-p.z));
  const beforeX=q.x,beforeZ=q.z;
  if(pass(nx,nz)){q.x=nx;q.z=nz}
  else if(pass(nx,q.z))q.x=nx;else if(pass(q.x,nz))q.z=nz;
  const dist=Math.hypot(q.x-beforeX,q.z-beforeZ);
  h.stride+=dist*5.65;h.walk=((h.walk||0)*(1-blend)+Math.min(1,dist/Math.max(dt,.001)*1.25)*blend);
  if(speaking||Math.hypot(h.vx,h.vz)>.12){
   const yaw=speaking?Math.atan2(p.x-q.x,p.z-q.z):Math.atan2(h.vx,h.vz);
   m.rotation.y+=clamp(shortArc(yaw-m.rotation.y),-1,1)*(1-Math.exp(-dt*5))
  }
 }
 q.y=.016*(h.walk||0)*(1-Math.cos(h.stride*2));
 talkPose8(m,speaking,false);
 h.legs.forEach((n,j)=>n.rotation.x=.34*(h.walk||0)*Math.sin(h.stride+j*Math.PI));
 const pt=points[first8+9+i];pt[1]=q.x;pt[2]=q.z
}
function directions81(){
 // Match the projected positive X road to screen space, including side views.
 const a=Math.round(Math.atan2(camera.position.x-look[0],camera.position.z-look[2])*4/Math.PI);
 const index=(a+8)%8;
 if(index===angle81)return;
 angle81=index;
 const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
 const east=arrows[index],west=arrows[(index+4)%8];
 const labels=index>=3&&index<=5?[east+' East Market','Western Market '+west]:[west+' Western Market','East Market '+east];
 by('roads8').firstChild.nodeValue=labels.join('　 ·　 ');
 for(let j=0;j<2;j++){
  const mat=signList8[j].material,tex=mat.emissiveTexture,c=tex.getContext();
  c.fillStyle=j?'#0d6258':'#ab3818';c.fillRect(10,10,492,96);
  c.fillStyle='#fff6d8';c.font='bold 44px Georgia';c.textAlign='center';
  c.fillText(j?'East Market '+east:west+' Western Market',256,73,467);tex.update()
 }
}
function face81(root,mask,name,variant){
 // Unique silhouettes built on the original articulated neck.
 const w=workshop();
 const [skin,hair,width,height,style]=({
  Jonah:['ae5931','391d10',.402,.478,0],Finn:['bc6539','aba89a',.445,.43,1],
  Arthur:['6c301b','100907',.48,.447,2],Theo:['eaa671','8b330b',.402,.42,3],
  Walter:['a5542b','362222',.391,.505,4],Rowan:['c66a38','48200d',.439,.444,5]
 })[name]||['925438','181625',.466,.454,6];
 const k=width/.44,y=1.301,eyes=y+height*.545;
 const chin=style===2?.84:style===3?.53:.68;
 w.solid(0,y,.023,width,height,.414,skin,[[0,.27],[.065,chin],[.26,.93],[.52,1],[.75,.94],[.89,.76],[1,.28]],true);
 w.disc(0,1.18,0,.224,.22,.215,skin);
 for(const s of [-1,1]){
  w.ball(s*width*.49,eyes-.088,.019,.088,.129,.093,skin);
  w.ball(s*width*.52,eyes-.063,.043,.04,.076,.054,'a6472a');
  const ex=s*(style===4?.083:.097)*k;
  w.ball(ex,eyes-.037,.196,.083,.077,.043,'fff6dc');
  w.ball(ex,eyes-.03,.213,.049,.062,.028,style===0?'07515a':'47261a');
  w.ball(ex,eyes-.025,.225,.032,.048,.017,'10080a');
  w.ball(ex-.008,eyes+.004,.235,.014,.014,.009,'ffffff');
  // Smooth arched brows taper at both ends.
  const brow=[];
  for(let j=0;j<=28;j++){
   const u=j/14-1,r=.001+.012*Math.sqrt(1-u*u);
   brow.push([ex+s*u*.065,eyes+.05+.016*(1-u*u)+u*(style===2?.011:-.006),.192-.026*u,r*(style===2?1.24:.85),r])
  }
  w.form(brow,hair,true,.91,36,q=>{const [y,z,x]=q;q[0]=x;q[1]=y;q[2]=z});
  if(style===4||style===0){
   const c=style===4?'ac6515':'162735';
   for(let j=0;j<28;j++){const a=2*Math.PI*j/28;w.ball(ex+.074*Math.sin(a),eyes+.064*Math.cos(a),.235,.02,.018,.014,c)}
   w.box(s*.166,eyes,.11,.014,.014,.243,c);w.box(0,eyes,.237,.048,.013,.014,c)
  }
  if(style===3)for(let j=0;j<4;j++)w.ball(s*(.096+.014*j),eyes-.069+.012*(j%2),.207-.006*j,.012,.01,.012,hair)
 }
 w.ball(0,eyes-.077,.208,style===2?.11:.075,style===4?.105:.079,style===1?.094:.072,skin);
 const mouth=eyes-.125;
 for(let j=-6;j<=6;j++)w.ball(j*.009,mouth+.00046*j*j,.214,.015,.012,.013,'491818');
 if(style===1||style===5||style===2){
  if(style!==2)for(let j=-7;j<=7;j++)w.ball(.021*j,y-.033+.0013*j*j,.136-.0012*j*j,.102,.111,.115,hair);
  for(const s of [-1,1]){
   const curl=[];
   for(let j=0;j<=32;j++){
    const t=j/32,r=.002+.017*Math.pow(Math.sin(t*Math.PI),.6);
    curl.push([s*(t*.117-.003),mouth+.036-.029*t*t+.009*Math.pow(t,7),.222-.036*t*t,r,r*1.16])
   }
   w.form(curl,hair,true,.88,38,(q,a,j)=>{const [y,z,x]=q;q[0]=x;q[1]=y;q[2]=z;return 1+.12*Math.sin(a*6+j*.31)})
  }
 }
 const top=y+height;
 w.ball(0,eyes-.027,-.083,width*1.12,height*.61,.36,hair);
 if(style===0||style===3||style===4||style===6){
  for(let j=-5;j<=5;j++){
   const u=j*.036;
   w.ball(u,top-.126+.033*Math.sin(j*3),.043,.13,style===0?.202:style===3?.144:.114,.263,hair)
  }
  if(style===6)for(let j=-3;j<=3;j++)w.ball(j*.055,top-.14+.024*Math.cos(j),.13,.143,.17,.152,hair);
  if(style===3)for(let j=0;j<6;j++)w.ball(.12-j*.044,top-.148+.013*j,.169,.107,.115,.106,hair);
  if(style===4)for(const s of [-1,1])w.ball(s*.187,eyes,-.027,.062,.157,.171,'aaa79a')
 }else{
  const cap=style===1?'09406d':style===2?'251e26':'ac1209';
  w.ball(0,top-.152,0,width*1.26,.225,.509,cap);
  w.disc(0,top-.13,.006,width*1.24,.068,.509,style===1?'fbeabb':cap);
  if(style!==2)w.disc(0,top-.134,.198,.464,.034,.265,cap);
  if(style===1)w.ball(0,top-.127,.259,.071,.071,.038,'ffa911');
  if(style===2)for(const s of [-1,1]){w.disc(s*.102,top-.124,.235,.151,.091,.12,'62330c');w.ball(s*.102,top-.13,.276,.105,.097,.071,'055973')}
 }
 // Catchlights and a fine lid, formed on the same neck as the eyes.
 for(const s of [-1,1]){
  const x=s*(style===4?.083:.097)*k;
  w.ball(x+.008,eyes-.012,.239,.009,.009,.005,'ffe4b9');
  for(let j=-3;j<3;j++){
   const f=q=>eyes+.036-.00238*q*q;
   w.beam(x+j*.014,f(j),.216,x+(j+1)*.014,f(j+1),.216,.005,hair)
  }
 }
 if([1,2,5].includes(style)){
  const brim=style===2?.256:.332;
  for(let j=-7;j<=7;j++){
   const x=j*.025,z=brim-.057*(j/7)**2;
   w.beam(x,top-.118,z,x+.015,top-.117,z-.0008*j,.004,style===5?'ffc475':'efdeaa')
  }
  w.disc(0,top+.056,0,.065,.026,.065,style===5?'842415':'be8828');
  for(const s of [-1,1]){
   w.form([[eyes-.071,s*width*.474,.088,.006,.012],[eyes-.015,s*width*.47,.082,.026,.032],[top-.11,s*width*.436,.065,.043,.056],[top-.058,s*width*.36,.05,.032,.04]],hair,false,.84,16)
  }
 }
 root.metadata.skin455=skin;
 const face=w.finish(name+' portrait');face.layerMask=mask;face.parent=root;
 face.computeWorldMatrix(true);face.setParent(root.metadata.neck)
}

const tag81=[26,18,15,30,14,14,6];
let fitting81=null;
function fittingRoom81(i){
 const pet=i===4||i===5,source=pet?companions[i-4].root:player;
 const bit=1<<i,owned=!!(farm.apparel&bit),using=!!(farm.equipped&bit);
 const price=price8(tag81[i]),canBuy=owned||farm.coins>=price;
 const model=source.clone('Fitting',null,false);
 model.setEnabled(true);model.position.set(60,0,0);model.rotationQuaternion=null;model.rotation.setAll(0);
 const original=source.getDescendants(),copy=model.getDescendants();
 copy.forEach((m,j)=>{
  const part=original[j];
  if(costume8.includes(part)||part===heldTool||part.name==='Procession lantern')m.setEnabled(false);
  if(m.getTotalVertices?.())m.layerMask=0x40000000
 });
 const stage=workshop();
 stage.box(60,-.3,0,18,.29,14,'216361');
 stage.box(60,-.4,-2,18,10,.1,'123d43');
 for(let j=-12;j<=12;j++){
  stage.box(60+j*.54,0,-1.9,.025,7,.03,'376460');
  stage.ball(60+j*.47,2.7+.38*Math.cos(j*.77),-1.73,.09,.09,.09,stage.gold)
 }
 stage.disc(60,-.035,0,1.84,.05,1.84,'ffba40');
 stage.disc(60,.014,0,1.77,.012,1.77,'b53d32');
 stage.disc(60,.027,0,1.64,.011,1.64,'85211e');
 const platform=stage.finish('Mirror stage');platform.layerMask=0x40000000;
 fitting81={model,platform,i,pet,yaw:pet?-.47:.12,show:true,wear:[],original,copy};
 function update(){
  const f=fitting81;
  const bits=farm.equipped^(f.show?bit:0);
  for(const m of f.wear)m.dispose();
  f.wear.length=0;
  clothing81(bits,model,pet?i:-1,f.wear);
  const hat=copy[original.findIndex(m=>m.name==='Harvest hat')];
  if(hat)hat.setEnabled(!(bits&2));
  by('compare81').textContent=f.show?'Show current look':'Show preview';
  by('compare81').setAttribute('aria-pressed',String(f.show));
  by('apply81').disabled=!canBuy||!f.show;
  by('mirrorState').textContent=(f.show?'PREVIEW':'CURRENT')+'   /   '+(pet?companions[i-4].name:'You')
 }
 const finish=()=>{openMenu('play');counter8()};
 panel('FITTING ROOM   /   '+farm.coins+' COINS',wear8[i],owned?'You own this item.':canBuy?'Try it on before buying.':'You need '+(price-farm.coins)+' more coins.',[
  ['Show current look',()=>{},'compare81'],
  [owned?using?'Remove':'Wear':'Buy & wear · '+price+' coins',()=>{},'apply81']
 ]);
 const el=by('counter');
 const rotate=document.createElement('div');rotate.className='spin81';
 rotate.innerHTML='<button aria-label="Rotate left">↶</button><span>Rotate</span><button aria-label="Rotate right">↷</button>';
 rotate.firstChild.onclick=()=>fitting81.yaw-=Math.PI/4;
 rotate.lastChild.onclick=()=>fitting81.yaw+=Math.PI/4;
 by('compare81').before(rotate);
 by('mirrorState').hidden=false;by('layer').classList.add('mirror81');
 by('compare81').onclick=()=>{fitting81.show=!fitting81.show;update()};
 by('apply81').onclick=()=>{
  if(!fitting81?.show||!owned&&farm.coins<price)return;
  if(!owned){farm.coins-=price;farm.apparel|=bit}
  farm.equipped^=bit;dress8();task();save();finish()
 };
 el.lastElementChild.onclick=finish;
 update()
}
function clearMirror81(){
 if(!fitting81)return;
 fitting81.model.dispose();fitting81.platform.dispose();fitting81=null;
 by('mirrorState').hidden=true;by('layer').classList.remove('mirror81')
}
function mirror81(){
 const f=fitting81,ratio=innerWidth/innerHeight,phone=innerWidth<=740;
 const height=f.pet?.46:.94,dist=(f.pet?1.68:2.61)*(phone?2.03:1);
 const side=phone?0:dist*.45*(Math.min(innerWidth*.43,390)+innerWidth*.07)/innerHeight;
 const y=height-(phone?dist*.45*.48:0);
 f.model.position.y=.042;f.model.rotation.y=f.yaw+.055*Math.sin(performance.now()*.0016);
 camera.position.set(60+side,y+.24,dist);camera.setTarget(new V(60+side,y,0))
}
const gates81=[];
function facade81(w,i,[title,,s,z]){
 const trim=['df3619','234778','9f1765','ce3443','00877b','253999','ef285c','0074bb'][i];
 const plaster=['ffcd65','ffe2ac','ffbda4','ff966c','94e7c5','f9d690','ffb6ba','8dcfff'][i];
 const oak='582317',gold='ffb427',ivory='fff2bd';
 const box=(u,y,v,d,h,b,c)=>w.box(s*(10-u),y,z+v,d,h,b,c);
 box(-2.24,0,0,3.54,4.89,4.27,plaster);
 box(-.23,0,0,.06,2.6,1.6,'20131b');
 box(-.22,2.45,0,.46,2.45,4.27,plaster);
 for(const a of [-1,1]){
  box(-.23,0,a*1.46,.48,2.5,1.34,plaster);
  box(.02,0,a*1.47,.19,.39,1.36,'a14e28');
  box(.06,0,a*2.075,.22,4.8,.16,oak);
  box(.1,0,a*.823,.27,2.52,.17,oak);
  box(.225,.12,a*.77,.04,2.17,.044,gold);
  for(const y of [.74,3.22]){
   const v=a*(y>3?1:1.44);
   box(.07,y,v,.17,1.3,.93,oak);
   box(.16,y+.081,v,.06,1.14,.78,y>3?'43afd0':'ffb93a');
   box(.21,y+.06,v,.09,1.18,.066,ivory);
   for(const j of [.46,.88])box(.21,y+j,v,.09,.063,.8,ivory);
   box(.21,y-.056,v,.35,.12,1.06,ivory);
   if(y>3)for(const j of [-1,1])box(.075,y,v+j*.62,.15,1.3,.28,trim);
   else{
    box(.31,.5,v,.38,.24,.99,trim);
    w.flowers(s*9.65,.71,z+v)
   }
  }
 }
 for(const y of [2.63,4.72])box(-2,y,0,4.43,.17,4.56,oak);
 for(let j=0;j<9;j++){
  box(-2,4.89+j*.165,0,4.84-j*.49,.178,4.83,j%2?'a82a16':'d6471c');
  for(let a of [-1,1])box(-2,4.9+j*.165,2.38*a,4.8-j*.49,.18,.13,trim)
 }
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   for(let j=0;j<6;j++)box(.165,3.31+j*.195,a+b*.62,.079,.085,.25,oak)
  }
  box(.167,4.537,a,.321,.084,1.609,ivory);
  box(.113,3.058,a*1.823,.131,1.607,.134,oak);
  w.beam(s*9.904,3.91,z+a*1.785,s*9.904,4.671,z+a*1.159,.083,oak);
  for(let j=-3;j<=3;j++)box(.51,.525,a*1.44+j*.135,.037,.193,.114,j%2?oak:trim);
  if(a===1)for(let j=0;j<3;j++)box(.119+j*.039,4.818+j*.041,0,.251,.051,4.511,j===1?gold:oak)
 }
 box(-3,5.26,1.42,.54,1.15,.51,oak);box(-3,6.41,1.42,.68,.16,.64,ivory);
 for(let j=-5;j<=5;j++){
  const v=j*.39,c=j%2?trim:ivory;
  for(let k=0;k<4;k++)box(.18+k*.28,2.83-.087*k,v,.3,.14,.393,c);
  w.ball(s*8.89,2.37,z+v,.15,.32,.39,c)
 }
 box(.16,.005,0,.91,.09,1.79,'eead63');
 box(.06,2.26,0,.26,.26,1.53,trim);
 for(let j=-3;j<=3;j++)box(.208,2.3,j*.18,.04,.15,.105,gold);
 const leaf=workshop();
 for(let j=0;j<8;j++)leaf.box(0,.1,.095+j*.185,.115,2.16,.18,j%2?'8a3918':'a84c1b');
 for(const y of [.24,1.12]){
  leaf.box(-s*.069,y,.74,.072,.76,1.24,oak);
  leaf.box(-s*.11,y+.065,.74,.04,.63,1.1,trim);
  leaf.box(-s*.13,y+.22,.74,.035,.31,.78,'e8962d')
 }
 for(const y of [.2,1.99])leaf.box(-s*.105,y,.26,.11,.097,.51,'242338');
 leaf.ball(-s*.177,.94,1.275,.16,.16,.16,gold);
 const door=leaf.finish(title+' gate');door.layerMask=portMask;door.position.set(s*9.94,0,z-.74);
 layers8.push(door);gates81.push(door);
 sign8(title,s*8.78,3.03,z,2.92,trim,portMask);
 if(i)return;
 // Stone setts on both shopping lanes and a tiled clock surround.
 for(const side of [-1,1])for(let j=0;j<36;j++)for(let k=0;k<6;k++){
  const x=side*(2.29+k*1.09+(j%2)*.38),v=87.49+j*.74;
  if(Math.hypot(x,v-101)<3.45)continue;
  w.box(x,.002,v,1.064,.009,.714,['edb173','e4a36a','f7bd7e','efac6e','f5bc81'][(k*7+j*j+3*j)%5])
 }
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  w.box(1.32*Math.sin(a),8.03+1.32*Math.cos(a),113.82,.095,.14,.07,'522510')
 }
 for(const y of [1,5.88,9.92])w.box(0,y,116,5.44,.19,4.39,trim);
 for(const x of [-2.19,2.19])w.box(x,0,113.94,.26,9.92,.26,ivory);
 for(let j=0;j<6;j++)w.disc(0,11+j*.32,116,5.48-j*.85,.34,5.48-j*.85,'b51d17');
 w.ball(0,12.88,116,.52,.53,.52,gold);
 for(const a of [-1,1])for(let j=0;j<32;j++){
  w.box(a*1.71,.014,87.4+j*.8,.19,.021,.77,j%2?'df6941':ivory);
  w.box(a*8.94,.015,87.4+j*.8,.32,.019,.77,j%2?'d95d34':'ffcb6b')
 }
 for(let j=0;j<52;j++){
  const t=j*Math.PI/26;
  w.disc(2.81*Math.sin(t),.019,101+2.81*Math.cos(t),.326,.028,.326,j%2?'04859a':'ffb12c')
 }
}
function decorate81(w,i,c){
 for(const a of [-1,1]){
  w.box(a*1.38,.17,-.55,.092,.72,.06,'ffb127');
  w.box(a*1.26,1.02,-.94,.67,.06,.46,'ffca60');
  for(let k=0;k<3;k++){
   const x=a*1.26+.18*(k-1);
   if(i===6)w.flowers(x,1.08,-.94);
   else w.ball(x,1.08,-.94,.204,i===0?.127:.22,.242,[c,'f98920','25b5ae'][k])
  }
  w.box(a*1.22,2.64,-2.42,.04,.83,.04,w.gold);
  w.ball(a*1.22,2.37,-2.42,.39,.46,.39,'ffbf39');
  w.disc(a*1.22,2.7,-2.42,.45,.08,.45,c)
 }
 w.disc(0,.055,.88,3.34,.009,2.11,'ffba48');
 w.disc(0,.065,.88,3.19,.009,1.97,c)
}
