// A shared produce store. Crates retain the original 24-unit limit per grade.
// Shelf listings already debit inventory. Unstarted queues never reserve stock.
const storeCap56=96;
const lots56=crops17.slice(1).flatMap((c,index)=>grades17.map((grade,g)=>{
 const i=index+1,id=i+'_'+g;
 return {i,g,key:'crate17_'+id,bin:'store56_'+id,label:c[0]+' · '+grade}
}));
function defaults56(){
 const f={};
 for(const {bin} of lots56)f[bin]=0;
 for(let i=0;i<7;i++)for(const k of ['day','fed','gather','autoFeed','autoGoods','brush'])f[k+'56_'+i]=0;
 return f
}
const stored56=(f=farm)=>lots56.reduce((n,s)=>n+f[s.bin],0);
function valid56(f){
 if(stored56(f)>storeCap56)return false;
 for(let i=0;i<7;i++)if(f['autoFeed56_'+i]>f['fed56_'+i]||f['autoGoods56_'+i]>f['gather56_'+i]||f['brush56_'+i]>1)return false;
 return true
}
function transfer56(back,undo=false,selection=null){
 const before=stored56(),list=lots56.filter(t=>farm[undo?t.bin:t.key]);
 const chosen=selection??new Set(list.filter(t=>undo||farm[t.key]>=18).map(t=>t.key));
 let space=storeCap56-before;
 const moves=[],options=[];
 for(const {key,bin,label} of list){
  const marked=chosen.has(key),from=undo?bin:key,to=undo?key:bin;
  const n=marked?Math.min(farm[from],undo?24-farm[key]:space):0;
  if(!undo)space-=n;
  if(n)moves.push({from,to,n,a:farm[from],b:farm[to],label});
  options.push([(marked?'✓ ':'')+label+' · '+farm[from]+' → '+(farm[from]-n),()=>{
   if(marked)chosen.delete(key);else chosen.add(key);transfer56(back,undo,chosen);
   by('move56_'+key)?.focus()
  },'move56_'+key])
 }
 const amount=moves.reduce((n,m)=>n+m.n,0),after=before+(undo?-amount:amount);
 const title=undo?'Return to crates':'Move to harvest store';
 const review=()=>book82(title+'?',moves.map(m=>m.label+' × '+m.n).join('\n')+'\nStore '+before+' → '+after+' / '+storeCap56+' · No sale or fee.',[
  ['Confirm transfer · '+amount,()=>{
   if(stored56()!==before||moves.some(m=>farm[m.from]!==m.a||farm[m.to]!==m.b))return transfer56(back,undo);
   for(const m of moves){farm[m.from]-=m.n;farm[m.to]+=m.n}
   commit20(back)
  },'apply56'],['Change selection',()=>transfer56(back,undo,chosen),'change56']
 ],()=>transfer56(back,undo,chosen));
 book82(title,'Store '+before+' → '+after+' / '+storeCap56+' · '+(undo?'Each crate holds 24.':'Crates with 18+ units start selected.')+'\nToggle rows to adjust. Excess stays put. Both locations supply recipes and sales.',[
  ['Review '+amount+' units',amount?review:null,'review56'],
  [undo?'Move into store':'Return stored produce',()=>transfer56(back,!undo),'reverse56'],
  [chosen.size?'Clear selection':'Select all',()=>transfer56(back,undo,chosen.size?new Set():new Set(list.map(t=>t.key))),'all56'],...options
 ],back);
 for(const b of by('counter').querySelectorAll('[id^="move56_"]'))b.setAttribute('aria-pressed',String(chosen.has(b.id.slice(7))))
}

