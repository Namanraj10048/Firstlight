// Bits 0–2 are the barn animals. Bits 3–6 follow the adoption list.
function defaults27(){
 const f={...defaults56(),care26:0,pack26:0,brush26:0,shift27:0,units27:0,spent27:0,packed27:0};
 for(let i=0;i<7;i++)f['limit26_'+i]=24;
 return f
}
function valid27(f){
 return valid56(f)&&f.care26<128&&f.pack26<128&&f.brush26<16&&
 Array.from({length:7},(_,i)=>f['limit26_'+i]).every(v=>[6,12,18,24].includes(v))
}
function animalInfo26(i){
 const j=i-3,adopted=j>=0,a=adopted?herd18[j]:livestock[i],born=farm['born18_'+j],
 name=adopted?a[1+farm['name18_'+j]]:a[0],item=adopted?a[3]:a[1],
 stock=adopted?'stock18_'+j:item,key=adopted?'due18_'+j:item+'Time',
 qty=adopted?(farm['bond18_'+j]>=4?2:1):(a[2]?1+farm[a[2]]:2)+Number(farm['friend18_'+i]>=5),
 owned=!adopted||!!born,adult=!adopted||born<day69(),left=dueIn(key),ready=!!farm[key]&&!left,
 limit=farm['limit26_'+i],full=farm[stock]+qty>limit;
 return {name,item,stock,key,qty,owned,adult,left,ready,full,limit,
 state:!owned?'Not adopted':!adult?'Young':left?left+' min':ready?'Ready × '+qty:adopted?'Feed & water':careLabel(item)}
}
function count27(k,n=1){
 if(farm.shift27!==day69()){farm.shift27=day69();farm.units27=farm.spent27=farm.packed27=0}
 farm[k]+=n
}
function barn26(spend){
 for(let i=0;i<7&&farm.fuel24;i++){
  const j=i-3,b=1<<i;
  if(j>=0&&farm['born18_'+j]&&(farm.brush26&(1<<j))&&farm['pet18_'+j]!==day69()&&farm['bond18_'+j]<5){
   farm['pet18_'+j]=day69();farm['bond18_'+j]++;record56(i,'brush');spend();if(!farm.fuel24)break
  }
  const a=animalInfo26(i);
  if(!a.owned||!a.adult||a.full)continue;
  if(!farm[a.key]&&(farm.care26&b)){
   const priorCare56=j<0?farm[a.item+'Care']:0;
   if(j<0)farm[a.item+'Care']=3;
   if(j>=0||!(priorCare56&1))record56(i,'fed',1,true);
   farm[a.key]=dueAfter(j<0?livestock[i][4]:herd18[j][5]);spend()
  }else if(a.ready&&(farm.pack26&b)){
   farm[a.stock]+=a.qty;farm[a.key]=0;
   if(j<0){farm[a.item+'Care']=0;farm['friend18_'+i]=Math.min(5,farm['friend18_'+i]+1)}
   record56(i,'gather',a.qty,true);spend();count27('units27',a.qty)
  }
 }
}
function herd26(){
 book82('Livestock routines','Choose an animal to set care, collection and a storage target. One charge per action. A dash means manual.',Array.from({length:7},(_,i)=>{
 const a=animalInfo26(i),b=1<<i;
 return [a.name+' · '+(a.owned?(farm.care26&b?'Care':'–')+' / '+(farm.pack26&b?'Collect':'–')+' · '+farm[a.stock]+'/'+a.limit:a.state),()=>settings26(i),'beast26_'+i]
 }),hub24)
}
function settings26(i){
 const a=animalInfo26(i),b=1<<i,again=fn=>()=>{fn();commit20(()=>settings26(i))},rows=[];
 if(!farm.hub24)rows.push(['Build farm controller',hub24,'controller26']);
 else if(!a.owned)rows.push(['Adopt '+herd18[i-3][0],()=>animal18(i-3),'adopt26']);
 else{
 for(const [k,label] of [['care26','Feed & water'],['pack26','Collect produce']])rows.push([(farm[k]&b?'ON':'OFF')+' · '+label,again(()=>{
 farm[k]^=b;
 if(i>=3)farm[k==='care26'?'task24_2':'task24_3']=(farm[k]&120)===120
 }),'toggle_'+k]);
 if(i>=3)rows.push([(farm.brush26&(1<<(i-3))?'ON':'OFF')+' · Brush daily until bond 5',again(()=>farm.brush26^=1<<(i-3)),'brush26']);
 rows.push(['Storage target · '+a.limit,again(()=>farm['limit26_'+i]=a.limit%24+6),'limit26'])
 }
 book82(a.name+' · '+a.item,a.state+' · '+farm[a.stock]+'/24 stored\n'+(a.full?'Next batch exceeds target. Raise it or use supplies.':'Next batch · '+a.qty+' units')+'\nTargets apply to automatic work only.',rows,herd26)
}
function report27(){
 const rows=[];
 const add=(area,name,state,kind,go)=>rows.push({area,name,state,kind,go});
 for(const s of plots83){
  const i=farm['crop17'+s],time=farm['grainTime'+s],left=dueIn('grainTime'+s);
  if(s==='Extra'&&!bought(7))continue;
  const full=i?farm['crate17_'+i+'_'+grade17(s)]+crops17[i][4]>24:time&&farm.wheat+6+farm.shovel>24;
  add('Fields',(s||'Centre')+' · '+(i?crops17[i][0]:time?'Wheat':'Field'),!time?'Idle':left?left+' min'+(full?' · Make space soon':''):full?(i?'Crate full':'Wheat storage full'):'Ripe',!time?'idle':left?'busy':full?'blocked':'ready',full&&i?()=>transfer56(()=>dashboard27('Fields')):fields83)
 }
 for(let i=0;i<7;i++){
  const a=animalInfo26(i);if(!a.owned){add('Animals',a.name+' · '+a.item,a.state,'idle',()=>animalPage56(i,()=>dashboard27('Animals')));continue}
  const held=a.adult&&a.full&&!a.left&&(farm[a.stock]+a.qty>24||((a.ready?farm.pack26:farm.care26)&(1<<i)));
  add('Animals',a.name+' · '+farm[a.stock]+' '+a.item,held?'Storage limit · '+a.limit:a.state+' · +'+a.qty,held?'blocked':a.ready?'ready':a.left?'busy':'idle',()=>animalPage56(i,()=>dashboard27('Animals')))
 }
 machines20.forEach((name,i)=>{
  if(!farm['built20_'+i]){add('Crafts',name,'Build · 20c + 3 wood','idle',()=>station20(i));return}
  const j=farm['job20_'+i],q=farm['repeat24_'+i],left=dueIn('end20_'+i),full=j&&farm['made20_'+(j-1)]>=24;
  const wait=q&&!j&&status25(i)!=='Ready to start';
  add('Crafts',name+(j?' · '+recipes20[j-1][0]:'')+(q?' +'+q+' queued':''),j?left?left+' min'+(full?' · Make space soon':''):full?'Storage full':'Collect':q?status25(i):'Idle',j?left?'busy':full?'blocked':'ready':wait?'blocked':q?'busy':'idle',()=>station20(i))
 });
 for(let i=0;i<farm.level21;i++){
  const id=farm['item21_'+i],left=dueIn('end21_'+i);
  add('Shop','Shelf '+(i+1)+(id?' · '+stock21[id-1][1]:''),!id?'Empty':left?left+' min':'Collect '+farm['quote21_'+i]+'c',!id?'idle':left?'busy':'ready',()=>id?buyer21(i):list21(i))
 }
 if(farm.hub24)add('Power','Controller · '+farm.fuel24+'/100',farm.pause24?'Paused':!farm.fuel24?'Empty':farm.fuel24<6?'Low charge':'Running',farm.pause24||farm.fuel24<6?'blocked':'busy',hub24);
 return rows
}
function dashboard27(filter='Overview'){
 const all=report27(),today=k=>farm.shift27===day69()?farm[k]:0;
 const choices=[],back=()=>dashboard27();
 if(filter==='Overview'){
  const ready=machines20.filter((_,i)=>readyCraft56(i)).length;
  if(ready)choices.push(['Collect batches · '+ready,()=>pack56(back),'pack56']);
  for(const [k,n] of [['blocked','Needs attention'],['ready','Ready'],['Fields','Fields'],['Animals','Animals'],['Crafts','Crafts'],['Shop','Shop']]){
   const total=all.filter(r=>r.area===k||r.kind===k).length;
   choices.push([n+' · '+total,total?()=>dashboard27(k):null,'dash27_'+k])
  }
  if(stock17(false))choices.push(['Move harvest · '+stored56()+'/96 stored',()=>transfer56(back),'transfer56']);
  if(stock17(false))choices.push(['Harvest crates · '+stock17(false)+' stored',()=>crates17(back),'crates49']);
  choices.push(['Livestock routines',herd26,'animals27'],['Automation',hub24,'power27'])
 }else for(const r of all.slice().sort((a,b)=>priority56(a)-priority56(b)))if(r.kind===filter||r.area===filter)choices.push([r.name+' · '+r.state,r.area==='Crafts'&&machines20.some(n=>r.name===n||r.name.startsWith(n+' ·'))?()=>station20(machines20.findIndex(n=>r.name===n||r.name.startsWith(n+' ·')),()=>dashboard27(filter)):r.go,'detail27_'+all.indexOf(r)]);
 const home=filter==='Overview';
 const alerts=all.filter(r=>r.kind==='blocked').sort((a,b)=>priority56(a)-priority56(b));
 const feed=all.filter(r=>r.area==='Animals'&&/feed|water/i.test(r.state)).length;
 const tip=alerts.find(r=>r.area!=='Power');
 book82(home?'Farm dashboard':filter==='blocked'?'Needs attention':filter==='ready'?'Ready now':filter,home?calendarText()+'\n'+(farm.hub24?(farm.pause24?'Paused':farm.fuel24?'Running':'Refuel')+' · '+farm.fuel24+'/100 charges':'Controller not built')+'  ·  Shop lifetime '+farm.earned21+'c'+(feed?' · Care due '+feed:'')+(tip?'\n'+tip.name+' · '+tip.state:''):'Select a row to open its controls. Field work and manual animal care take place on the farm.',choices,home?farmBook:back,home);
 if(!home)return;
 const stats=document.createElement('div');stats.className='stats27';
 for(const [label,k] of [['Charges used','spent27'],['Animal goods','units27'],['Crafts packed','packed27']]){
  const tile=document.createElement('div'),v=document.createElement('strong');v.textContent=today(k);tile.append(v,label);stats.append(tile)
 }
 const title=document.createElement('small');title.textContent='AUTOMATION TODAY';
 by('counter').querySelector('.pages82').before(title,stats)
}
