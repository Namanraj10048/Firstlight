// Shoreline entry is an action, exiting only requires walking.
function shore8(){
 const p=player.position;
 if(indoors||farm.region||inWater())return false;
 const r=Math.hypot((p.x+5.1)/4.5,(p.z-22.7)/3.65);
 return r<=1.23
}
function swim8(){
 const enter=boatRide=>{
  if(!shore8())return;
  const p=player.position;
  ride=boatRide?'boat':'';jumping=0;
  p.x=-5.1+(p.x+5.1)*.78;p.z=22.7+(p.z-22.7)*.78;
  splash(p,'85d8ea');soundCue(410);prompt()
 };
 if(bought(6)||nearest()===townBase+10)farmPanel('Lantern Pond','Walk back onto the bank to leave the water.',[
  ['Swim',()=>enter(false),'swimNow'],
  ...(bought(6)?[['Launch boat',()=>enter(true),'launchBoat']]:[]),
  ['Skip stones',()=>townTalk(10),'stones8']
 ]);else enter(false)
}
function callHorse(){
 if(indoors||!by('bubble').hidden||inWater())return;
 if(!bought(5))return hintLife('Riding horse · F → Farm improvements');
 mount('horse')
}
function picnic8(){
 farm.rolls--;energy=Math.min(100,energy+20);
 companions.forEach((d,i)=>{if(!resting(i))earnBond(i,3)});markLife(8);restView('A picnic together')
}
function guideRow(){
 if(farm.region)return;
 focusRoad=townBase+4;hintLife('Follow the compass to Lantern Row. The pond is beside the noticeboard.')
}
by('fieldNotes8').onclick=()=>{openMenu('play');notesMenu()};
by('visits8').onclick=()=>{openMenu('play');neighbours()};