// One record per animal per active day. Also show the last shift after sleeping.
function record56(i,action,n=1,auto=false){
 const tag='56_'+i;
 if(farm['day'+tag]!==day69()){
  farm['day'+tag]=day69();
  for(const k of ['fed','gather','autoFeed','autoGoods','brush'])farm[k+tag]=0
 }
 farm[action+tag]+=n;
 if(auto&&action!=='brush')farm[(action==='fed'?'autoFeed':'autoGoods')+tag]+=n
}
function log56(i){
 const t='56_'+i,day=farm['day'+t];
 return day?(day===day69()?'Today':'Day '+day)+' · '+farm['fed'+t]+' feeds ('+farm['autoFeed'+t]+' auto) · '+farm['gather'+t]+' collected ('+farm['autoGoods'+t]+' auto)'+(farm['brush'+t]?' · Brushed':''):'No care recorded yet'
}
function animalPage56(i,back){
 const a=animalInfo26(i),auto=farm.hub24&&((farm.care26|farm.pack26)&1<<i);
 const rows=i>=3?[[a.owned?'Care & collection':'Adopt '+herd18[i-3][0],()=>animal18(i-3),'visit56']]:[route82([1,2,farmStart][i])];
 if(a.owned){
  rows.push(['Storage & recipes',()=>storage54(a.stock,a.item,held56([a.stock])),'stock56']);
  if(i<3&&farm[a.stock])rows.push(['Trade farm produce',farmTrade,'trade56']);
  if(auto&&(farm.pause24||!farm.fuel24))rows.push(['Restore power',hub24,'power56']);
  if(farm.hub24)rows.push(['Care settings · target '+a.limit,()=>settings26(i),'care56'])
 }
 const text=!a.owned?'Adopt to start raising this animal.':a.state+' · '+a.item+' '+farm[a.stock]+'/24 · next +'+a.qty+
  (farm[a.stock]+a.qty>24?' · Storage full':auto&&a.full?' · Above automatic target '+a.limit:'')+
  '\n'+(i<3?'Feed & water free · collect for '+staminaCost(3)+' stamina.':'Care and collection cost no stamina.')+
  '\n'+(auto?'Auto · '+[(farm.care26&1<<i)?'care':'manual care',(farm.pack26&1<<i)?'collect':'manual collection'].join(' / ')+' · '+(farm.pause24?'Paused':farm.fuel24+' charges'):'Manual care')+'\n'+log56(i);
 book82(a.name+' · '+a.item,text,rows,back)
}
function held56(keys){
 let total=0;
 for(let i=0;i<farm.level21;i++)if(keys.includes(stock21[farm['item21_'+i]-1]?.[0]))total++;
 return total
}
function need56(name,q){
 const keys=bins20(name),have=keys.reduce((n,k)=>n+farm[k],0),held=held56(keys);
 return {name,have,q,held,line:name+' '+have+'/'+q+(held?' · '+held+' reserved':'')}
}
function source56(name,back){
 const r=recipes20.find(a=>a[0]===name);
 if(r)return station20(r[1],back);
 const i=Array.from({length:7},(_,i)=>i).find(i=>animalInfo26(i).item===name);
 if(i!==undefined)return animalPage56(i,back);
 if(name==='wood')return book82('Whispering Woods','Take an axe across the bridge east of Willow Bend. Each tree yields '+(3+farm.axe)+' wood.',[['Open map',map7,'woodMap56']],back);
 const c=crops17.find(a=>a?.[0]===name);
 book82(name,c?plantInfo56(c,Math.round(c[2]*(1-.04*farm.shovel))):'Sow wheat for free in a prepared northern field.',[['Northern fields',fields83,'fields56'],['Harvest crates',()=>crates17(back),'bins56']],back)
}
function nextBatch56(i){
 const r=farm['recipe24_'+i]-1;if(r<0)return '';
 const [name,,bill]=recipes20[r],parts=Object.entries(bill).map(([k,q])=>need56(k,q));
 return 'Next · '+name+' × '+farm['repeat24_'+i]+' · '+(full49(r)?'Storage full':parts.some(x=>x.have<x.q)?'Missing '+parts.filter(x=>x.have<x.q).map(x=>x.line).join(', '):'Inputs ready')+
  ' · '+(24-farm['made20_'+r])+' spaces. One charge per start or pack. Queued ingredients stay available.'
}
function readyCraft56(i){
 const j=farm['job20_'+i];return j&&!dueIn('end20_'+i)&&!full49(j-1)?j:0
}
function pack56(back){
 const jobs=machines20.map((_,i)=>[i,readyCraft56(i),farm['end20_'+i]]).filter(a=>a[1]);
 book82('Collect finished batches',jobs.map(([i,j])=>machines20[i]+' · '+recipes20[j-1][0]+' '+farm['made20_'+(j-1)]+' → '+(farm['made20_'+(j-1)]+1)+'/24').join('\n')+'\nManual pickup · no charge. Full batches stay at their stations.',[
  ['Collect '+jobs.length+' batches',jobs.length?()=>{
   if(jobs.some(([i,j,t])=>readyCraft56(i)!==j||farm['end20_'+i]!==t))return back();
   for(const [i,j] of jobs){farm['made20_'+(j-1)]++;farm['job20_'+i]=farm['end20_'+i]=0}
   commit20(back)
  }:null,'collect56']
 ],back)
}
function use56(c){
 const recipes=recipes20.filter(a=>c[0] in a[2]).map(a=>a[0]);
 return recipes.length?recipes.join(' / '):c[7]==='flower'?'Feeds bees':'Sell or mill for seed'
}
function plantInfo56(c,minutes){
 const now=clock.read(),first=clock.read(clock.elapsed+minutes*GAME_MINUTE);
 const last=clock.read(clock.elapsed+(minutes+(c[8]-1)*Math.ceil(.55*c[2]))*GAME_MINUTE);
 const change=now.index!==last.index;
 return calendarConfig.seasons[c[1]]+' · '+minutes+' min · '+c[4]+' × '+c[8]+' picks · '+use56(c)+'\nFirst pick '+first.season+' '+first.day+' without watering.'+(change?' Crosses into '+last.season+'. Plants survive.':'')
}
function rest56(minutes){
 const end=clock.elapsed+minutes*GAME_MINUTE,d=clock.read(end),roll=d.dayNumber!==clock.read().dayNumber;
 const due=k=>farm[k]>0&&farm[k]<=end;
 const fields=plots83.filter(s=>due('grainTime'+s)).length+Number(due('readyAt'))+Number(due('rootDue'));
 const jobs=machines20.filter((_,i)=>due('end20_'+i)).length;
 const animals=Array.from({length:7},(_,i)=>animalInfo26(i)).filter(a=>a.owned&&due(a.key)).length;
 const priority=farm.hub24&&!farm.fuel24?'Refuel controller.':fields?'Check harvest.':animals?'Collect produce.':jobs?'Pack batches.':'';
 const dueList=[[fields,'crop'],[animals,'animal'],[jobs,'batch']].filter(([n])=>n).map(([n,title])=>n+' '+title+(n===1?'':title==='batch'?'es':'s')).join(' · ');
 return d.season+' '+d.day+(roll&&(d.day===1||d.day%7===0)?' · Festival':'')+' · '+Math.round(Math.min(capacity86(),energy+minutes*capacity86()/480))+' stamina\n'+(dueList?'Due by wake · '+dueList+'. '+priority:'No harvests or collections due. '+priority)
}

