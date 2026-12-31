const clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
const limits={quality:[0,2],resolution:[50,150],size451:[0,5],fps451:[0,3],target451:[0,2],grass451:[0,2],ao451:[0,3],reflect451:[0,3],aa451:[0,3],light:[75,115],shadows:[0,3],distance:[3,9],sensitivity:[30,180],music:[0,100],ambience:[0,100],sfx:[0,100],steps47:[0,100],calls47:[0,100],alerts47:[0,100]};
const prefs={quality:1,resolution:100,light:100,shadows:2,size451:0,fps451:0,target451:0,grass451:1,ao451:2,reflect451:2,aa451:0,bloom451:false,adaptive451:false,counter451:false,custom451:false,distance:5.35,sensitivity:100,music:30,ambience:27,sfx:55,muted:false,steps47:82,calls47:75,alerts47:90,duck47:true,calm55:false,captions55:false};
prefs.showTime=true;
const worldRules={walk:2.225,run:4.45,savePeriod:15000};
const clock=new FarmClock();
const collisions=[
 [1.36,-.68,.74],[2.414,1.81,.59],[5.324,-2.32,1.25],
 [-5.44,-1.74,.81],[20,5.68,.76],[20,15.76,.78]
];
function free(x,z,inside=indoors,stage=farm.stage){
 if(!inside&&z>=80)return portFree(x,z,farm.region);
 return inside&&farm.shed85?shedFree85(x,z):inside&&farm.shop?shopFree8(x,z):inside?roomFree(x,z):onFarm(x,z,stage)&&!nearLamp(x,z)&&!siteBlocked(x,z)
}
function nearLamp(x,z){
 return lampSites.some(([a,b])=>(a-x)**2+(b-z)**2<.33**2)
}
const slotKey13=i=>'firstlight.72h.marigold'+(i===1?'':'.farm'+i);
let slot13=1;
try{const i=Number(sessionStorage.getItem('firstlight.slot'));if(i===2||i===3)slot13=i}catch{}
const keyName=slotKey13(slot13);
let blocked='',notice='',lastRaw,loaded;
function valid(s){
 if(s?.layout37&&!valid37(s))return false;
 return (s?.version===2||valid16(s)&&valid11(s.farm)&&valid10(s.farm)&&valid9(s.farm,s.elapsed)&&valid86(s.farm)&&s.farm.answer88<=2&&s.farm.stories88<=65535&&(!s.farm?.shed85||s.indoors&&!s.farm.region&&!s.farm.shop&&!s.farm.home&&[7,8].includes(s.farm.shed85)&&!!(s.farm.projects&(s.farm.shed85===7?1:4)))&&(!s.farm?.region||!!s.farm.shop===!!s.indoors)&&(!s.farm?.shop||!s.farm.home)&&(!s.farm?.home||s.indoors)&&validFarm(s.farm,s.elapsed))&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<1e14
  &&Array.isArray(s.position)&&s.position.length===3&&s.position.every(Number.isFinite)
  &&(s.indoors===undefined||typeof s.indoors==="boolean")&&(s.energy===undefined||Number.isFinite(s.energy)&&s.energy>=0&&s.energy<=capacity86(s.farm))&&((s.farm?.shed85?shedFree85(...s.position):s.farm?.shop?shopFree8(...s.position):s.farm?.region?portFree(...s.position.slice(0,2),s.farm.region):s.position[1]<80&&(s.indoors&&s.layout37?.room&&!s.farm?.home?floor37(...s.position):free(s.position[0],s.position[1],!!s.indoors,s.farm?.stage??0)))||s.version===2&&!s.indoors&&Math.abs(s.position[0])<5.35&&Math.abs(s.position[1])<7.16)&&Number.isFinite(s.yaw)&&Math.abs(s.yaw)<1e6&&s.pitch>=.055&&s.pitch<=1.12&&Number.isFinite(s.pitch)
  &&(s.objective===undefined||s.version===2&&['garden','home'].includes(s.objective)||arrival.some(a=>a[0]===s.objective))&&Number.isSafeInteger(s.visited)&&s.visited>=0&&s.visited<=31
}
function restore(){
 try{
  const previous=localStorage.getItem(keyName+'.previous');
  lastRaw=localStorage.getItem(keyName);
  const rawPrefs=localStorage.getItem(keyName+'.options');
  try{
   const r=JSON.parse(rawPrefs);
   for(const k in prefs){
    if(typeof prefs[k]==='boolean'&&typeof r?.[k]==='boolean')prefs[k]=r[k];
    if(limits[k]&&Number.isFinite(r?.[k])){
     const n=clamp(r[k],...limits[k]);
     prefs[k]=k==='distance'?n:Math.round(n)
    }
   }
   if(r&&r.size451===undefined){
    prefs.size451=5; prefs.grass451=prefs.quality;
    prefs.ao451=prefs.shadows=[0,2,3][prefs.shadows];
    prefs.custom451=true
   }
  }catch{notice='Display and sound settings reset'}
  for(const raw of [lastRaw,previous]){
   if(!raw)continue;
   // A damaged legacy checkpoint must not prevent trying the backup.
   try{
   let s=JSON.parse(raw);
   if(s?.version>27){blocked='Newer save protected';return}
   if(s?.version===2||s?.version===1)delete s.farm;
   if(s?.version===1)s={...s,version:2,elapsed:clock.elapsed};
   if(s?.version===3&&s.farm)s={...s,version:4,farm:{...s.farm,stage:0,deal:''}};
   if(s?.version===2||s?.version===4){
    migratePosition(s);
    if(s.version===4)s.version=5
   }
   if(s?.version===5&&s.farm){
    if(!s.indoors&&Array.isArray(s.position)&&Math.hypot(s.position[0]+9.72,s.position[1]+3.048)<1.12){
     s.position=[-8.45,-3.048,s.position[2]]
    }
    s={...s,version:6,farm:{...s.farm,...finaleDefaults()}}
   }
   if(s?.version===6&&s.farm&&typeof s.farm==='object'&&s.farm.tended===undefined)s.farm.tended=false;
   if(s?.version===6&&!s.indoors&&Array.isArray(s.position)&&s.position.length===3&&s.position.every(Number.isFinite)&&nearLamp(...s.position)){
    const [x,z,yaw]=s.position;
    for(let i=0;i<32;i++){
     const a=x+.46*Math.cos(i*.4),b=z+.46*Math.sin(i*.4);
     if(free(a,b,false,s.farm?.stage??0)){s.position=[a,b,yaw];break}
    }
   }
   if(s?.version===6&&s.farm&&typeof s.farm==='object'&&!Array.isArray(s.farm)){
    upgradeStory(s.farm);s.version=7
   }
   if(s?.version===7&&s.farm&&typeof s.farm==='object'){
    Object.assign(s.farm,gardenDefaults());s.version=8;
    if(!s.indoors&&Array.isArray(s.position)&&Math.abs(s.position[0]-deepX)<1.5&&Math.abs(s.position[1]-deepZ)<1.02)
     s.position=[-5.82,13.6,s.position[2]]
   }
   if(s?.version===8&&s.farm&&typeof s.farm==='object'){
    Object.assign(s.farm,dogDefaults());s.version=9
   }
   if(s?.version===9&&s.farm&&typeof s.farm==='object'){
    Object.assign(s.farm,farmDefaults());s.version=10;
    if(!s.indoors&&Array.isArray(s.position)&&s.position.length===3&&s.position.every(Number.isFinite)&&siteBlocked(...s.position)){
     const [x,z,yaw]=s.position;
     for(const dz of [-1.8,1.8,-2.8])if(free(x,z+dz,false,s.farm.stage)){s.position=[x,z+dz,yaw];break}
    }
   }
   if(s?.version===10&&s.farm){Object.assign(s.farm,lifeDefaults());s.version=11}
   if(s?.version===11&&s.farm){Object.assign(s.farm,roadDefaults(s));s.version=12}
   if(s?.version===12&&s.farm){
    Object.assign(s.farm,marketDefaults());s.version=13;
    if(Number.isSafeInteger(s.farm.stone)&&s.farm.stone>0&&s.farm.stone<=24)s.farm.coins+=s.farm.stone*2;
    delete s.farm.stone;delete s.farm.stoneTime;delete s.farm.woodTime;
    if(s.farm.projects&16){s.farm.coins+=45;s.farm.projects-=16;notice='45 coins returned'}
    if(!s.indoors&&s.farm.region===1&&Array.isArray(s.position)&&!portFree(...s.position.slice(0,2),1))s.position=[0,92,0]
   }
   if(s?.version===13&&s.farm){
    Object.assign(s.farm,newPlots83());s.version=14;
    if(!s.indoors&&!s.farm.region&&Array.isArray(s.position)&&s.position.every(Number.isFinite)){
     const [x,z]=s.position;
     if(farmSites.slice(2).some(([,a,b])=>Math.abs(x-a)<1.47&&Math.abs(z-b)<.99))s.position[1]=14.9
    }
   }
   if(s?.version===14&&s.farm){Object.assign(s.farm,extension85());s.version=15;
    if(s.farm.region===3&&Array.isArray(s.position)&&[-12,-6,5,12].some(x=>Math.hypot(s.position[0]-x,s.position[1]-105.74)<.62))s.position[1]=104.8
   }
   if(s?.version===15&&s.farm){Object.assign(s.farm,defaults86());s.version=16}
   if(s?.version===16&&s.farm){
    Object.assign(s.farm,additions88());s.version=17;
    if(!s.indoors&&!s.farm.region&&(s.farm.projects&128)&&Array.isArray(s.position)&&Math.abs(s.position[0]-8)<1.48&&Math.abs(s.position[1]-22)<1)s.position[1]=20.75
   }
   if(s?.version===17&&s.farm){
    Object.assign(s.farm,defaults9(),{xp9:Math.min(108,(s.farm.harvests||0)*4+(s.farm.perfect86||0))});s.version=18;
    if(s.farm.region===2&&Array.isArray(s.position)&&!portFree(...s.position.slice(0,2),2))s.position=[0,92,0]
   }
   if(s?.version===18&&s.farm){
    Object.assign(s.farm,coastDefaults());s.version=19;
    if(s.farm.region===3&&Array.isArray(s.position)&&!free10(...s.position))s.position=[0,92,0]
   }
   if(s?.version===19&&s.farm){
    Object.assign(s.farm,defaults11());s.version=20
   }
   migrate16(s);
   if(valid(s)){
    clock.offset16=s.offset16||0;clock.rate16=s.rate16||1;
    if(!s.indoors&&!s.farm?.region&&!free(s.position[0],s.position[1],false,s.farm?.stage??0))s.position=[0,4.5,0];
    loaded=s;clock.elapsed=s.elapsed;if(raw!==lastRaw)notice='Recovered the backup';return
   }
   }catch{continue}
  }
  if(lastRaw||previous)blocked='Invalid save protected'
 }catch{blocked='Storage unavailable'}
}