const shops8=[
 ['Bakery','Rosie',-1,93,'c45338'],['Forge','Arthur',-1,99,'525366'],['Tailor','Eleanor',-1,106,'893f72'],['Rose House','Mae',-1,112,'ab5635'],
 ['Pet supplies','Theo',1,93,'297568'],['Market office','Walter',1,99,'32577e'],['Flower stall','Lily',1,106,'be5269'],['Blue House','Jonah',1,112,'39789c']
];
const locals8=['Mae','Jonah','Kit','June','Pearl','Finn'];
const tales8=['The shutters on Rose House are my favourite colour.','I carved the sign at the crossroads. It used to point both ways at once.','I counted every lantern on the way here. Then I lost count.','Have you seen the little clock hand move?','On Azure Coast we find tiny crabs in the tide pools. Follow the blue road beyond Martha.','See my shell clasp? My daughter found it under the pier at Azure Coast.'];
const marketDefaults=()=>({slot8:0,...Object.fromEntries(Array.from({length:18},(_,i)=>["pine"+i,0])),shop:0,apparel:0,equipped:0,wishDay:0,luckEnd:0,orders8:0,orderDay:0,met8:0});
function validMarket(f,t){
 return f.slot8<=5&&!(f.projects&16)&&f.shop<=8&&(!f.shop||f.region===1)&&f.apparel<128&&!(f.equipped&~f.apparel)&&f.luckEnd<=t+360*GAME_MINUTE+1&&f.met8<64
}
const price8=n=>farm.luckEnd>clock.elapsed?Math.max(1,Math.floor(.85*n)):n;
const signList8=[],layers8=[],inside8=[],people8=[],hands8=[],costume8=[];
let first8,coin8,toss8,shopkeeper8;
function locations8(){
 first8=points.length;
 for(const [name,,s,z] of shops8)points.push([name,s*9.64,z,1.93,'Visit '+name]);
 points.push(['Fountain',0,101,3.78,'Make a free wish']);
 for(const name of locals8)points.push([name,0,0,1.59,'Talk to '+name]);
 treeStart8=points.length;
 for(const [x,z] of portObstacles(2))points.push(['Pine',x,z,1.97,'Chop tree'])
}
function nearest8(){
 let chosen=-1,min=1;
 for(let i=roadStart+3;i<treeStart8;i++){
  const f=distanceTo(i)/points[i][3];
  if(f<min){min=f;chosen=i}
 }
 return chosen
}
function sign8(label,x,y,z,width,color,mask=0x0fffffff){
 const m=B.MeshBuilder.CreatePlane(label,{width,height:width*.226,sideOrientation:B.Mesh.DOUBLESIDE},scene);
 const tex=new B.DynamicTexture(label,{width:512,height:116},scene,false);
 const c=tex.getContext();c.fillStyle='#'+color;c.fillRect(0,0,512,116);
 c.strokeStyle='#f8d493';c.lineWidth=5;c.strokeRect(7,7,498,102);
 c.font='bold 45px Georgia';c.fillStyle='#fff3cc';c.textAlign='center';c.fillText(label,256,73,468);tex.update();
 const mat=new B.StandardMaterial(label,scene);mat.disableLighting=true;mat.emissiveTexture=tex;mat.backFaceCulling=false;
 m.material=mat;m.position.set(x,y,z);m.billboardMode=B.Mesh.BILLBOARDMODE_Y;m.layerMask=mask;
 if(mask===portMask)layers8.push(m);else signList8.push(m);return m
}
function crossroads8(){
 const w=workshop();
 w.box(.68,1.46,12.29,.1,.41,.1,w.timber);
 sign8('← Western Market',.68,2.73,12.29,2.65,'993f2c');
 sign8('East Market →',.68,2.1,12.29,2.53,'22574e');
 sign8('Western Market',-19,3.15,10.26,3.58,'973b29');
 sign8('Azure Coast',23.64,3.09,15.23,2.84,'24617c');
 sign8('Whispering Woods',36.9,3.16,12.46,3.25,'235949');
 sign8('Lantern Row',4,2.36,23,2.52,'2b5b4d');
 for(let j=0;j<12;j++)for(const s of [-1,1]){
  const x=-12-j*.94,z=10.27+s*(5.8+.35*Math.sin(j));
  w.ball(x,0,z,1.64,1.12,1.64,j%2?'638e45':'568340');
  if(j%3===1){w.disc(x,0,z,.41,2.16,.41,w.oak);w.ball(x,1.36,z,3,2.9,3,'649540')}
 }
 for(let j=0;j<6;j++)w.ball(-26,0,6+j*1.63,3,4,3,'679440');
 w.finish('West hedgerow')
}
// Each resident has an independent hierarchy. Geometry is shared until a tint or gesture changes it.
function model8(name,source,color,mask,variant){
 const base=lib[source].root,r=base.clone(name,null,false);
 r.setEnabled(true);r.position.setAll(0);r.rotationQuaternion=null;r.rotation.setAll(0);
 const nodes=base.getDescendants(),copy=r.getDescendants();
 const ink=B.Color3.FromHexString('#'+color);
 for(let j=0;j<copy.length;j++){
  const m=copy[j];m.name=nodes[j].name;
  if(!m.getTotalVertices?.())continue;
  m.layerMask=mask;
  if(/^(Hammer|Rule and pocket|Pencil)/.test(m.name)&&!['Rowan','Arthur'].includes(name))m.setEnabled(false);
  if(m.name==='Gilt spectacles'&&variant%2)m.setEnabled(false);
  if(m.name==='Beard'&&[1,4,10].includes(variant))m.scaling.scaleInPlace(.72);
  if(/^(Leather apron_primitive0|Sleeves|Rosehip shawl|Dress|Chest|ArmR|ArmL|Work trousers|Curls|Silver hair|Beard)/.test(m.name)){
   const buf=m.getVerticesData('color')?.slice();if(!buf)continue;
   const hair=/hair|Curls|Beard/.test(m.name);
   const col=hair?B.Color3.FromHexString(['#69381c','#241b26','#885037','#482725','#b88b58'][variant%5]):ink;
   for(let k=0;k<buf.length;k+=4){
    if(source==='Pip'&&buf[k]>buf[k+1]*1.9&&buf[k]>.29)continue;
    const light=Math.min(1,(buf[k]+buf[k+1]+buf[k+2])*.58+.24);
    buf[k]=col.r*light;buf[k+1]=col.g*light;buf[k+2]=col.b*light
   }
   m.makeGeometryUnique();m.setVerticesData('color',buf)
  }
 }
 const head=copy.find(m=>m.name===(source==='Pip'?'Head':source));
 const neck=copy.find(m=>m.name===head.name+' gesture')||joint(head);
 if(name==='Rowan'||variant===4||variant===5||name==='Walter'||name==='Rosie'){
  const w=workshop(),cap=name==='Rowan'?'b32d22':variant===5?'255778':name==='Walter'?w.pine:w.cream;
  const top=Math.max(...r.getChildMeshes().filter(m=>m.isEnabled()).map(m=>{m.computeWorldMatrix(true);return m.getBoundingInfo().boundingBox.maximumWorld.y}))/r.scaling.y;
  w.disc(0,top-.147,.052,.71,.048,.73,cap);
  w.ball(0,top-.154,0,.65,.236,.618,cap);
  w.disc(0,top-.12,0,.659,.051,.634,name==='Rowan'?'802323':w.gold);
  const hat=w.finish(name+' hat');hat.layerMask=mask;hat.parent=r;hat.computeWorldMatrix(true);hat.setParent(neck)
 }
 const arm=copy.find(m=>m.name==='Folded arms');
 let gesture=()=>{};
 if(arm){
  arm.makeGeometryUnique();
  const outer=bend(arm,[-.305,.932,.174],i=>i<240||i>=596?0:smoothWeight((Math.floor((i-240)/16)-2)/3));
  gesture=(w,beat)=>outer(0,-.78*w,w*(.15+.29*beat))
 }else if(source==='Pip'){
  const a=copy.find(m=>m.name==='ArmL gesture');if(a)gesture=(w,b)=>a.rotation.x=-w*(.85+b*.3)
 }else{
  const a=copy.find(m=>m.name==='Packet hinge');if(a)gesture=(w,b)=>a.rotation.x=-w*(.14+b*.08)
 }
 r.metadata={neck,gesture,legs:copy.filter(m=>/^Thigh[RL]$/.test(m.name))};
 return r
}
function resident8(name,i,c,mask){
 const src=[0,4,6,8,9,12].includes(i)?'Martha':[2,3].includes(i)?'Pip':'Elias';
 const m=model8(name,src,c,mask,i);m.scaling.scaleInPlace([.92,.95,.83,.92,1.03,1.02,.94,1.03,.98,1,.92,.96,1,.98][i]);
 if(i===4||i===5){
  const w=workshop();for(let j=0;j<3;j++)w.disc(0,.72+j*.075,0,.62,.033,.51,w.cream);
  w.ball(0,1.01,.29,.103,.105,.043,w.gold);
  const pin=w.finish('Harbour stripes');pin.parent=m;pin.layerMask=mask
 }
 return m
}
function talkPose8(m,on,moving){
 const t=gameTime;
 m.metadata.neck.rotation.x=on?.1*Math.sin(t*4):.026*Math.sin(t*2);
 if(on||m.metadata.speaking)m.metadata.gesture(on?.72:0,Math.sin(t*5));
 m.metadata.speaking=on;
 m.metadata.legs.forEach((n,i)=>n.rotation.x=moving?.34*Math.sin(t*6+i*Math.PI):0)
}
function disposeSquare(){
 forest8.length=0;for(const m of layers8)m.dispose(false,!!m.material?.emissiveTexture);
 layers8.length=people8.length=hands8.length=0;coin8=toss8=null;
 for(const m of inside8)m.dispose();inside8.length=0
}
function square8(w){
 for(const [i,[title,,s,z,c]] of shops8.entries()){
  const x=s*9.94;
  w.box(x,0,z,.21,2.05,1.43,w.timber);w.box(x-s*.14,.09,z,.12,1.88,1.19,c);
  w.ball(x-s*.23,.9,z+.38,.12,.12,.12,w.gold);
  for(const k of [-1,1]){
   w.box(x-s*.23,.69,z+k*1.45,.18,1.21,.85,'ffcf74');
   w.box(x-s*.33,1.22,z+k*1.45,.12,.08,.9,w.timber);
   w.flowers(x-s*.67,0,z+k*1.59)
  }
  sign8(title,s*9.22,2.73,z,2.97,c,portMask)
 }
 for(const x of [-6,6])for(const z of [90,110]){
  w.disc(x,0,z,1.32,.73,1.32,w.timber);w.disc(x,.73,z,1.37,.08,1.37,w.cream);
  w.disc(x,.79,z,.07,1.69,.07,w.timber);
  for(let j=0;j<6;j++)w.disc(x,2.43+j*.075,z,2.48-j*.37,.09,2.48-j*.37,j%2?w.cream:w.red);
  for(const a of [-1,1])w.disc(x+a*.94,0,z,.48,.48,.48,w.oak)
 }
 for(const [j,len] of [1,1.43].entries()){
  const h=workshop();h.box(0,-.08,0,j?.073:.12,len,.06,w.dark);
  const m=h.finish('Clock hand');m.layerMask=portMask;m.position.set(0,8.1,113.74-j*.08);hands8.push(m);layers8.push(m)
 }
 const t=workshop();t.disc(0,0,0,.28,.08,.28,w.gold);coin8=t.finish('Wishing token');coin8.layerMask=portMask;coin8.setEnabled(false);layers8.push(coin8);
 locals8.forEach((name,i)=>{
  const m=resident8(name,i,[w.red,w.pine,'bd6791',w.gold,'298bc6','2264a8'][i],portMask);
  people8.push(m);layers8.push(m)
 })
}
function squareTick(dt){
 for(const m of signList8){
  const dx=camera.position.x-m.position.x,dz=camera.position.z-m.position.z;
  m.isVisible=!indoors&&Math.hypot(dx,dz)>4.4&&(!playing||Math.hypot(player.position.x-m.position.x,player.position.z-m.position.z)>3.4)
 }
 if(!playing)return;
 const p=player.position,active=screen==='play'&&!indoors&&by('bubble').hidden&&by('lens').hidden;
 by('roads8').hidden=!active||farm.region!==0||Math.abs(p.x)>3.1||Math.abs(p.z-10.25)>1.68;
 by('luck8').hidden=!active||farm.luckEnd<=clock.elapsed;
 if(!by('luck8').hidden)by('luck8').textContent='15% off · '+dueIn('luckEnd')+' min';
 if(indoors&&farm.shop&&shopkeeper8)talkPose8(shopkeeper8,screen==='counter',false);
 if(!by('roads8').hidden){
  const direction=Math.cos(look[3])<0?'← East Market　 ·　 Western Market →':'← Western Market　 ·　 East Market →';
  if(by('roads8').firstChild.nodeValue!==direction)by('roads8').firstChild.nodeValue=direction
 }
 if(farm.region!==1||indoors)return;
 const mins=clock.read().minute;
 hands8.forEach((m,i)=>m.rotation.z=-2*Math.PI*mins/(i?60:720));
 for(const [i,m] of people8.entries()){
  const s=i%2?1:-1,t=gameTime*.19+i*2.1;
  const evening=mins>=1140||mins<420;
  const z=evening?109+i*.69:100+7.6*Math.sin(t),x=s*(evening?3.8+i*.84:5.93+1.7*Math.cos(t));
  if(!m.position.z||active&&V.Distance(m.position,p)>1.85){
   const a=m.position.z?Math.min(1,dt*2):1;
   m.position.x+=(x-m.position.x)*a;m.position.z+=(z-m.position.z)*a;
   m.position.y=evening?0:.035*Math.abs(Math.sin(gameTime*5+i));m.rotation.y=evening?Math.PI:Math.atan2(-s*1.7*Math.sin(t),7.6*Math.cos(t));
  }else if(V.Distance(m.position,p)<1.85)m.rotation.y=Math.atan2(p.x-m.position.x,p.z-m.position.z);
  talkPose8(m,V.Distance(m.position,p)<1.85&&!by('bubble').hidden,!evening&&active&&V.Distance(m.position,p)>1.85);
  const pt=points[first8+9+i];pt[1]=m.position.x;pt[2]=m.position.z
 }
 if(toss8){
  const k=Math.min(1,toss8.t+=dt*.82);
  coin8.setEnabled(true);coin8.rotation.x=k*14;
  coin8.position.set(toss8.x*(1-k*.62),1.2+2*Math.sin(Math.PI*k),101+(toss8.z-101)*(1-k*.62));
  if(k>=1){coin8.setEnabled(false);toss8=null;soundCue(790);hintLife(farm.luckEnd>clock.elapsed?'A golden ripple! 15% off for six game hours.':'The water settles. Make another free wish tomorrow.')}
 }
}

