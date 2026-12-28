// Four neighbours share the existing interior renderer. Their furnishings and
// host are selected by the saved door number, never by the current objective.
const towns=[],roomDecor=[],projects=[],clouds=[];
let townBase,visitingHost=null,lastHour=-1,weatherFX,weatherKind=-1;
function greenGround(x,z){
 if(bought(7)&&Math.abs(x-8)<1.47&&Math.abs(z-22)<.99)return false;
 if(z>34.8||x< -11.1||x>21.4)return false;
 if(z<16.04&&Math.abs(x-11.56)<.41)return false;
 for(const u of homeX)if(Math.abs(u-x)<2.76&&z>30.36)return false;
 return !([[4,23,1.15],[18,21,bought(2)?1.45:.42],[10,19,bought(1)?.69:.42],[14,24,bought(0)?1.3:.42],[7,25,.65]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r))
}
function townPoints(){
 townBase=points.length;
 for(const [i,x] of homeX.entries())points.push([villagerNames[i]+'’s house',x,30.6,1.65,'Visit '+villagerNames[i]]);
 points.push(['Lantern Row',4,23,2.1,'Check today’s gathering'],['Bench',7,25,1.58,'Sit and watch'],['Apple tree',10,19,2.32,'Pick apples'],['Greenhouse',14,24,2.4,'Enter greenhouse'],['Barn',18,21,2.4,'Enter barn'],['Extra field',8,22,2.07,'Tend the extra field'],['Pond',-5.1,18.95,1.55,'Skip a stone']);
 for(const [name,x,z] of treasures)points.push([name,x,z,1.12,'Investigate'])
}
function townTalk(n,inside=false){
 if(n<4){
  if(!n&&day69()%6===4&&farm.eventDay!==day69())return localEvent();
  return changeHouse(n+1)
 }
 if(n===4)return board23();
 if(n===5&&day69()%6===5&&farm.eventDay!==day69())return localEvent();
 if(n===5)return bench85();
 if(n===10){return activity83('skip',-5.1,22.7,()=>{markLife(8);hintLife(skips86+' skips!')})}
 if(n>10)return discover(n-11);
 const [upgrade,key]=[[1,'fruitDay'],[0,'berriesDay'],[2,'swingDay'],[7,'pondDay']][n-6];
 if(!bought(upgrade))return project82(upgrade);
 if(n===9)return grainPlot(4);
 if((n===7||n===8)&&!inside)return shedDoor85(n);
 if(farm[key]===day69())return say(upgrades[upgrade],'Back tomorrow for more.');
 if(n===8&&farm.milk>22)return say('Storage full','Come back after making space.');
 if(n===6)return begin86('apple',10,19,()=>{energy=Math.min(capacity86(),energy+25);farm[key]=day69();markLife(1);say('Orchard','A crisp apple restores up to 25 stamina.')});
 if(n===7)farm.seedMagic++;
 if(n===8)farm.milk+=2;

 farm[key]=day69();markLife(1);
 say(upgrades[upgrade],['A crisp apple restores up to 25 stamina.','You saved a wild seed.','Two extra bottles of milk are ready.'][n-6])
}
function neighbours(){
 farmPanel('Lantern Row','Walk past the turnips and the pond to visit each cottage. Bring gifts or stay for tea.\n\n'+castIds.map((id,i)=>villagerNames[i]+' · '+farm['likes'+id]+'/100 · '+['Roll','Carrot','Eggs','Wood'][i]).join('\n'),[],journal)
}
function roomHost(){
 const n=farm.home-1,id=castIds[n],name=villagerNames[n],like='likes'+id,visit='visit'+id,gift='present'+id;
 const item=['rolls','carrot','eggs','wood'][n];
 function visitFriend(giving){
  markLife(4);
  const first=farm[visit]!==day69();farm[visit]=day69();
  if(giving){farm[item]--;farm[gift]=day69()}
  const prev=farm[like];farm[like]=Math.min(100,prev+(first?8:0)+(giving?15:0));
  const memory=memory88(n)||(farm[gift]&&!giving?'I still remember what you brought me. ':'');
  let response=[
   'I used to be scared of the dark. That’s why I started hanging lamps along the lane.',
   'My mother planted the first tree here. I’ve never seen two harvests taste the same.',
   'Before I had the stall I carried baskets from house to house. The bottom always fell out at the worst moment.',
   'Hear that creak? My first floorboard. I kept it so I’d always know when a friend came in.'
  ][n];
  if(prev>=25)response=['Let’s stay for tea. I saved you the seat by the window.','Leave the watering to me today. I know how much work that garden takes.','I kept some special seed behind the counter for you.','I put aside your share of the repair money.'][n];
  if(farm[like]>=25&&farm['favours'+id]!==day69()){
   farm['favours'+id]=day69();
   if(n===0)energy=Math.min(capacity86(),energy+25);
   if(n===1)waterPlots(true);
   if(n===2)farm.seedMagic++;
   if(n===3)farm.coins+=6;
   response+=' '+['Tea restores up to 25 stamina.','I’ve watered any growing rows.','Here’s a wild seed.','Here are six coins.'][n]
  }
  say(name+' · '+farm[like]+'/100',giving?'Thank you! You remembered my favourite. '+response:memory+response)
 }
 farmPanel(name+'’s home',greet36(n)+'\n'+farm[like]+' / 100 friendship. First chat each day +8. A favourite gift adds 15.',[
  ...(mail88()[0]===n?[[farm.postDay88===day69()?'About today’s letter':'Answer today’s letter',letter88,'homeMail88']]:[]),
  ['Requests & memories',()=>request22(n),'home22'],
  ...(n===2&&farm.martha&&farm.lesson?[['Buy or sell with Martha',()=>trade(),'trade36']]:[]),
  ['Sit down for a chat',()=>visitFriend(false),'chatHome'],['Give 1 '+item,farm[item]&&farm[gift]!==day69()?()=>visitFriend(true):null,'giveHome']
 ])
}
function changeHouse(number){
 const old=farm.home;by("news").hidden=true;stopGame();ride="";
 return passage(()=>{
  restoreHost();farm.home=number;setRoom(!!number);
  if(number)settle(0,1.56,Math.PI);
  else settle(homeX[old-1],29.6,Math.PI);
  showHost()
 },false,true)
}
function restoreHost(){
 if(!visitingHost)return;
 const {root,position,yaw,shown,masks}=visitingHost;
 root.position.copyFrom(position);root.rotation.y=yaw;root.setEnabled(shown);
 for(const [m,mask] of masks)m.layerMask=mask;
 visitingHost=null
}
function showHost(){
 roomDecor.forEach((m,i)=>m.setEnabled(indoors&&farm.home===i+1));
 if(!indoors||!farm.home){restoreHost();return}
 if(visitingHost)return;
 const root=speakers.get(castIds[farm.home-1]).root;
 const masks=root.getChildMeshes().map(m=>[m,m.layerMask]);
 visitingHost={root,position:root.position.clone(),yaw:root.rotation.y,shown:root.isEnabled(),masks};
 for(const [m] of masks)m.layerMask=0x10000000;
 root.setEnabled(true);root.position.set(.84,0,-1.21);root.rotation.y=-.32
}
function updateTown(){
 if(terrain)terrain.setVector3('homes31',new V(+bought(2),+bought(0),+bought(1)));
 refresh88();
 for(const [m,i] of projects)m.setEnabled(bought(i))
}
function buildTown(){
 decorate88();
 for(const id of castIds){
  const actor=speakers.get(id);towns.push({id,actor,x:points[id][1],z:points[id][2],a:actor.home})
 }
 const w=workshop(),paints=['cc5538','317459','3b76a1','9c512a'];
 for(const [i,x] of homeX.entries()){
  const c=paints[i];
  w.box(x,0,33,4.74,2.67,4.38,'ffe3a6');
  for(const dx of [-2.29,2.29])w.box(x+dx,0,30.8,.16,2.75,.17,w.timber);
  for(let j=0;j<12;j++)w.box(x,2.59+j*.136,33,5.48-j*.37,.17,5.14-j*.33,c);
  w.box(x+1.52,2.69,33,.46,1.25,.49,w.timber);
  w.box(x,0,30.72,1.22,2.13,.24,w.timber);w.box(x,0,30.57,1.02,2,.11,c);
  w.ball(x+.33,.89,30.46,.13,.14,.13,w.gold);
  w.box(x,2.21,30.57,1.67,.13,.69,w.oak);
  for(const dx of [-1.47,1.47]){
   w.box(x+dx,1.01,30.77,.93,1.03,.14,w.timber);
   w.box(x+dx,1.08,30.68,.79,.89,.093,'ffcc65');
   w.box(x+dx,1.08,30.59,.065,.89,.05,w.timber);
   w.box(x+dx,1.48,30.59,.79,.06,.05,w.timber);
   w.flowers(x+dx,0,30.22)
  }
  for(let j=0;j<5;j++)w.disc(x,.01,30.1-j*.56,1.15,.04,.56,'cbaa79');
  const inside=workshop();
  inside.disc(0,.045,.41,2.82,.026,2.27,c);
  inside.disc(0,.076,.41,2.48,.017,1.94,inside.cream);
  inside.disc(0,.095,.41,2.34,.015,1.81,c);
  for(const s of [-1,1]){
   inside.flowers(s*1.39,0,-2.28);
   inside.box(s*1.62,1.48,-2.92,1.21,.87,.07,c);
   for(let k=0;k<3+i;k++)inside.ball(s*1.62+.36*Math.cos(k*2),1.8+.23*Math.sin(k*2),-2.85,.19,.19,.08,inside.gold)
  }
  const room=inside.finish(villagerNames[i]+' decor');room.layerMask=0x10000000;room.setEnabled(false);roomDecor.push(room)
 }
 for(let j=0;j<24;j++){
  const x=-11+j*1.45,z=36+Math.sin(j*5)*1.14;
  w.disc(x,0,z,.34,2.1,.34,w.timber);
  w.ball(x,1.26,z,3.31,3.4+1.46*Math.sin(j*3),3.35,[w.pine,'679b42','8aba46'][j%3])
 }
 for(let j=0;j<48;j++){
  const t=j*.131,x=-5.1+4.66*Math.cos(t),z=22.7+3.76*Math.sin(t);
  if(j%5)w.ball(x,.01,z,.46,.26,.43,j%2?'a39477':'9d927c');
  if(j%3===1)for(let k=0;k<4;k++)w.disc(x+.08*k,0,z,.045,.39+.25*Math.sin(k*4),.04,w.pine)
 }
 const pond87=workshop();pond87.disc(-5.1,.008,22.7,9.2,.045,7.36,'218f94');
 pond87.disc(-5.1,.053,22.7,8.42,.014,6.69,'216f80');pond87.finish('Lantern water').material=mats[9];
 for(const s of [-1,1]){
  w.box(4+.77*s,0,23,.14,2,.15,w.timber);
  w.box(7+.54*s,0,25,.12,.83,.13,w.timber)
 }
 w.box(4,.8,23,1.67,1.15,.16,w.oak);w.box(4,1.97,23,2.06,.15,.63,w.red);
 for(const dx of [-.42,0,.42])w.box(4+dx,1.08,22.91,.36,.53,.04,w.cream);
 w.box(7,.43,25,1.56,.12,.48,w.edge);w.box(7,.75,25.19,1.56,.24,.08,w.oak);
 for(let j=0;j<86;j++){
  const x=-11+32*((j*47%89)/89),z=17+12*((j*39%83)/83);
  if((Math.abs(x-8)<1.6&&Math.abs(z-22)<1.17)||pond(x,z)||Math.abs(z-27)<1||Math.abs(x)<1)continue;
  if(Math.abs(x-18)<1&&z<22)continue;
  const h=.17+.12*Math.cos(j*2.71);
  w.disc(x,0,z,.016,h,.016,w.pine);
  for(let k=0;k<5;k++){
   const a=1.257*k;
   w.blade(x,.018,z,a,.16,.09,.036,'629623');
   w.blade(x,h,z,a,.085,.03,.038,[w.gold,w.red,w.cream][j%3])
  }
  w.ball(x,h-.009,z,.071,.061,.071,w.gold)
 }
 for(const [name,x,z] of treasures)w.ball(x,.02,z,.15,.13,.12,'e8cf74');
 for(const [x,z] of [[10,19],[14,24],[18,21],[9.19,22.66]]){w.box(x,0,z,.1,.76,.1,w.oak);w.box(x,.54,z,.55,.25,.11,w.timber)}
 w.finish('Lantern Row');
 for(let j=0;j<4;j++){
  const g=workshop();
  if(j===2)barn31(g);else if(j===1){
   g.disc(10,0,19,.49,2.5,.53,w.oak);g.ball(10,1.55,19,3.43,2.76,3.22,'639335');
   for(let k=0;k<15;k++)g.ball(10+1.44*Math.sin(k*3),2.35+.71*Math.cos(k*4),19+1.4*Math.cos(k*3),.21,.24,.2,w.red)
  }else if(j===3){
   continue
  }else{
   const x=j===0?14:18,z=j===0?24:21;
   g.box(x,0,z,2.45,1.91,2.34,j?w.red:'91ccc6');
   g.box(x,0,z-1.17,1,1.67,.15,w.oak);
   for(let k=0;k<6;k++)g.box(x,1.9+k*.115,z,2.7-.39*k,.125,2.7-.34*k,j?w.timber:'649a9a');
   for(const s of [-1,1])g.box(x+s*.89,.97,z-1.19,.49,.54,.14,w.cream)
  }
  if(j===0){
   const x=j?18:14,z=j?21:24;
   for(const a of [-1,1]){
    g.box(x+a*1.18,0,z-1.18,.12,1.92,.15,w.cream);
    g.box(x+a*.53,0,z-1.24,.08,1.74,.1,w.cream);
    g.box(x+a*.89,1,z-1.27,.42,.46,.04,j?'ffc143':'33b9d2');
    g.box(x+a*.89,1,z-1.31,.045,.46,.04,w.cream);
    g.box(x+a*.89,1.2,z-1.31,.42,.045,.04,w.cream);
    g.flowers(x+a*.91,0,z-1.49);
    for(let k=0;k<10;k++)g.box(x+a*(.43-.095*k),.15+k*.14,z-1.27,.13,.156,.055,w.cream)
   }
   g.box(x,1.72,z-1.2,2.62,.12,.2,w.cream);
   g.ball(x,2.02,z-1.31,.33,.33,.09,w.gold)
  }
  if(j!==2)facade85(g,j);
  const improvement=g.finish('Farm improvement');if(j!==3)improvement.material=mats[7];projects.push([improvement,[0,1,2,7][j]])
 }
 updateTown();buildRides()
}

