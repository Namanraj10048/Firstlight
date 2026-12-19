const clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
const limits={quality:[0,2],resolution:[55,130],light:[75,115],shadows:[0,2],distance:[3,9],sensitivity:[30,180],music:[0,100],ambience:[0,100],sfx:[0,100]};
const prefs={quality:1,resolution:100,light:100,shadows:1,distance:5.35,sensitivity:100,music:30,ambience:27,sfx:55,muted:false};
prefs.showTime=true;
const worldRules={walk:1.78,run:3.56,savePeriod:15000};
const clock=new FarmClock();
const collisions=[
 [.68,-.34,.645],[1.207,.905,.52],[2.662,-1.16,1.18],[-4.86,-1.52,1.32],[5.15,-2.11,1.37],
 [-5.29,6.1,1.38],[5.04,6.85,1.49]
];
function free(x,z,inside=indoors,stage=farm.stage){
 if(inside)return roomFree(x,z);
 if(x>12.62)return stage>=10&&x<=19.85&&Math.abs(z-5.32)<(x<16?1.02:1.85)&&Math.hypot(x-19.1,z-5.32)>.49;
 if(x>5.34){
  if(x<7.3)return z>=4.22&&z<=5.96;
  return x<=12.62&&z>=2.03&&z<=7.31&&!(x>7.51&&x<12.48&&z<4.29)
 }
 if(x< -5.34||z>7.65||z< -4.42)return false;
 if(x> -4.39&&x< -1.45&&z>5.04&&z<6.96||Math.hypot(x+2.72,z+.87)<.69)return false;
 if(z< -2.65&&(x< -2.75||x>.33))return false;
 if(z< -3.9&&x> -1.26)return false;
 if(Math.abs(x)>1.64&&Math.abs(x)<4.59&&z>.42&&z<4.29)return false;
 return !collisions.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r)
}
const keyName='firstlight.72h.marigold';
let blocked='',notice='',lastRaw,loaded;
function valid(s){
 return (s?.version===2||s?.version===4&&validFarm(s.farm,s.elapsed))&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<1e14
  &&Array.isArray(s.position)&&s.position.length===3&&s.position.every(Number.isFinite)
  &&(s.indoors===undefined||typeof s.indoors==="boolean")&&(s.energy===undefined||Number.isFinite(s.energy)&&s.energy>=0&&s.energy<=100)&&(free(s.position[0],s.position[1],!!s.indoors,s.farm?.stage??0)||s.version===2&&!s.indoors&&Math.abs(s.position[0])<5.35&&Math.abs(s.position[1])<7.16)&&Number.isFinite(s.yaw)&&Math.abs(s.yaw)<1e6&&s.pitch>=.055&&s.pitch<=1.12&&Number.isFinite(s.pitch)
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
  }catch{notice='Display and sound settings reset'}
  for(const raw of [lastRaw,previous]){
   if(!raw)continue;
   let s;try{s=JSON.parse(raw)}catch{continue}
   if(s?.version>4){blocked='Newer save protected';return}
   if(s?.version===1)s={...s,version:2,elapsed:clock.elapsed};
   if(s?.version===3&&s.farm)s={...s,version:4,farm:{...s.farm,stage:0,deal:''}};
   if(valid(s)){
    if(!s.indoors&&!free(s.position[0],s.position[1],false,s.farm?.stage??0))s.position=[0,4.5,0];
    loaded=s;clock.elapsed=s.elapsed;if(raw!==lastRaw)notice='Recovered the backup';return
   }
  }
  if(lastRaw||previous)blocked='Invalid save protected'
 }catch{blocked='Storage unavailable'}
}
restore();
function preferences(){
 try{localStorage.setItem(keyName+'.options',JSON.stringify(prefs))}catch{blocked='Storage unavailable'}
}
function snapshot(){
 return {indoors,energy,fireBright,farm:{...farm},chapter:chapter(),objective:arrival[goalIndex()][0],version:4,elapsed:clock.elapsed,position:[player.position.x,player.position.z,player.rotation.y],yaw:storyView?.[0]??goal[3],pitch:storyView?.[1]??goal[4],visited}
}
function save(){
 if(!playing||!window.done||screen==='passage'&&!completedPassage)return;
 try{
  if(!blocked&&localStorage.getItem(keyName)!==lastRaw)blocked='Another tab saved. Reload to continue.';
  if(!blocked){
   const next=snapshot();
   if(!valid(next))throw Error();
   if(lastRaw&&loaded&&!notice)localStorage.setItem(keyName+'.previous',lastRaw);
   const raw=JSON.stringify(next);localStorage.setItem(keyName,raw);
   lastRaw=raw;loaded=next;notice='';preferences()
  }
 }catch{blocked='Save unavailable'}
 by('saveText').textContent=blocked||'Saved in this browser';
 by('save').textContent=blocked||'Saved';
 savedAt=performance.now();
}