function shopFree8(x,z){return Math.abs(x)<3.94&&z>-.29&&z<2.83&&Math.hypot(Math.abs(x)-2.1,z-.25)>.52}
function insideShop(){
 for(const m of inside8)m.dispose();inside8.length=0;
 if(!farm.shop||!playing)return;
 const i=farm.shop-1,[title,name,,,c]=shops8[i],w=workshop(),mask=0x40000000;
 camera.layerMask=mask;for(const m of player.getChildMeshes())m.layerMask|=mask;
 w.box(0,-.21,0,9,.21,6.36,'bb8052');w.box(0,0,-3.18,9,4,.18,'ffe4b9');
 for(let j=0;j<15;j++)w.box(0,.001,-3+j*.42,9,.01,.015,w.oak);
 for(const s of [-1,1]){
  w.box(4.43*s,0,0,.14,3.45,6.36,'d99b61');
  w.box(s*2.77,0,-2.64,2.26,2.69,.87,w.timber);
  for(let j=0;j<3;j++){
   w.box(s*2.77,.41+j*.82,-2.15,2.28,.095,.52,w.edge);
   for(let k=0;k<4;k++){
    const x=s*2.77-.85+.56*k,y=.51+j*.82;
    if(i===0)w.ball(x,y,-2.08,.45,.28,.36,w.edge);
    else if(i===1){w.box(x,y,-2.08,.06,.49,.07,w.oak);w.box(x,y+.4,-2.08,.43,.16,.17,'aab5bb')}
    else if(i===5||i===3||i===7)w.box(x,y,-2.08,.39,.52,.29,[w.gold,w.red,w.blue,c][k]);
    else if(i===6)w.flowers(x,y,-2.08);
    else w.disc(x,y,-2.08,.41,.33,.41,[c,w.blue,w.red,w.gold][k])
   }
  }
  w.flowers(s*2.1,0,.25)
 }
 w.box(0,0,-.95,3.21,.92,.77,c);w.box(0,.92,-.95,3.34,.1,.87,w.oak);
 w.disc(0,.03,.88,3.62,.025,2.35,c);w.box(0,.03,2.52,1.96,.038,.79,w.pine);
 const room=w.finish(title);room.layerMask=mask;
 shopkeeper8=resident8(name,i+6,c,mask);shopkeeper8.position.set(0,0,-1.94);
 inside8.push(room,shopkeeper8)
}
function door8(i){
 const old=farm.shop;
 stopGame();ride='';jumping=0;
 return passage(()=>{
  farm.shop=i+1;indoors=i>=0;
  if(indoors){settle(0,1.51,Math.PI);insideShop()}
  else{
   const [,,s,z]=shops8[old-1];settle(s*8.41,z,-s*Math.PI/2);goal[3]=s*Math.PI/2;look=goal.slice();insideShop();camera.layerMask=portMask
  }
  lastPaw=null;for(const d of companions)d.root.setEnabled(false);
  previousLight='';by('hint').innerHTML=indoors?'Walk to the counter or exit on the green mat':farmHint
 },false,true)
}
function squareTalk(n){
 if(n<8){
  const m=clock.read().minute;
  if(![3,7].includes(n)&&(m<420||m>=1200)){
   const wait=(420-m+1440)%1440;
   return farmPanel(shops8[n][0],'Open from 07:00 to 20:00. Wait until opening? Your crops will keep growing.',[['Wait for opening',()=>{clock.advance(wait*GAME_MINUTE);refreshDay();door8(n)},'wait8']])
  }
  return door8(n)
 }
 if(n===8){
  const used=farm.wishDay===day69();
  return farmPanel('Fountain of wishes','One free token each day. A golden ripple gives 15% off purchases for six game hours. Route fees stay the same.',[[used?'Come back tomorrow':'Toss a free token',used?null:()=>{
   farm.wishDay=day69();if(Math.random()<.25)farm.luckEnd=Math.max(farm.luckEnd,dueAfter(360));
   toss8={t:0,x:player.position.x,z:player.position.z};save()
  },'wish8']])
 }
 const i=n-9;farm.met8|=1<<i;murmur(castIds[i%4],tales8[i]);say(locals8[i],tales8[i])
}
const wear8=['Sea-blue jacket','Straw boater','Round glasses','Gold chain','Pompy’s red scarf','Evee’s sky scarf','Flower pin'];
function dress8(){
 for(const m of costume8)m.dispose();costume8.length=0;
 for(const [i,name] of wear8.entries()){
  if(!(farm.equipped&1<<i))continue;
  const w=workshop(),pet=i===4||i===5;
  if(i===0){w.disc(0,.59,0,.57,.55,.43,'2b7094');for(let j=0;j<4;j++)w.ball(0,.64+j*.12,.222,.04,.04,.04,w.gold)}
  if(i===1){w.disc(0,1.68,0,1.14,.095,1.12,'f5d584');w.disc(0,1.75,0,.79,.21,.8,w.edge);w.disc(0,1.76,0,.81,.08,.82,w.red)}
  if(i===2){for(const s of [-1,1])for(let j=0;j<18;j++)w.ball(.133*s+.114*Math.cos(j*.349),1.423+.105*Math.sin(j*.349),.328,.034,.036,.04,w.dark);w.box(0,1.44,.328,.08,.03,.03,w.dark)}
  if(i===3)for(let j=-7;j<=7;j++)w.ball(j*.032,.928+Math.abs(j)*.024,.23,.045,.046,.044,w.gold);
  if(pet){w.disc(0,.573,.326,.48,.115,.478,i===4?w.red:'38badc');w.ball(0,.49,.563,.12,.14,.07,w.gold)}
  if(i===6)for(let j=0;j<6;j++)w.ball(.154+.061*Math.cos(j),1.02+.06*Math.sin(j),.23,.07,.072,.05,'ff82a2');
  const m=w.finish(name);m.parent=pet?companions[i-4].root:player;m.layerMask=0x7fffffff;costume8.push(m)
 }
}
function counter8(){
 const n=farm.shop-1,[place,name]=shops8[n],actions=[];
 let note=['Warm rolls for the road. Bring wheat, eggs and milk to bake a pie at home.','Stone tools cost coins. Iron and diamond upgrades need timber from Whispering Woods.','Try on your purchases here. Select them again to take them off.',tales8[0],'Treats and scarves for your travelling companions.','Bring goods for the neighbours. One commission each day.','Fresh flowers from Lantern Row.',tales8[1]][n];
 murmur(castIds[n%4],note);
 function sell(label,base,id,allowed,apply){
  const cost=price8(base);
  actions.push([label+' · '+cost+' coins',allowed&&farm.coins>=cost?()=>{farm.coins-=cost;apply();task();save();counter8()}:null,id])
 }
 if(n===0){
  for(const [k,title,c] of [['rolls','Bread roll',3],['pies','Apple pie',12],['stew','Root stew',15]])sell(title+' × '+farm[k],c,'buy8'+k,farm[k]<24,()=>farm[k]++);
  actions.push(['Eat from basket',pantry,'basket8'])
 }
 if(n===1)actions.push(['Upgrade equipment',toolShop,'smith8']);
 for(const i of n===2?[0,1,2,3]:n===4?[4,5]:n===6?[6]:[]){
  const bit=1<<i,toggle=()=>{farm.equipped^=bit;dress8()};
  if(farm.apparel&bit)actions.push([(farm.equipped&bit?'Remove ':'Wear ')+wear8[i],()=>{toggle();save();counter8()},'wear'+i]);
  else sell(wear8[i],[26,18,15,30,14,14,6][i],'wear'+i,true,()=>{farm.apparel|=bit;toggle()})
 }
 if(n===4)for(const [i,d] of companions.entries())sell('Treat for '+d.name+' · +5 friendship',4,'treat8'+i,!resting(i)&&rank(i)<5,()=>earnBond(i,5));
 if(n===5){
  const [k,count,pay]=[['wheat',3,24],['milk',2,31],['eggs',3,29],['wool',2,44]][(day69()-1)%4];
  actions.push([farm.orderDay===day69()?'Delivered today':'Supply '+count+' '+k+' · earn '+pay,farm.orderDay!==day69()&&farm[k]>=count?()=>{
   farm[k]-=count;farm.coins+=pay;farm.orderDay=day69();farm.orders8++;say(name,'That’s one more stall ready for tomorrow. Thank you!')
  }:null,'order8']);note+=' Completed orders · '+farm.orders8
 }
 actions.push(['Leave '+place,()=>door8(-1),'leave8']);
 panel(place.toUpperCase()+'  /  '+farm.coins+' COINS'+(farm.luckEnd>clock.elapsed?' · 15% OFF':''),name,note,actions)
}