// M36. The outdoor itinerary drives the existing cast, compass and interactions.
const work36=['Kitchen garden','Berry patch','East Market','Carpenter’s bench'];
const mornings36=[[2,16.8,'North path'],[8.4,18.6,'Orchard'],[14,21.6,'Greenhouse'],[16,20.7,'Barn']];
const green36=[[2.45,21.55],[3.8,21.55],[5.42,22.1],[5.45,23.55]];
const leisure36=[[-1,19.3,'Pond bank'],[.4,19.3,'Pond bank'],[7.9,26,'Bench'],[9.25,26,'Bench']];
const lines36=[
 ['Did you see the little boats?','Only the one that came back with a frog.'],
 ['I saved you the last pear.','I’ll trade you a spoon I carved.'],
 ['Who’s bringing the lights?','You are, Pip. They’re in your pocket.'],
 ['Shall I put the kettle on?','Only if I can mend that handle first.']
];
function priority36(id){
 return atFestival(farm.stage)||meetingActive||farm.stage===15||farm.stage===16||
  (!farm.finished&&objective()[3]===id)||destination11()===id&&ready11()||
  (id===10&&farm.stage<7)||(!farm.gift&&id===6)
}
function available36(i){return i!==3||farm.stage>=7}
function present36(i){
 return indoors?farm.home===i+1:!farm.region&&available36(i)&&distanceTo(castIds[i])<2.35
}
function greet36(i){
 const name=['Your lamp is still shining.','There’s a place at my table for you.','I kept the best basket for you.','The gate still swings beautifully.'][i];
 if(farm['done22_'+i]===day69())return ['The walk is all set. Thanks for helping!','Your delivery is in the pantry. Thank you!','Your parcel arrived just in time.','That delivery saved me a trip.'][i];
 if(farm['keepsake22_'+i]===3)return ['Still got that little wick key?','Have you tried the recipe on my card?','That little keepsake suits you.','Good to see my handiwork in safe hands.'][i];
 const memory=memory88(i);if(memory)return memory.trim();
 if(farm['likes'+castIds[i]]>=25)return name;
 if(i===2&&farm.deal==='share')return 'That fair price still helps the soup kitchen.';
 if(i===1&&farm.route==='braid')return 'Our willow braid is holding strong.';
 if(i===3&&farm.route==='crew')return 'That lifting crew made a fine team.';
 if(rainy(weather()))return ['I tucked the wicks inside.','Good rain for the peas.','I covered the flour just in time.','Mind the wet boards.'][i];
 return ['Hello, neighbour!','How’s the soil today?','Good to see you at the market.','What are we building today?'][i]
}
function plan36(i){
 const {id,x,z,a}=towns[i],h=clock.read().minute/60;
 const work=[x,z,work36[i],a];
 if(atFestival(farm.stage))return i<2?[...visiting[id].slice(0,2),'Firstlight gathering',visiting[id][2]]:work;
 if(priority36(id))return work;
 if(fairDay23()&&h>=12&&h<16)return [...green36[i],fairs23[clock.read().index][0],i<2?(i?-1.57:1.57):i===2?0:Math.PI];
 if(h>=19||h<6)return [homeX[i]-1.17,29.56,'Beside the cottage',Math.PI];
 if(rainy(weather()))return [homeX[i]+1.12,29.88,'Sheltering by the porch',Math.PI];
 if(h<9)return [...mornings36[i],Math.PI];
 if(h<12||h>=14&&h<16)return work;
 if(h>=16)return [...leisure36[i],i%2?-1.57:1.57];
 const visitors=[0,1,2,3].filter(j=>available36(j)&&!priority36(castIds[j]));
 const guest=visitors[day69()%visitors.length];
 if(i===guest)return [18.36,29.28,'Your market stall',0];
 return [...green36[i],'Lantern Row',i<2?(i?-1.57:1.57):i===2?0:Math.PI]
}
function where36(i){
 if(indoors&&farm.home===i+1)return 'At home';
 if(!available36(i))return 'Visit the cottage';
 const n=towns[i],to=plan36(i);
 if(!n)return work36[i];
 if(farm.region||indoors)return 'Farm · '+to[2];
 return (Math.hypot(points[n.id][1]-to[0],points[n.id][2]-to[1])>1?'Walking to ':'')+to[2]+
  ' · '+Math.round(distanceTo(n.id))+' m'
}
// Half-metre navigation grid. Route around ponds, benches, workshops and placed furniture.
function path36(p,x,z){
 const steps=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const key=(u,v)=>u+v*128,prev=new Map(),queue=[],cache=new Map();
 function clear(u,v){
  const k=key(u*2,v*2);
  if(!cache.has(k))cache.set(k,walkable(u,v));
  return cache.get(k)
 }
 function walkable(u,v){
  return u>=-10.75&&u<=25&&v>=-7&&v<=30&&free(u,v)&&!pond(u,v)&&
   !(Math.abs(u+3)<2.75&&Math.abs(v-29.4)<1.32)&&
   !(v>23&&v<30.55&&(Math.abs(u-17.25)<.74||Math.abs(u-20.6)<.74))&&
   !(progress11()>=16&&Math.abs(u-2.86)<4.35&&Math.abs(v-26.9)<1.12)
 }
 // Authored work poses sit within prop bounds. Start at the nearest walkable edge.
 let start,dist=Infinity;
 for(let u=Math.round(p.x*2)-5;u<=Math.round(p.x*2)+5;u++)for(let v=Math.round(p.z*2)-5;v<=Math.round(p.z*2)+5;v++){
  const d=Math.hypot(u/2-p.x,v/2-p.z);if(d<dist&&clear(u/2,v/2)){start=[u,v];dist=d}
 }
 if(!start)return [];
 queue.push(start);prev.set(key(...start),null);
 let best=start;dist=Infinity;
 // Prefer the nearest frontier. A workbench or market counter may cover its anchor.
 const margin=clear(Math.round(x*2)/2,Math.round(z*2)/2)?.36:1.95;
 while(queue.length){
  const pair=queue.pop(),[u,v]=pair,d=Math.hypot(u/2-x,v/2-z);
  if(d<dist){best=pair;dist=d;if(d<margin)break}
  for(const [a,b] of steps){
   const next=key(u+a,v+b);if(prev.has(next))continue;
   if(!clear((u+a)/2,(v+b)/2))continue;
   if(a&&b&&(!clear((u+a)/2,v/2)||!clear(u/2,(v+b)/2)))continue;
   prev.set(next,pair);
   const cost=(u+a-2*x)**2+(v+b-2*z)**2;
   let lo=0,hi=queue.length;
   while(lo<hi){const mid=(lo+hi)>>1;if(queue[mid][2]>cost)lo=mid+1;else hi=mid}
   queue.splice(lo,0,[u+a,v+b,cost])
  }
 }
 const route=[];
 for(let n=best;n;n=prev.get(key(...n)))route.push([n[0]/2,n[1]/2]);
 route.reverse();if(dist<2.7)route.push([x,z]);return route
}
function reset36(){
 for(const n of towns){n.target36='';n.route36=[];n.init36=true;n.last36=null}
}
function pace36(n,moving){
 if(!n.legs36){
  n.legs36=n.actor.root.getDescendants().filter(m=>/^Thigh[LR]$/.test(m.name)).map(joint84);
  // Adult boots and trousers each contain both legs. Keep each actor's rest buffers private.
  n.stride36=n.actor.root.getChildMeshes().filter(m=>/^(Walking boots|Boots|Turned cuffs|Work trousers)$/.test(m.name)).map(m=>{
   m.makeGeometryUnique();
   const rest=Float32Array.from(m.getVerticesData('position')),vertices=rest.slice();
   m.setVerticesData('position',vertices,true);
   const bounds=m.getBoundingInfo().boundingBox,mid=bounds.center.x;
   return phase=>{
    for(let j=0;j<rest.length;j+=3){
     const s=rest[j]<mid?-1:1;
     const lower=m.name==='Work trousers'?1-smoothWeight((rest[j+1]-bounds.minimum.y)/Math.max(.01,bounds.maximum.y-bounds.minimum.y)):1;
     vertices[j+1]=rest[j+1]+.065*lower*Math.max(0,s*phase);
     vertices[j+2]=rest[j+2]+.19*lower*s*phase
    }
    m.updateVerticesData('position',vertices)
   }
  })
 }
 const w=moving&&!ui34.quiet&&!reduced.matches?1:0;
 n.legs36.forEach((m,j)=>m.rotation.x=.36*w*Math.sin(gameTime*8+j*Math.PI));
 if(w||n.walk36)for(const stride of n.stride36)stride(w*Math.sin(gameTime*8));
 n.walk36=w;
 n.actor.root.position.y=w*.024*Math.abs(Math.sin(gameTime*8))
}
function streetTime(dt){
 if(line36)line36.hidden=true;
 if(!playing||farm.region||indoors||screen!=='play'||meetingActive||suspended)return;
 const chat=!by('bubble').hidden,p=player.position;
 for(const [i,n] of towns.entries()){
  const {actor,id}=n,r=actor.root,q=r.position;
  if(!available36(i)){pace36(n,false);n.init36=true;continue}
  const [x,z,label,yaw]=plan36(i),key=x+'/'+z+'/'+label;
  if(n.target36!==key||n.last36&&Math.hypot(q.x-n.last36[0],q.z-n.last36[1])>.5){
   const snap=priority36(id)||n.init36||atFestival(farm.stage);
   n.target36=key;n.init36=false;
   n.route36=snap?[]:path36(q,x,z);
   if(snap){q.set(x,0,z);actor.home=yaw;r.rotation.y=yaw}
  }
  let moving=false;
  if(!chat&&n.route36?.length){
   const [u,v]=n.route36[0],dx=u-q.x,dz=v-q.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*(1.52+.09*i));
   if(d<.005)n.route36.shift();
   else{
    const a=q.x+dx*step/d,b=q.z+dz*step/d;
    if(Math.hypot(p.x-a,p.z-b)>.88||Math.hypot(p.x-a,p.z-b)>Math.hypot(p.x-q.x,p.z-q.z)){
     q.x=a;q.z=b;actor.home=Math.atan2(dx,dz);moving=true;
     if(step>=d)n.route36.shift()
    }
   }
  }
  if(!n.route36?.length)actor.home=yaw;
  pace36(n,moving);
  points[id][1]=q.x;points[id][2]=q.z;n.last36=[q.x,q.z];n.stage36=farm.stage
 }
 exchange36(chat)
}
let last36='',line36;
function exchange36(chat){
 if(!line36){
  line36=document.createElement('div');line36.id='neighbours36';
  line36.style.cssText='position:absolute;bottom:29%;left:50%;transform:translateX(-50%);width:max-content;max-width:76vw;border-radius:16px;padding:10px 16px;background:#163732ed;color:#ffefca;text-align:center;pointer-events:none;font:600 14px/1.4 system-ui';
  const style=document.createElement('style');
  style.textContent='#hud:has(#neighbours36:not([hidden])) :is(#news,#roads8),#hud:has(#bubble:not([hidden])) #neighbours36{display:none} @media(max-height:500px){#neighbours36{bottom:40%!important}}';
  document.head.append(style);by('hud').append(line36)
 }
 line36.hidden=true;
 if(chat||indoors||farm.region||atFestival(farm.stage)||!by('lens').hidden)return;
 for(const i of [0,2]){
  const pair=towns.slice(i,i+2);
  if(!available36(i+1)||pair.some(n=>n.route36?.length||distanceTo(n.id)>5||priority36(n.id)))continue;
  const [a,b]=pair.map(n=>n.actor.root.position);
  if(V.Distance(a,b)>1.95)continue;
  const phase=gameTime%24;if(phase>8)return;
  const j=Number(phase>=4),k=i/2+(clock.read().minute<960?2:0);
  const text=villagerNames[i+j]+'   ·   '+lines36[k][j];
  if(last36!==text)line36.textContent=last36=text;
  line36.hidden=false;return
 }
}