// An options or first recovery-copy failure must not undo a committed farm.
let optionsWarning50='',backupWarning50='';
const retry50='Save failed. Free browser space and choose Save here to retry.';
const saveStatus50=()=>blocked||[backupWarning50,optionsWarning50].filter(Boolean).join(' ')||'Saved in this browser';
function preferences(){
 try{localStorage.setItem(keyName+'.options',JSON.stringify(prefs));optionsWarning50=''}
 catch{optionsWarning50='Settings could not be stored.'}
}
// Hold a per-farm writer lease for a playing tab. The raw-save check also protects
// browsers without Web Locks and detects edits from older builds.
let owner60=false,acquiring60=false,release60;
function claim60(action){
 if(owner60||!navigator.locks?.request)return action();
 if(acquiring60)return;
 acquiring60=true;
 const unavailable=()=>{
  acquiring60=false;
  if(!blocked){
   blocked='Another tab is using this farm. Close it and reload.';
   by('startText').textContent='Reload farm '+slot13;
   by('start').onclick=()=>location.reload()
  }
  by('resumeLine').textContent=blocked;by('save').textContent=blocked;
  if(by('saves13')?.open)by('saves13').close()
 };
 navigator.locks.request('firstlight-write-'+keyName,{ifAvailable:true},lock=>{
  acquiring60=false;
  if(!lock)return unavailable();
  owner60=true;
  const held=new Promise(resolve=>release60=resolve);
  try{action()}catch(e){owner60=false;release60();throw e}
  return held
 }).catch(unavailable)
}
function yieldFarm60(){if(owner60){owner60=false;release60()}}
window.addEventListener('pageshow',e=>{if(e.persisted&&playing&&!owner60&&navigator.locks?.request)location.reload()});
function manualSave50(){
 // A retry still checks the primary against lastRaw. Never lift a stale-tab or version guard.
 if(blocked===retry50)blocked='';
 save()
}
function snapshot(){
 return {layout37:save37(),indoors,energy,fireBright,farm:{...farm},chapter:chapter(),objective:arrival[goalIndex()][0],version:27,offset16:clock.offset16,rate16:clock.rate16,elapsed:clock.elapsed,position:[player.position.x,player.position.z,petScene?.start??player.rotation.y],yaw:storyView?.[0]??goal[3],pitch:storyView?.[1]??goal[4],visited}
}
function save(checkpoint){
 if(screen==='festival38'||navigator.locks?.request&&!owner60)return;
 if(activityNow83&&checkpoint!==activityNow83||!playing||!window.done||screen==='supper'||screen==='raising'||screen==='passage'&&!completedPassage)return;
 try{
  if(!blocked&&localStorage.getItem(keyName)!==lastRaw)blocked='Another tab saved. Reload to continue.';
  if(!blocked){
   const next=snapshot();
   if(activityNow83&&checkpoint===activityNow83)next.position=[checkpoint.origin.x,checkpoint.origin.z,checkpoint.yaw];
   if(!valid(next))throw Error();
   // Only rotate a successfully loaded checkpoint. Preserve a recovered backup.
   if(lastRaw&&loaded&&notice!=='Recovered the backup')localStorage.setItem(keyName+'.previous',lastRaw);
   const raw=JSON.stringify(next);
   localStorage.setItem(keyName,raw);
   const initial=!loaded;
   lastRaw=raw;loaded=next;notice='';backupWarning50='';
   if(initial){
    try{localStorage.setItem(keyName+'.previous',raw)}
    catch{backupWarning50='Farm saved. Recovery copy pending.'}
   }
   preferences()
  }
 }catch{blocked=retry50}
 by('saveText').textContent=saveStatus50();
 by('save').textContent=blocked===retry50?'Save failed · Pause to retry':blocked||(optionsWarning50||backupWarning50?'Saved · Check pause menu':'Saved');
 savedAt=performance.now();
}
