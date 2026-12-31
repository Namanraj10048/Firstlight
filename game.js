let player,mode=0,terrain,level=1,lastLOD=[],lastDisplay=0,lastTime=0,savedAt=0,startedAt=0;
let goal=titleCamera(),look=goal.slice(),visited=0,near=-1;
const points=[
 ['Pip',.68,-.34,1.66,'Talk to Pip','You made it! That blue door is yours. Take the stepping stones through the gap in the fence.','Clover thinks she owns the path. She’ll let you by if you give her a little room.'],
 ['Buttercup',2.662,-1.16,2.05,'Greet Buttercup','Buttercup flicks an ear and leans closer. Her nose is cool against your hand.'],
 ['Clover',1.207,.905,1.16,'Greet Clover','Clover pauses halfway through a peck, decides you have no crumbs, and carries on.'],
 ['The cottage',-2,-4.84,1.55,'Read the note','“I fixed the latch and left the key under the pot. Welcome home.”  — Elias'],
 ['Kitchen garden',0,2.4,1.04,'Inspect the beds','A neat row of turnips. Someone has marked each bed with a tiny painted stone.'], 
 ['Elias',-2.72,-.87,1.5,'Talk to Elias'],
 ['Martha',10,2.84,2.56,'Meet Martha'],
 ['Turnip bed',-2.91,6,2.04,'Inspect the soil']
];
points.push(...villagePoints);
installMap();installStops();
const deepId=points.push(['Deep bed',deepX,deepZ,2.08,'Inspect deep bed'])-1;
const farmStart=points.length;points.push(...farmSites);townPoints();installRoads();locations8();castStart11=points.length;points.push(...party11,['Nell',-1.85,12.2,1.9,'Meet Nell']);
function distanceTo(i){
 const p=player.position,[,x,z]=points[i];
 return i===4?Math.hypot(Math.max(0,3.84-Math.abs(p.x),Math.abs(p.x)-8.46),Math.max(0,Math.abs(p.z-z)-3.16)):Math.hypot(x-p.x,z-p.z)
}
function nearest(){
 let selected=-1,best=1;
 if(farm.region===3){if(inWater())return -1;const id=near10();if(id>=0)return id}
 if(farm.region===1)return nearest8();
 if(farm.region===2){if(inWater())return -1;const j=near9();if(j>=0)return j;const i=forestNear();if(i>=0)return i}
 if(farm.region){
  for(let i=roadStart+3;i<first8;i++)if(distanceTo(i)<points[i][3])return i;
  return -1
 }
 if(!indoors&&player.position.z>=29.48&&player.position.z<30.4){const door36=homeX.findIndex(x=>Math.abs(player.position.x-x)<.72);if(door36>=0)return townBase+door36}
 const shop35id=near35();if(shop35id>=0)return -40-shop35id;
 if(nearMuseum30())return -20;
 const pet18=close18();if(pet18>=0)return -4-pet18;
 if(farm.thread11==='seat'&&distanceTo(castStart11+3)<1.9)return castStart11+3;
 const guest=partyNear11();if(guest>=0)return guest;
 const destination=farm.finished?-1:objective()[3];
 if(activeStop()&&distanceTo(destination)<points[destination][3])return destination;
 points.forEach((row,i)=>{
  if(i>=first8||i>=roadStart+3||i===townBase+10&&inWater())return;
  if(i===10&&farm.stage<7)return;
  if(i>=8&&i<farmStart&&i!==10&&i!==deepId&&destination!==i)return;
  const distance=distanceTo(i)/row[3];
  if(i===7&&player.position.z<9.2)return;
  if(distance<best){best=distance;selected=i}
 });
 return selected
}
function prompt(){
 const next=farm.shed85?shedNear85():farm.shop?(player.position.z>1.87?0:player.position.z<1?1:-1):indoors?roomNear():shoreExit85()?-3:shore8()?-2:nearest();
 if(focusRoad>=0&&!indoors&&!farm.region&&(next===focusRoad||focusRoad===townBase+10&&shore8()))focusRoad=-1;
 if(!indoors){
  for(const [index,bit] of [[0,1],[5,2],[10,8]]){
   points[index][4]=(farm.stage===17&&!(farm.guests&bit)?'Greet ':'Talk to ')+points[index][0]
  }
  points[1][4]='Care for Buttercup';points[2][4]='Care for Clover';
  points[11][4]=farm.stage===15?'Raise the arch':'Open east gate';
  points[8][4]=farm.stage===14?'Braid the willow':farm.stage===8?'Build drying rack':'Hang thyme';
  points[3][4]=farm.letter?'Enter cottage':'Read the note';
  points[4][4]=farm.berries||player.position.x>0?'Inspect the beds':'Pick berries';
  points[6][4]=farm.stage===17&&!(farm.guests&4)?'Greet Martha':farm.stage===13&&farm.route==='crew'?'Ask about ropes':farm.stage===1?'Discuss the price':farm.lesson?'Trade with Martha':'Meet Martha';
  points[deepId][4]=farm.gift?gardenLabel():"Inspect deep bed";
  points[7][4]=!farm.lesson?'Inspect the soil':farm.turnSoil?'Shovel the turnip row':!farm.readyAt?'Plant turnips':clock.elapsed>=farm.readyAt?'Harvest turnips':'Tend turnips'
 }
 const label=next<=-40?label35(-40-next):!indoors&&next>=0&&next===destination11()&&ready11()?row11()[3]:next===-3?(farm.region===3?'Leave the water':'Exit pond'):next===-2?(bought(6)&&!farm.region?'Swim or launch boat':'Swim') :next===-20?'Visit museum':next<=-4?'Care for '+herd18[-4-next][0]:next<0?'':farm.shed85?next?(farm.shed85===7?'Collect wild seed':'Collect milk'):'Go outside':farm.shop?next?'Talk to '+shops8[farm.shop-1][1]:'Leave '+shops8[farm.shop-1][0]:indoors&&farm.home?next?"Chat with "+villagerNames[farm.home-1]:"Return to Lantern Row":indoors?label37(next):activeStop()?.[1]===next?objective()[1]:points[next][4];
 if(next!==-1&&(next!==near||by('prompt').dataset.label!==label)){const el=by('prompt');el.dataset.label=label;el.innerHTML='<kbd>'+binding85('KeyE')+'</kbd>'+el.dataset.label}
 near=next;
 by('map7').hidden=indoors||!by('bubble').hidden;by('dogs').hidden=indoors||!by('bubble').hidden||next>=0||mode!==0;
 const hidePrompt=near===-1||!by('bubble').hidden;
 const hideHint=!hidePrompt||!by('bubble').hidden||(!indoors&&performance.now()-startedAt>13000);
 if(by('prompt').hidden!==hidePrompt)by('prompt').hidden=hidePrompt;
 if(by('hint').hidden!==hideHint)by('hint').hidden=hideHint
}
let storyView=null;
function frameScene(a,b,r){
 if(!storyView)storyView=goal.slice(3);
 goal.splice(3,3,a,b,r)
}
function closeTalk(){if(storyView){goal.splice(3,3,...storyView);storyView=null}by('bubble').hidden=true;pad.clear();if(playing)canvas.focus();if(playing&&screen==='play'&&farm.opened<chapter())chapterPage()}
function talk(normal=false){
 if(!by('bubble').hidden){closeTalk();return}
 if(screen!=='play')return;if(farm.shed85){const n=shedNear85();return n===0?shedDoor85(0):n===1?townTalk(farm.shed85,true):undefined}if(farm.shop){prompt();return near===0?door8(-1):near===1?counter8():undefined}if(indoors)return interact37();
 if(shoreExit85())return farmPanel(farm.region===3?'Azure Coast':farm.region===2?'Veil Falls':'Lantern Pond','Step out onto the bank?',[[farm.region===3?'Return to shore':'Exit pond',bank85,'exit85'],['Stay in the water',()=>{},'stay85']]);
 if(shore8())return swim8();const i=nearest();if(i<=-40)return open35(-40-i);if(i===-20)return museum30();if(i<=-4)return animal18(-4-i);if(i<0)return;if(i===3&&farm.letter)return crossDoor(true);
 if(normal!==true&&i===destination11())return interact11(i);
 if(i===castStart11+3)return say('Nell','I can hear the bells but I can’t see the table.');
 if(i>=castStart11)return guest11(i-castStart11);
 if(i>=start10)return coastTalk(i-start10);
 if(i>=start9)return woodsTalk9(i-start9);
 if(i>=treeStart8)return fell8(i-treeStart8);
 if(i>=first8)return squareTalk(i-first8);
 if(i>=roadStart)return roadTalk(i-roadStart);
 if(i>=townBase)return townTalk(i-townBase);
 if(i>=farmStart){player.rotation.y=Math.atan2(points[i][1]-player.position.x,points[i][2]-player.position.z);return farmAction(i-farmStart)}
 if(i===deepId){player.rotation.y=Math.atan2(deepX-player.position.x,deepZ-player.position.z);return deepField()}
 faceSpeaker(i);
 const v36=castIds.indexOf(i);
 if(v36>=0&&!priority36(i)&&farm['asked22_'+v36]&&farm['done22_'+v36]!==day69()){
  player.rotation.y=Math.atan2(points[i][1]-player.position.x,points[i][2]-player.position.z);
  return book82(villagerNames[v36],greet36(v36,true),[...(v36===2&&farm.lesson&&farm.martha?[['Buy or sell',()=>trade(),'trade58']]:[]),['Deliver or review request',()=>request22(v36),'review36'],['Continue conversation',()=>{faceSpeaker(i);meet(i)},'continue36'],...choices48(v36)],()=>{})
 }
 meet(i)
}
// Consume the click before underlying HUD controls receive it.
document.addEventListener('click',e=>{
 if(screen!=='play'||by('bubble').hidden||e.target===by('chat48'))return;
 e.preventDefault();e.stopPropagation();closeTalk();prompt()
},true);
by('prompt').onclick=talk;by('dismiss').onclick=closeTalk;
by('start').onclick=()=>{
 sound.init();
 claim60(startFarm60)
};
function startFarm60(){
 resetJobs47();sound.step(.4);playing=true;load37(loaded?.layout37);if(!loaded){
  setRoom(false);player.position.set(-.56,0,8.24);player.rotation.y=Math.PI;
  clock.offset16=0;clock.rate16=1;farm=newFarm();visited=0;energy=100;fireBright=true;step=0;
  clock.elapsed=calendarConfig.dayMs*calendarConfig.startHour/24;clock.last=null;refreshDay()
 }
 if(loaded){
  energy=loaded.energy??100;fireBright=loaded.fireBright??true;setRoom(!!loaded.indoors);
  const [x,z,a]=loaded.position;player.position.set(x,0,z);player.rotation.y=a;visited=loaded.visited;resumeFarm(loaded)
 }
 goal=[player.position.x,1.04,player.position.z,loaded?.yaw??0,loaded?.pitch||.155,prefs.distance];
 if(loaded)look=goal.slice();
 reset46();slotStamp="";focusRoad=-1;setPort();insideShop();dress8();refreshVillage();updateTown();showHost();showCrop();reset36();near=-1;startedAt=savedAt=performance.now();openMenu('play');task();prompt();sound.mix();
 lastPaw=null;if(!loaded)startOpening();else if(farm.opened<chapter())chapterPage();
 if(blocked)by('save').textContent=blocked;
 save()
};
window.onresize=()=>{quality();if(!playing)goal=titleCamera()};
// Split only opaque, immobile scenery. Babylon culls each occupied cell against
// the current camera, preserving faces on cell boundaries and all interactions.
function scenery41(){
 const names=new Set(['Summer garden','Lantern Row','East path','Market lane and seed bed','Lane lanterns','Cedar posts and flax rope']);
 for(const mesh of scene.meshes){
  if(!names.has(mesh.name)||mesh.subMeshes.length!==1)continue;
  // Count first, then scatter into one stable index buffer. Keep every
  // triangle intact. Tighter garden cells reject more off-camera crops.
  const pos=mesh.getVerticesData('position'),idx=mesh.getIndices(),cells=new Map();
  const step=mesh.name==='Summer garden'?4:8,groups=new Uint16Array(idx.length/3);
  const counts=[],offsets=[];
  for(let j=0;j<idx.length;j+=3){
   const v=idx[j]*3,key=Math.floor(pos[v]/step)*1000+Math.floor(pos[v+2]/step);
   let cell=cells.get(key);
   if(cell===undefined){cell=cells.size;cells.set(key,cell);counts.push(0)}
   groups[j/3]=cell;counts[cell]+=3
  }
  if(cells.size<2)continue;
  let offset=0;
  for(const count of counts){offsets.push(offset);offset+=count}
  const sorted=new Uint32Array(idx.length);
  for(let j=0;j<idx.length;j+=3){
   const cell=groups[j/3],at=offsets[cell];
   sorted[at]=idx[j];sorted[at+1]=idx[j+1];sorted[at+2]=idx[j+2];offsets[cell]+=3
  }
  mesh.setIndices(sorted);mesh.releaseSubMeshes();offset=0;
  for(const count of counts){B.SubMesh.CreateFromIndices(0,offset,count,mesh);offset+=count}
  mesh.freezeWorldMatrix()
 }
}
function tick(){
 if(document.hidden)return;
 // The document timeline supplies this frame's rAF timestamp even when GPU work
 // delays entry into the render callback. Keep saves and calendar on wall time.
 const now=performance.now(),frame=document.timeline?.currentTime??now;
 if(['pause','options','welcome'].includes(screen)&&frame-lastTime<31)return;
 if(!frame451(frame))return;
 const elapsed83=Math.max(0,(frame-lastTime)*.001),dt=Math.min(elapsed83,.1);
 lastTime=frame;
 let stepX=0,stepZ=0;
 syncClock(now);refreshDay();refreshFarm();sound.river();updateLights();
 if(screen==='play'&&!suspended){
  const {x,z}=player.position;
  move(dt);goal[0]=player.position.x;goal[2]=player.position.z;
  stepX=goal[0]-x;stepZ=goal[2]-z;
  markRoads();showCrop();
  if(now-savedAt>worldRules.savePeriod)save();
  if(!blocked&&now-savedAt>1550&&by('save').textContent)by('save').textContent=''
 }
 scene.animationsEnabled=!!(screen==='travel'&&farm.region===3&&trip7?.first&&!suspended)||!playing||(screen==='play'||screen==='passage'||screen==='raising'||screen==='supper'||screen==='homecoming'||inCinema())&&!suspended;
 // Integrate follow lag along the actual displacement, including slides around
 // collisions. Treating every stride as an instantaneous jump pumps the zoom
 // when the display alternates long and short frames.
 const ease=-Math.expm1(-dt*9);
 // On reversal spend the residual follow lag before letting the camera
 // change direction. A short tap should never push it the other way.
 const travel2=stepX*stepX+stepZ*stepZ;
 const along=travel2?((goal[0]-look[0])*stepX+(goal[2]-look[2])*stepZ)/travel2:0;
 const correction=dt>0?ease/(9*dt)-(1-ease):0;
 for(let i=0;i<6;i++)look[i]+=(i===3?shortArc(goal[i]-look[i]):goal[i]-look[i])*ease;
 const follow52=travel2&&along*ease<correction?along*ease:correction;
 look[0]-=stepX*follow52;look[2]-=stepZ*follow52;
 animateSpeakers(dt);stageMeeting();dogTick(dt);if(screen==="play"&&!suspended){
  fieldPlay(dt);streetTime(dt);
  // Read the same resident positions that this frame will draw.
  prompt()
 }
 tickDust(dt);weatherTick(dt);regional7(dt);squareTick(dt);fallFrame8(dt);drawSlots();if(activityNow83)tick83(clamp(elapsed83,0,.4));else if(fitting81)mirror81();else if(screen==='travel')film7(dt);else if(screen==='petting')petFrame(dt);else if(inCinema())filmCamera(now);else if(screen==='tour')flyover();else if(['raising','supper','homecoming'].includes(screen))eventCamera();else poseCamera(frame);if(!indoors&&!farm.region)trees(false);wayfinding();
 terrain.setVector3('eye',camera.position);terrain.setVector3('hero',player.position);
 if(line36&&(screen!=='play'||indoors||farm.region||!by('bubble').hidden))line36.hidden=true;
 living88(dt);tick9();coastTick10(dt);tick11();draw46();render87(dt);weatherArt16();air14();life15(dt);tick18();draw19();draw57();draw23();draw59();draw30();batches39(dt);tick24();draw35();rooms37();draw38();engine._drawCalls.fetchNewFrame();scene.render();landmarks83();markers91();
 if(!by('inspect').hidden&&now-lastDisplay>400){
  lastDisplay=now;
  by('inspect').textContent=[rate451+' FPS · '+engine.getRenderWidth()+' × '+engine.getRenderHeight(),
   engine._drawCalls.current+' draws · '+Math.round(scene.getActiveIndices()/3).toLocaleString()+' triangles',
   'M60 · Babylon '+B.Engine.Version+' · WebGL '+measure.webgl,
   (measure.firstView/1000).toFixed(2)+' s to title · '+(blocked||'Browser save')].join('\n')
 }
}
(async()=>{
 if(window.bootFailed42)return;
 const phase=text=>by('phase42').textContent=text;
 phase('Preparing the valley');loadProgress(8);quality();poseCamera();
 // Fetch the cast and planting in parallel. Import meshes in bounded groups.
 const cast=['Newcomer','Pip','Buttercup','Clover'];
 const plants=['OrchardTree','DistantTree','Boxwood','Fence','Marigold','Turnip','Poppy','Grass'];
 for(const key of [...cast,...plants])script(key).catch(niceError);
 await Promise.all([meadow(),batch(['Vale','Cottage','Beds'],attach)]);
 // Submit the first scene's shaders to the driver while we build the
 // village. The final readiness check still covers all material variants.
 const warm51=(mat,mesh,instances=false)=>mat.isReadyForSubMesh(mesh,mesh.subMeshes[0],instances);
 for(const m of scene.meshes)if(m.material===terrain||m.material===skyLight)warm51(m.material,m);
 for(const key of ['Vale','Cottage','Beds']){
  const m=lib[key].meshes[0];warm51(m.material,m)
 }
 phase('Meeting the neighbours');await batch(cast,attach);
 player=lib.Newcomer.root;
 warm51(mats[0],lib.Newcomer.meshes[0]);warm51(mats[13],lib.Pip.meshes[0]);
 tailor451();player.rotation.y=-.13;
 phase('Planting the countryside');await batch(plants,attach);
 for(const key of ['Grass','Boxwood','OrchardTree']){
  const m=lib[key].meshes[0];warm51(m.material,m,true)
 }
 await batch(['Martha','Elias'],attach);
 if(window.bootFailed42)return;
 // Yield between dependent groups so progress, cancellation and retry
 // stay responsive even on slower devices. Do not start play on a partial map.
 const progress51=async(text,percent)=>{
  phase(text);loadProgress(percent);
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(window.bootFailed42)throw Error('Loading interrupted')
 };
 await progress51('Planting the garden',93);summer();
 await progress51('Getting the cottage ready',94);cast455();cottage455();marketScene();buildRoots();
 await progress51('Lighting the paths',95);buildVillage();buildLights();countryside32();
 await progress51('Gathering the neighbours',96);prepareSpeakers();buildKeepsakes();buildDogs();
 await progress51('Opening the village',97);buildFarm();character455(sheep84);buildTown();plates84();roadSigns();crossroads8();showCrop();scenery41();banks451();boundaries53();quality();
 phase('Finishing the lighting');loadProgress(98);tick();await scene.whenReadyAsync();
 if(window.bootFailed42)return;
 tick();loadProgress(100);phase('Ready');clearTimeout(slow42);
 by('boot').classList.add('depart');setTimeout(()=>by('boot').hidden=true,460);
 measure.firstView=performance.now();window.done=true;openMenu('welcome');
 engine.runRenderLoop(tick);loadPhotos51()
})().catch(niceError)

// One-click restart. Keep the last run separate from the rotating recovery save.
by('restart').onclick=()=>claim60(restartFarm60);
function restartFarm60(){
 if(screen!=='welcome'||!loaded||blocked)return;
 try{
  if(localStorage.getItem(keyName)!==lastRaw){
   by('resumeLine').textContent='Progress changed in another tab. Reload before starting again.';return
  }
  localStorage.setItem(keyName+'.beforeRestart',JSON.stringify(loaded))
 }catch{
  by('resumeLine').textContent='Could not back up this save. Free some browser storage and retry.';return
 }
 loaded=null;notice='';speakerId=-1;storyView=null;
 by('start').click()
}
