// M7. The first three stops share the valley. The last three use a separate render layer.
const atlas=[
 ['Marigold Farm',-.56,8.24,0,0,'Home'],
 ['East Market',18.6,9.78,0,0,'At the lamps, take the right road through the farm fence.'],
 ['Willow Bend',34,10.64,10,0,'Open Rowan’s gate and walk past the first bend.'],
 ['Western Market',-19,10.26,2,60,'Agree terms with Martha for her letter. At Pip’s lamps, take the left road to the red arch. Baker, forge, tailor and pet shop.'],
 ['Whispering Woods',36.9,11.76,11,150,'Gather the willow rods. Cross Rowan’s bridge at the far end of Willow Bend.'],
 ['Azure Coast',23.64,14.53,14,300,'Arrange help for the arch. Find the blue road marker northeast of Martha.']
];
const trails=['Beyond the Stalls','Where the Trees Whisper','The First Horizon'];
const finds7=['A brass token from the first market fair','A pressed fern with silver veins','A shell the colour of the sunrise'];
const roadDefaults=(s={})=>({region:0,travel:1|(s.farm?.martha||s.farm?.stage>=1||!s.indoors&&s.position?.[0]>14?2:0)|(s.farm?.stage>=11||!s.indoors&&s.position?.[0]>32&&s.farm?.stage>=10?4:0),souvenirs:0,jobDue:0});
function validRoad(f,t){
 return f.region<=3&&f.travel<64&&(f.travel&1)&&(!f.region||f.travel&1<<(f.region+2))&&
  atlas.every((a,i)=>!(f.travel&1<<i)||f.stage>=a[3])&&f.souvenirs<8&&!(f.souvenirs&~(f.travel>>3))&&f.jobDue<=t+180*GAME_MINUTE+1
}
let roadStart,portMesh,token7,trip7,focusRoad=-1,roadSky,ambience7=0;
const portMask=0x20000000;
function portFree(x,z,r){
 if(!r||(r===2?!clear9(x,z):Math.abs(x)>13.8||z<87||z>113))return false;
 if(r===1&&Math.abs(Math.abs(x)-6)<1.42&&(Math.abs(z-90)<1||Math.abs(z-110)<1))return false;
 if(z<87.6&&Math.abs(Math.abs(x)-1.58)<.43)return false;
 if(r===3&&Math.abs(z-105.74)<.7&&[-12,-6,5,12].some(t=>Math.hypot(x-t,z-105.74)<.62))return false;
 if(r===3&&z>106&&Math.abs(x)>1.48)return false;
 if(r===1&&Math.hypot(x-3.2,z-101)<.7)return false;
 if(r===1&&Math.hypot(x,z-101)<2.48)return false;
 if(r===2&&Math.hypot(x+3,z-103)<1.42)return false;
 if(r===3&&Math.hypot(x+8,z-102)<2.13)return false;
 return !portObstacles(r).some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h)
}
function portObstacles(r){
 return r===2?Array.from({length:18},(_,i)=>[(i%2?1:-1)*(4+(i*7%9)),90+Math.floor(i/2)*2.7,.77,.77]):[-1,1].flatMap(s=>[93,99,...(r===1?[106,112]:[])].map(z=>[s*12,z,2.32,2.43]))
}
function installRoads(){
 roadStart=points.length;
 for(const [name,x,z] of atlas.slice(3))points.push([name,x,z,1.52,'Road to '+name]);
 points.push(['Way home',0,87.7,1.94,'Return to the valley'],['Keepsake',6,104,1.76,'Inspect the glimmer'])
}
function markRoads(){
 if(indoors||farm.region)return;
 const {x,z}=player.position;
 if(x>=14.86&&x<=25.24&&z<16.86)farm.travel|=2;
 if(x>=32.85&&farm.stage>=10)farm.travel|=4
}
function map7(){
 if(!playing||screen!=='play'||indoors||!by('bubble').hidden||!by('lens').hidden)return;
 markRoads();walk(0);speakerId=-1;
 const pos=player.position,here=farm.region?farm.region+2:pos.x>25?2:pos.x>=14.86&&pos.z<16.86?1:0;
 panel('WAYFARER’S ATLAS   /   '+farm.coins+' COINS','The valley','At the lamps, turn left for Western Market or right for East Market. Explore beyond the gates for ruins and a seaside village.',[]);
 const map=document.createElement('div');map.id='atlas';
 map.innerHTML='<svg viewBox="0 0 500 285" preserveAspectRatio="none" aria-hidden="true"><path fill="#85bdbb" d="M0 251Q105 200 216 220T500 184V285H0Z"/><path fill="#709675" d="M280 0L335 62 375 17 396 41 439 6 500 79V0Z"/><path fill="none" stroke="#a97042" stroke-dasharray="5 5" stroke-width="3" d="M85 100 L193 141 302 141 L404 143 421 50 M302 141L355 239 M193 141L193 214"/></svg>';
 const loc=[[39,75],[58,48],[84,56],[17,35],[78,14],[70,84]];
 atlas.forEach(([name],i)=>{
  const b=document.createElement('button'),seen=farm.travel&1<<i;
  b.id='place'+i;b.className=(seen?'visited ':'')+(i===here?'here':'');
  b.style.left=loc[i][0]+'%';b.style.top=loc[i][1]+'%';
  b.textContent=(i===here?'◆ ':seen?'':'☁ ')+name;
  b.onclick=()=>{openMenu('play');roadInfo(i,false)};map.append(b)
 });
 by('counter').lastElementChild.before(map);
 if(!farm.region){const b=document.createElement('button');b.textContent='Guide me to Lantern Row · pond & noticeboard';b.id='guideRow';b.onclick=()=>{openMenu('play');guideRow()};map.after(b)}
}
function roadInfo(i,gate){
 const [name,x,z,stage,fee,guide]=atlas[i],seen=farm.travel&1<<i;
 const ready=farm.stage>=stage;
 const enough=farm.coins>=fee,short=Math.max(0,fee-farm.coins);
 const body=seen?'Route open · Free travel'+(i>=3&&farm.souvenirs&1<<(i-3)?'\n'+finds7[i-3]:''):guide+
  (i>=3?'\n\n'+(ready?'Story requirement met':'Story requirement pending')+'\nOne time · '+fee+' coins'+'\n'+(short?'Still needed · '+short+' coins':'Supplies ready'):'');
 const actions=[];
 if(seen)actions.push([gate?'Enter again':'Travel here',()=>depart7(i,false),'travel7']);
 else if(gate){
  actions.push(['Confirm · '+fee+' coins',ready&&enough&&!blocked?()=>depart7(i,true):null,'pay7']);
  if(ready){
   const tier=farm.stage>=14?2:farm.stage>=11?1:0;
   const [item,count,pay]=[['wheat',3,20],['milk',2,42],['wool',2,75]][tier];
   const wait=Math.ceil((farm.jobDue-clock.elapsed)/GAME_MINUTE);
   actions.push([wait>0?'Next delivery in '+wait+' min':'Deliver '+count+' '+item+' · earn '+pay,wait<=0&&farm[item]>=count&&!blocked?()=>{
    farm[item]-=count;farm.coins+=pay;farm.jobDue=dueAfter(180);say('Road crew','Thank you for the supplies! +'+pay+' coins.')
   }:null,'job7'])
  }
 }else if(i>=3&&!farm.region)actions.push(['Show me the entrance',()=>{focusRoad=roadStart+i-3;hintLife('Follow the compass to '+name)},'track7']);
 farmPanel(name,body,actions,gate?undefined:map7)
}
function roadTalk(n){
 if(n<3){focusRoad=-1;return roadInfo(n+3,true)}
 if(n===3)return depart7([1,2,1][farm.region-1],false,true);
 const bit=1<<(farm.region-1),fresh=!(farm.souvenirs&bit);
 farm.souvenirs|=bit;
 if(fresh){farm.seedMagic++;markLife(8);soundCue(830)}
 say(atlas[farm.region+2][0],finds7[farm.region-1]+(fresh?'. A wild seed was tucked underneath.':'. Already in your atlas.'))
}
function depart7(i,pay,returning=false){
 if(screen!=='play'||trip7)return;
 const [,x,z,min,cost]=atlas[i],from=farm.region;
 if(farm.stage<min)return;
 const previous={...farm},old=player.position.clone(),yaw=player.rotation.y;
 if(pay){
  if(blocked||farm.travel&1<<i||farm.coins<cost||from||indoors||Math.hypot(old.x-x,old.z-z)>1.55)return;
  farm.coins-=cost;farm.travel|=1<<i;markLife(8)
 }else if(!returning&&!(farm.travel&1<<i))return;
 stopGame();ride='';jumping=0;focusRoad=-1;by('news').hidden=true;
 farm.region=Math.max(0,i-2);
 const dest=returning&&from===1?atlas[0]:returning?atlas[from+2]:atlas[i];
 const [a,b]=farm.region?[0,92]:dest.slice(1,3);
 if(!(farm.region?portFree(a,b,farm.region):free(a,b,false))){farm=previous;return say('Road closed','Try again after the gathering.')}
 settle(a,b,farm.region?0:Math.PI);
 if(returning&&from===1){goal[4]=.155;look=goal.slice()}
 if(farm.region){goal[3]=Math.PI;look=goal.slice()}
 save();
 if(blocked&&pay){farm=previous;settle(old.x,old.z,yaw);return say('Travel cancelled',blocked+'. Your coins are safe.')}
 trip7={i,first:pay,time:0,duration:pay?i===3?23:i===4?45:14:1.05};
 openMenu('travel');by('hud').hidden=true;
 by('roadScene').hidden=false;by('roadTitle').textContent=returning&&from===1?'Marigold Farm':atlas[farm.region?i:returning?from===2?2:1:i][0];
 by('roadSub').textContent=pay?trails[i-3]:'On the road';by('skip7').hidden=!pay;
 by('shade7').style.opacity=1;setPort();task();soundCue([330,392,440,523,294,659][i],.6)
}
function finish7(){
 if(!trip7)return;
 trip7=null;by('roadScene').hidden=true;openMenu('play');task();prompt();save()
}
function film7(dt){
 if(!trip7||suspended)return;
 const t=trip7.time+=dt,k=t/trip7.duration;
 by('shade7').style.opacity=Math.max(0,1-t/.64);
 if(k>=1)return finish7();
 if(!trip7.first)return poseCamera();
 const v=smoothWeight(k),end=smoothWeight((k-.52)/.48),r=farm.region;
 const distance=goal[5]*Math.max(1,Math.min(1.42,.85*innerHeight/innerWidth));
 const z=92-distance*Math.cos(goal[4]);
 const y=1.04+distance*Math.sin(goal[4]);
 if(r===2){
  const path=[[0,3,136,0,1,145,"Rowan’s crossing"],[0,2,148,1.85,1.5,155,"Hazel · Forest ranger"],[0,2,105,2.4,1.3,110,"Fern · Keeper of the arch"],[-15,4,110,-18,2,120,'Veil Falls'],[0,3,108,0,3,115,'The ancient ruins'],[9,2,114,10,1.6,120,'The white stag'],[.5,2,89,-2.35,1.3,94,'Oliver · Field photographer'],[0,y,z,0,1.04,92,'Whispering Woods']];
  const n=Math.min(6,Math.floor(k*7)),a=path[n],b=path[n+1],u=smoothWeight(k*7-n),q=j=>a[j]+(b[j]-a[j])*u;
  // Hide long moves through the canopy with a short dissolve between shots.
  if(n<6){
   const v=k*7-n,shot=v<.5?a:b,drift=(v<.5?v:v-1)*1.3;
   by('shade7').style.opacity=Math.max(0,1-t/.64,1-Math.abs(v-.5)*11);
   by('roadSub').textContent=shot[6];camera.position.set(shot[0]+drift,shot[1],shot[2]+drift);camera.setTarget(new V(shot[3],shot[4],shot[5]));return
  }
  by('roadSub').textContent=(u<.5?a:b)[6];camera.position.set(q(0),q(1),q(2));camera.setTarget(new V(q(3),q(4),q(5)));return
 }
 const side=r===2 ? .64:r===3?5:-5.2;
 camera.position.set(side*(1-v),y+(r===2?3.2:6.5)*(1-v),z+((r===3?101:r===2?96:95)-z)*(1-v));
 camera.setTarget(new V((r===3?-4:r===2?-1:1.35)*(1-end),1.04+(r===3?2.9:1)*(1-end),92+(r===3?16:r===2?15:9)*(1-end)))
}
by('skip7').onclick=finish7;by('map7').onclick=map7;