function priority56(r){
 if(r.kind==='blocked')return r.area==='Power'?0:/full|limit/i.test(r.state)?1:2;
 if(r.kind==='ready')return 3;
 if(/feed|water/i.test(r.state))return 4;
 return r.kind==='busy'?5:6
}

function power56(){
 if(farm.pause24)return 'Paused · resume to run tasks.';
 if(!farm.fuel24)return 'No fuel · add 1 wood for 10 charges.';
 for(const s of plots83)if(crop17(s)){
  if(dueIn('grainTime'+s)){
   if(farm.task24_0&&!farm['wateredGrain'+s])return 'Next · water '+fieldName17(s)
  }else if(farm.task24_1&&farm['crate17_'+farm['crop17'+s]+'_'+grade17(s)]+crop17(s)[4]<=24)return 'Next · harvest '+fieldName17(s)
 }
 for(let i=0;i<7;i++){
  const a=animalInfo26(i),j=i-3;
  if(!a.owned)continue;
  if(j>=0&&(farm.brush26&1<<j)&&farm['pet18_'+j]!==day69()&&farm['bond18_'+j]<5)return 'Next · brush '+a.name;
  if(!a.adult||a.full)continue;
  if(!farm[a.key]&&(farm.care26&1<<i))return 'Next · feed & water '+a.name;
  if(a.ready&&(farm.pack26&1<<i))return 'Next · collect '+a.item
 }
 for(let i=0;i<machines20.length;i++){
  if(farm.task24_4&&readyCraft56(i))return 'Next · pack at '+machines20[i];
  if(farm['repeat24_'+i]&&status25(i)==='Ready to start')return 'Next · start '+recipes20[farm['recipe24_'+i]-1][0]
 }
 return 'No automatic work ready.'
}
