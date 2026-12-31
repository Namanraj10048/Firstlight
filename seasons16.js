// Civil dates are separate from elapsed farming time. Preserve legacy dates.
function migrate16(s){
 if(s?.version===20){
  s.offset16=Math.floor(s.elapsed/calendarConfig.dayMs/4)*24;
  s.rate16=1;s.version=21
 }
 if(s?.version===21&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults17());s.version=22
 }
 if(s?.version===22&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults20());s.version=23
 }
 if(s?.version===23&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults23());s.version=24
 }
 if(s?.version===24&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults25());s.version=25
 }
 if(s?.version===25&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults27());
  s.farm.care26=s.farm.task24_2?120:0;s.farm.pack26=s.farm.task24_3?120:0;s.version=26
 }
 if(s?.version===26&&s.farm&&typeof s.farm==='object'){
  Object.assign(s.farm,defaults30());s.version=27
 }
 // Old jobs have a date but no reliable item. Never infer a tier from today's friendship.
 if(s?.version===27&&s.farm&&typeof s.farm==='object'){
  if(!('rushUntil49' in s.farm))s.farm.rushUntil49=0;
  for(const [k,v] of Object.entries({...defaults48(),...defaults56(),...defaults57(),...defaults59()}))if(!(k in s.farm))s.farm[k]=v
 }
 return s
}
function valid16(s){
 return s.version===27&&Number.isSafeInteger(s.offset16)&&s.offset16>=0&&s.offset16%24===0&&s.offset16<=Math.floor(s.elapsed/calendarConfig.dayMs/4)*24&&[.5,1,2].includes(s.rate16)
}
const seasonNotes16=[
 'Blossom drifts over the lanes. Showers water growing crops.',
 'Long days and warm light. Look for fireflies after dark.',
 'Amber canopies and tumbling leaves. Watch the lanes for puddles.',
 'Snow blankets the fields. Snow does not water crops. The pond stays open for swimming.'
];
function forecast16(){
 const now=clock.read(),start=now.dayNumber,day=calendarConfig.dayMs;
 const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const rows=[];
 for(let i=0;i<3;i++){
  const date=clock.read((start+i)*day),events=[];
  for(let b=0;b<4;b++){
   const m=360*b+48+((start+i)*43+b*59)%162,w=weather({...date,minute:m});
   if(w)events.push(time([2,3].includes(w)?b*360:m)+' '+seasons69[w])
  }
  rows.push(date.season+' '+date.day+'   ·   '+(events.join('   /   ')||'Clear all day'))
 }
 const rise=[360,300,390,450][now.index];
 book82('Season calendar',calendarText()+'   /   '+seasons69[weather()]+' now\n'+seasonNotes16[now.index]+'\n\nSunrise '+time(rise)+'   ·   Sunset '+time(1440-rise)+'\n'+(28-now.day)+' more full days this season\n\n'+rows.join('\n\n'),[
  ...[30,15,7.5].map(m=>[(clock.rate16===15/m?'✓ ':'')+m+' real minutes per game day',()=>{clock.rate16=15/m;save();forecast16()},'day16_'+m]),
  ['Back to almanac',()=>{openMenu('play');farmBook()},'almanac16']
 ],()=>{openMenu('play');farmBook()})
}
function weatherArt16(){
 const d=clock.read(),index=indoors?-1:d.index;
 const shower=weather()===5;
 for(const m of mats)m.setFloat('season16',index);
 terrain.setFloat('season16',index);
 skyLight.setFloat('shower16',shower?1:0)
}