function roadSigns(){
 const w=workshop();
 for(const [i,[,x,z]] of atlas.slice(3).entries()){
  const c=['bc543c','438369','256f92'][i];
  for(const s of [-1,1]){
   const a=x+(i?s*1.27:0),b=z+(i?.7:s*1.75);
   w.box(a,0,b,.19,2.95,.19,w.timber);w.ball(a,2.89,b,.34,.34,.34,w.gold);
   w.box(a,1.86,b,.27,.54,.27,c)
  }
  w.box(x,2.49,z+(i?.7:0),i?3.22:.42,.37,i?.42:4.12,c);
  for(let j=-2;j<=2;j++)w.ball(x+(i?j*.51:0),2.26,z+(i?.7:j*.64),.24,.29,.24,w.gold)
 }
 w.finish('Three roads');roadSky=scene.getMeshByName('Spring sky');roadSky.layerMask|=portMask
}
function setPort(){
 const r=playing?farm.region:0;
 disposeSquare();portMesh?.dispose();token7?.dispose();portMesh=token7=null;
 camera.layerMask=indoors?0x10000000:r?portMask:0x0fffffff;
 roadSky.position.z=r?100:0;
 for(const m of [...player.getChildMeshes(),...companions.flatMap(d=>d.root.getChildMeshes()),horse,...horse.getChildMeshes(),boat,stick])m.layerMask|=portMask;
 for(const [i,d] of companions.entries())d.root.setEnabled(playing&&!indoors&&(!r||!resting(i)));
 lastPaw=null;
 if(!r)return;
 const w=workshop(),coast=r===3,wood=r===2,ground=wood?'78a055':coast?'f5d599':'deb580';
 w.box(0,-.31,100,70,.31,coast?12:62,ground);
 if(coast){
  w.box(0,-.31,84,65,.31,21,ground);const tide=workshop();tide.box(0,-.52,192,350,.45,172,'238dad');const sea=tide.finish('Azure tide');sea.material=mats[9];sea.layerMask=portMask;layers8.push(sea);
  for(let j=0;j<90;j++)w.box(27*Math.sin(j*5),-.06,106.1+j*.22,1.54,.016,.07,'80dada');
  for(let j=0;j<19;j++)w.box(0,0,106+j*.4,3.2,.08,.38,w.oak);
  for(const x of [-1.65,1.65])for(let j=0;j<4;j++)w.disc(x,0,106+j*2,.21,.73,.21,w.timber);
  for(let j=0;j<5;j++)w.disc(-8,j*1.52,102,4-j*.37,1.53,4-j*.37,j%2?w.red:w.cream);
  w.disc(-8,7.6,102,3.2,.34,3.2,w.timber);w.disc(-8,7.94,102,2.3,1.42,2.3,w.gold);w.disc(-8,9.36,102,2.86,.62,2.86,w.red);
  for(const x of [-10,8,15]){
   w.disc(x,0,111,3.33,.69,1.32,w.timber);w.disc(x,.6,111,.09,3.1,.09,w.oak);
   for(let j=0;j<12;j++)w.box(x+.07*j,.96+j*.19,111,.15,2.58-j*.19,.08,w.cream)
  }
 }
 w.box(0,.003,96,3.2,.015,19,wood?'b59961':coast?'ebc583':'f2cf97');
 for(const [x,z] of portObstacles(r)){
  if(wood){
   tree8(x,z,forest8.length);
   
   w.flowers(x-.84,0,z);continue
  }
  if(r===1)continue;
  const c=coast?'287899':z===99?w.red:z===93?w.pine:'9c5638';
  w.box(x,0,z,4,4.72,4.22,coast?'fff6db':'ffdc9e');
  for(let j=0;j<8;j++)w.box(x,4.69+j*.18,z,4.67-j*.48,.21,4.85,c);
  for(const a of [-1,0,1])w.box(x-Math.sign(x)*2,2.94,z+a*1.29,.18,1.18,.78,c);
  for(let j=0;j<9;j++)w.box(x-Math.sign(x)*2.5,2.14,z-1.8+j*.45,1.25,.24,.455,j%2?w.cream:c);
  w.box(x-Math.sign(x)*2.22,0,z,.48,1.03,3.91,w.oak)
 }
 for(let j=0;j<50;j++){
  const a=j*.126;
  if(wood||coast&&Math.cos(a)>.28)continue;
  const x=20*Math.sin(a),z=100+20*Math.cos(a);
  w.ball(x,-1,z,6,5+Math.sin(j*7)*2,6,wood?'305945':coast?'aa9573':'79a055')
 }
 if(wood){
  w.disc(-3,0,103,2,8,2,w.oak);w.ball(-3,5,103,10,7,10,'568c46');
  for(const x of [-2.5,2.5])for(let j=0;j<5;j++)w.box(x,j*.9,114,1.31,.88,1.49,j%2?'909a86':'adb29b');
  w.box(0,4.5,114,6.65,1.08,1.72,'788875');
  for(let j=0;j<95;j++)w.ball(Math.sin(j*67)*13,.08,100+Math.cos(j*31)*12,.16,.19,.16,j%2?'fff196':'c292e2')
 }else if(!coast){
  for(const [y,d,c] of [[0,4.8,'997361'],[.44,4.51,'fce4b6'],[.57,4,'47afbd'],[.61,.63,w.cream],[1.37,2.53,w.cream],[1.69,2.21,'5abfcc']])w.disc(0,y,101,d,d===.63?.8:d===4.8?.45:d===2.53?.32:.14,d,c);
  for(let j=0;j<12;j++)for(const s of [-1,1])w.ball(s*j*.158,1.88+.47*Math.sin(j*.36)-j*j*.007,101,.11,.16,.11,'9de5ee');
  const visitor=resident8('Harbour guest',5,'3868a5',portMask);
  visitor.position.set(3.2,0,101);visitor.rotation.y=-Math.PI/2;layers8.push(visitor);
  w.box(0,0,116,5,10,4,w.oak);w.disc(0,10,116,6,1,6,w.red);
  w.ball(0,6.5,113.93,3.28,3.28,.15,w.cream);
 }
 for(let j=0;j<12;j++)w.box(0,.025,87+j*.19,2.9,.055,.17,w.oak);
 for(const s of [-1,1]){w.box(s*1.58,0,87,.18,2.56,.23,w.timber);w.ball(s*1.58,2.52,87,.39,.49,.39,w.gold)}
 // Leave the view through the two lantern posts open.
 for(let j=0;j<76;j++){
  const x=3.4+Math.abs(5.9*Math.sin(2.7*j)),z=88+(j*7.89% (coast?17:25));
  if(r===1&&j%4)continue;
  const a=j%2?x:-x;
  if(r===1)w.flowers(a,0,z);
  else if(coast)w.ball(a,.01,z,.19,.09,.14,j%2?'fff3d1':'d68d68');
  else for(let k=0;k<3;k++)w.ball(a+.17*k,0,z,.41,.36+.17*k,.33,k%2?'457d43':'92b446')
 }
 if(r===1){
  for(const z of [96,109])for(let j=0;j<23;j++){
   const x=j*.8-8.8,y=4+.017*x*x;
   w.box(x,y,z,.84,.042,.05,w.timber);
   w.ball(x,y-.32,z,.32,.43,.31,[w.gold,w.red,w.blue][j%3])
  }
  for(let j=0;j<24;j++)w.disc(3.1*Math.sin(j*.262),.01,101+3.1*Math.cos(j*.262),.73,.035,.7,'f1d7aa')
 }
 w.ball(6,.15,104,.37,.43,.37,w.gold);w.flowers(6.4,0,104);
 if(r===2){birds86();build9(w)}
 if(r===1)square8(w);else region85(w,r);portMesh=w.finish(atlas[r+2][0]);portMesh.layerMask=portMask;
 const t=workshop();t.ball(0,0,0,.21,.24,.17,w.gold);token7=t.finish('Glimmer');token7.layerMask=portMask
}
function regional7(dt){
 if(!farm.region||!playing||!token7)return;
 const toss=trip7?.first&&farm.region===1&&trip7.time<5;
 const t=toss?clamp((trip7.time-3)/2,0,1):0;
 token7.position.set(toss?2.73*(1-t):6,toss?1.52+3*Math.sin(t*Math.PI):.79+.21*Math.sin(gameTime*3),toss?101:104);
 if((ambience7-=dt)<=0&&!suspended&&['play','travel'].includes(screen)){
  ambience7=5+Math.random()*6;const f=[0,660,1250,390][farm.region];
  soundCue(f,.44,.017);soundCue(f*1.25,.63,.014,.19)
 }
}

