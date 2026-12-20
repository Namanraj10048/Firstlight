let previousMinute='',previousLight='',suspended=false;
const staminaCost=base=>base*.5;
function syncClock(now=performance.now()){
 const before=clock.elapsed;clock.sample(now,playing&&screen==='play'&&!document.hidden&&!suspended);
 energy=Math.max(0,energy-staminaCost((clock.elapsed-before)*100/calendarConfig.dayMs))
}
function calendarText(d=clock.read()){
 return d.season+' · Day '+d.day+' · Year '+d.year
}
function refreshDay(){
 const d=clock.read(),m=d.minute;
 const key=[d.dayNumber,m,prefs.showTime,playing,prefs.light].join('/');
 if(key!==previousMinute){
  const digits=n=>String(n).padStart(2,'0');
  by('date').textContent=d.season+' · Day '+d.day;
  by('time').textContent=prefs.showTime?digits(Math.floor(m/60))+':'+digits(m%60):'';
  by('calendar').textContent=calendarText(d);
  previousMinute=key
 }
 // Continuous dawn/dusk tint for the foundation. Day length varies smoothly with season.
 const phase=(d.day-1+d.fraction)/calendarConfig.seasonDays;
 const angle=(d.index+phase-.5)*Math.PI/2;
 const sun=playing?-Math.cos(2*Math.PI*d.fraction)+.15*Math.sin(angle):1;
 const day=clamp((sun+.26)*2.16,0,1),gold=Math.max(0,1-Math.abs(sun-.04)*3.3);
 const light=[day.toFixed(4),gold.toFixed(4),prefs.light,indoors].join('/');
 if(light===previousLight||!terrain)return;
 previousLight=light;
 by('phase').setAttribute('href',day<.38?'#moon':'#sun');
 const tint=new V(.5+.50*day+.21*gold,.57+.43*day+.014*gold,.77+.23*day-.14*gold);
 if(indoors)tint.set(.99,.93,.84);
 for(const mat of [...mats,terrain,skyLight]){
  mat.setVector3('tint',tint);mat.setFloat('light',prefs.light/100)
 }
 skyLight.setFloat('gold',gold)
}
let pausedAt=0;
function background(hidden){
 if(hidden!==suspended){
  const now=performance.now();
  if(hidden)pausedAt=now;
  else if(screen==='tour')tourLast=now;
  else if(['raising','supper','homecoming'].includes(screen))sceneStart+=now-Math.max(pausedAt,sceneStart)
 }
 suspended=hidden;release();syncClock();
 if(hidden){
  save();sound.ctx?.suspend().catch(()=>{})
 }else sound.ctx?.resume().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>background(document.hidden));
window.addEventListener('pagehide',()=>background(true));
window.addEventListener('pageshow',()=>background(document.hidden));
window.addEventListener('blur',()=>background(true));
window.addEventListener('focus',()=>background(document.hidden));
