// Stable crop ids. Never reorder an existing entry in a saved farm.
// name, season, minutes, seed cost, yield, base price, colour, growth form, pickings
const crops17=[null,
 ['Strawberries',0,220,8,5,4,'e73942','berry',3],
 ['Peas',0,160,4,6,3,'95cf33','pod',2],
 ['Cauliflower',0,260,7,5,7,'fff4cb','head',1],
 ['Tulips',0,180,5,6,4,'fa6698','flower',1],
 ['Tomatoes',1,240,9,5,5,'e63525','berry',3],
 ['Sweetcorn',1,310,7,6,7,'ffd444','corn',1],
 ['Watermelon',1,350,12,4,13,'4c9b45','melon',1],
 ['Cucumber',1,200,5,5,4,'36904a','pod',2],
 ['Sunflowers',1,250,6,6,6,'ffbf16','flower',1],
 ['Chillies',1,185,6,5,4,'eb3823','pod',3],
 ['Pumpkins',2,340,10,4,12,'ff8224','melon',1],
 ['Sweet potatoes',2,280,6,6,6,'bd5951','root',1],
 ['Mushrooms',2,150,4,5,4,'cd7040','cap',2],
 ['Garlic',2,215,5,7,4,'f6dec9','root',1],
 ['Winter radishes',3,170,4,6,4,'faf5ed','root',1],
 ['Kale',3,220,5,6,4,'448660','head',2],
 ['Spinach',3,155,4,6,3,'529a43','head',2],
 ['Leeks',3,190,5,6,4,'cfe981','pod',1],
 ['Cabbages',3,285,8,5,8,'b6da66','head',1],
 ['Winter wheat',3,295,6,7,5,'dfb65e','corn',1]
];
const grades17=['Normal','Silver','Gold','Perfect'],rates17=[1,1.25,1.5,2];
const orchard17=['Apple','Mango','Orange','Peach','Cherry','Pear','Lemon','Coconut'];
function defaults17(){
 const f={drill17:false,harvester17:false,compost17:2,straw17:0,scare17:false,seedMill17:false,plough17:false,hive17:false,honey17:0,grafts17:0};
 for(let i=0;i<8;i++)f['fruit17_'+i]=0;
 for(const s of plots83)for(const k of ['crop','soil','last','pick','feed','weed','span'])f[k+'17'+s]=k==='soil'?2:0;
 for(let i=1;i<crops17.length;i++){
  f['packet17_'+i]=[1,5,11,15].includes(i)?1:0;
  for(let g=0;g<4;g++)f['crate17_'+i+'_'+g]=0
 }
 return f
}
function stock17(seed){
 let n=0;
 for(let i=1;i<crops17.length;i++){
  if(seed)n+=farm['packet17_'+i];
  else for(let j=0;j<4;j++)n+=farm['crate17_'+i+'_'+j]+farm['store56_'+i+'_'+j]
 }
 return n
}
function valid17(f){
 if(f.grafts17>255||f.compost17>99||f.straw17>99)return false;
 for(const s of plots83){
  const i=f['crop17'+s],p=f['pick17'+s];
  if(i>=crops17.length||f['last17'+s]>=crops17.length||f['soil17'+s]>4||f['feed17'+s]>1||f['weed17'+s]>1||f['span17'+s]>360)return false;
  if(i?(!f['grainTime'+s]||!p||p>crops17[i][8]||!f['span17'+s]):(p||f['span17'+s]||f['weed17'+s]))return false
 }
 for(let i=1;i<crops17.length;i++){
  if(f['packet17_'+i]>24||grades17.some((_,g)=>f['crate17_'+i+'_'+g]>24))return false
 }
 return true
}
const fieldName17=s=>field88(plots83.indexOf(s)+1)[0];
const crop17=s=>crops17[farm['crop17'+s]];
const eligible17=c=>bought(0)||clock.read().index===c[1];
const water17=s=>Math.round((farm['span17'+s]||300)/4);
const rate17=(i,g)=>Math.round(crops17[i][5]*rates17[g]);
const weeds17=s=>farm['weed17'+s]&&!farm.scare17;
function grade17(s){
 return clamp(Number(farm['wateredGrain'+s])+Number(farm['soil17'+s]>=3)+farm['feed17'+s]+Number(level9()>=12)-Number(!!weeds17(s)),0,3)
}
function title17(i){
 const c=crops17[i];return c[0]+' · '+(farm['packet17_'+i]?'Use packet':c[3]+' coins')+' · '+c[2]+' min'
}
function menu17(s,season=clock.read().index){
 const j=plots83.indexOf(s)+1,back=()=>grainPlot(j);
 const rows=[];
 crops17.forEach((c,i)=>{
  if(!c||c[1]!==season)return;
  const seed='packet17_'+i;
  rows.push([title17(i),eligible17(c)&&(farm[seed]||farm.coins>=c[3])?()=>confirm17(s,i):null,'plant17_'+i])
 });
 rows.push(['Next · '+calendarConfig.seasons[(season+1)%4],()=>menu17(s,(season+1)%4),'cycle17']);
 book82(calendarConfig.seasons[season]+' seeds',fieldName17(s)+'   ·   Soil '+farm['soil17'+s]+'/4\n'+(season===clock.read().index?'One packet plants the whole bed.':bought(0)?'Greenhouse seedlings available all year.':'Preview only. Build the greenhouse to sow out of season.'),rows,back)
}
function confirm17(s,i){
 const c=crops17[i],j=plots83.indexOf(s)+1,[name,x,z]=field88(j),seed='packet17_'+i;
 const old=farm['last17'+s],soil=clamp(farm['soil17'+s]+(old===i?-1:old?1:0),0,4);
 const duration=Math.round(c[2]*(1-.04*farm.shovel));
 book82(c[0],name+' · '+plantInfo56(c,duration)+'\nBase price '+c[5]+' each.\n'+(old===i?'Repeated crop · soil −1':old?'Rotation · soil +1':'First planting')+'   ·   Soil '+soil+'/4.\nRain or watering saves 25%.',[
  ['Plant · '+(farm[seed]?'1 packet':c[3]+' coins')+' · 2 stamina',()=>{
   if(!canWork(4)||farm['plot'+s]!==2||farm['grainTime'+s]||!eligible17(c)||(!farm[seed]&&farm.coins<c[3]))return;
   activity83('sow',x,z,()=>{
    if(farm['grainTime'+s]||farm['plot'+s]!==2||(!farm[seed]&&farm.coins<c[3]))return;
    sowBed17(s,i);
    farmDone(c[0]+' planted',duration+' minutes to first harvest. '+(weeds17(s)?'Clear weeds before picking.':'Water once to help them grow.'),4)
   })
  },'confirm17']
 ],()=>menu17(s,c[1]))
}
function compost17(s){
 if(farm.compost17&&!farm['feed17'+s]){
  farm.compost17--;farm['feed17'+s]=1;farm['soil17'+s]=Math.min(4,farm['soil17'+s]+2);save()
 }
 grainPlot(plots83.indexOf(s)+1)
}
function soilRow17(s){
 return [farm['feed17'+s]?'Composted · soil '+farm['soil17'+s]+'/4':'Spread compost · '+farm.compost17+' held',farm.compost17&&!farm['feed17'+s]?()=>compost17(s):null,'feed17']
}
function tend17(s){
 const j=plots83.indexOf(s)+1,[name,x,z]=field88(j),i=farm['crop17'+s],c=crops17[i],timer='grainTime'+s,wet='wateredGrain'+s,left=dueIn(timer),g=grade17(s),n=c[4],crate='crate17_'+i+'_'+g;
 const rows=[],stamp=farm[timer];
 if(farm[crate]+n>24)rows.push(['Make room · Move harvest',()=>transfer56(()=>tend17(s)),'moveFull56']);
 if(left)rows.push([farm[wet]?'Watered':'Water · save up to '+water17(s)+' min',farm[wet]?null:()=>activity83('water',x,z,()=>{
  if(farm[wet]||farm[timer]!==stamp)return;
  farm[wet]=true;farm[timer]=Math.max(Math.ceil(clock.elapsed),farm[timer]-water17(s)*GAME_MINUTE);farmDone(name,'Watered '+c[0].toLowerCase()+'.')
 }),'water17']);
 else rows.push(['Harvest '+n+' · '+grades17[g]+' · 2 stamina',()=>{
  if(farm[timer]!==stamp||farm['crop17'+s]!==i||dueIn(timer))return;
  if(farm[crate]+n>24)return transfer56(()=>tend17(s));
  if(canWork(4))activity83('harvest',x,z,()=>{
   if(farm[timer]!==stamp||farm['crop17'+s]!==i||farm['crate17_'+i+'_'+grade17(s)]+n>24)return;
   const pickedGrade=grade17(s);reapBed17(s);
   farmDone(c[0],n+' '+grades17[pickedGrade]+' stored · '+rate17(i,pickedGrade)*n+' coins at market. '+(farm[timer]?'Next pick in '+dueIn(timer)+' min.':farm.plough17?'Ready for rotation.':'Turn the soil to rotate crops.'),4)
  })
 },'pick17']);
 if(weeds17(s))rows.push(['Pull weeds · 1 stamina',()=>{if(canWork(2)){energy-=staminaCost(2);farm['weed17'+s]=0;save();tend17(s)}},'weed17']);
 rows.push(soilRow17(s),['Harvest crates',()=>crates17(()=>tend17(s)),'crates17']);
 book82(c[0],name+'   ·   '+(left?left+' min':'Ripe')+'   ·   '+farm['pick17'+s]+' picking(s) left\nCrate '+farm[crate]+'/24 · +'+n+(farm[crate]+n>24?' · Needs space':'')+'\nSoil '+farm['soil17'+s]+'/4   ·   '+grades17[g]+'   ·   '+rate17(i,g)+' coins each\n'+(weeds17(s)?'Weeds reduce quality by one grade.':'Water, fertile soil and compost improve quality.'),rows,()=>openMenu('play'))
}
function crates17(back=almanac17){
 task();
 const rows=[],lots=[];
 for(let i=1;i<crops17.length;i++)for(let g=0;g<4;g++){
  const k='crate17_'+i+'_'+g,bin='store56_'+i+'_'+g,n=farm[k]+farm[bin],seed='packet17_'+i;
  if(!n)continue;
  const label=crops17[i][0]+' · '+grades17[g],price=rate17(i,g);
  lots.push({k,bin,n,label,price});
  const take=q=>{
   if(farm[k]+farm[bin]!==n||q>n)return false;
   const free=Math.min(q,farm[k]);farm[k]-=free;farm[bin]-=q-free;return true
  };
  rows.push([label+' × '+n,()=>{
   const sell=q=>{if(!take(q))return;farm.coins+=q*price;save();crates17(back)};
   book82(label,farm[k]+'/24 in crate · '+farm[bin]+' in store · '+price+' coins each ('+grades17[g]+' ×'+rates17[g]+'). After full sale · '+(farm.coins+n*price)+' coins, 0 left.\nSeed packets held · '+farm[seed],[
    ['Sell one · +'+price,()=>sell(1),'one17'],
    ['Sell crate · +'+n*price,()=>sell(n),'all17'],
    ['Mill one into a seed packet',farm.seedMill17&&farm[seed]<24?()=>{if(farm[seed]>=24||!take(1))return;farm[seed]++;save();crates17(back)}:null,'mill17'],
    ['Compost one',farm.compost17<99?()=>{if(farm.compost17>=99||!take(1))return;farm.compost17++;save();crates17(back)}:null,'rot17']
   ],()=>crates17(back))
  },k])
 }
 if(lots.length>1){
  const total=lots.reduce((sum,b)=>sum+b.n*b.price,0);
  rows.unshift(['Review all crates · '+total+' coins',()=>{
   const review=lots.map(b=>b.label+' × '+b.n+' · '+b.price*b.n+' coins').join('\n');
   book82('Sell all seasonal crops?',review+'\n\nBalance after sale · '+(farm.coins+total)+' coins. All seasonal lots empty. Includes ingredients for queued recipes. Seeds and other goods stay in storage.',[
    ['Sell all '+lots.length+' crates · +'+total+' coins',()=>{
     if(lots.some(b=>farm[b.k]+farm[b.bin]!==b.n))return crates17(back);
     for(const b of lots)farm[b.k]=farm[b.bin]=0;
     farm.coins+=total;save();crates17(back)
    },'sellAll49'],
    ['Keep my crops',()=>crates17(back),'keep49']
   ],()=>crates17(back))
  },'review49'])
 }
 if(lots.length)rows.push(['Move harvest · '+stored56()+'/96 stored',()=>transfer56(()=>crates17(back)),'moveStore56']);
 book82('Harvest crates',rows.length?'Totals include stored produce. '+'Martha collects from the farm. Choose a crate to sell, compost or save seed.':'Empty · harvest a seasonal crop first.',rows,back)
}
function equipment17(){
 task();
 const rows=[['drill17','Seed drill',85,'Sow together · save 2 stamina per bed'],['harvester17','Harvester',120,'Pick together · save 2 stamina per bed'],['scare17','Scarecrow',25,'Protect all beds from weeds'],['seedMill17','Seed maker',35,'Mill produce in Harvest crates'],['plough17','Plough',55,'Skip digging after harvest · save '+staminaCost(8-farm.shovel)+' stamina per bed'],['hive17','Beehive',48,'Collect honey daily after planting flowers']];
 const flowers=plots83.some(s=>crop17(s)?.[7]==='flower');
 book82('Farm equipment',farm.straw17+' trimmings   ·   '+farm.compost17+' compost\nTwo trimmings make one compost. Tulips or sunflowers feed the bees while planted.',[
  ['Make compost',farm.straw17>=2&&farm.compost17<99?()=>{farm.straw17-=2;farm.compost17++;save();equipment17()}:null,'mix17'],
  ...rows.map(([k,n,c,line])=>[n+' · '+(farm[k]?'Owned':c+' coins')+' · '+line,!farm[k]&&farm.coins>=c?()=>{if(farm[k]||farm.coins<c)return;farm[k]=true;farm.coins-=c;save();equipment17()}:null,k]),
  ['Collect & sell honey · +12 coins',farm.hive17&&flowers&&farm.honey17!==day69()?()=>{farm.honey17=day69();farm.coins+=12;save();equipment17()}:null,'honey17']
 ],almanac17)
}
function orchardBook17(){
 task();
 const season=clock.read().index;
 book82('The grafted orchard',bought(1)?'Add a fruiting branch for 24 coins. Each bears once a day in its season, starting tomorrow. Pick and ship for 9 coins. Your original daily apple stays available.':'Buy the Orchard under Farm improvements to start grafting.',orchard17.map((name,i)=>{
  const k='fruit17_'+i,own=farm.grafts17&(1<<i),ready=season===i%4&&farm[k]<day69();
  return [name+' · '+calendarConfig.seasons[i%4]+' · '+(!own?'Graft 24':ready?'Ship +9':season===i%4?'Resting':'Dormant'),bought(1)&&(own?ready:farm.coins>=24)?()=>{
   farm.grafts17|=1<<i;farm.coins+=own?9:-24;farm[k]=day69();save();orchardBook17()
  }:null,'graft17_'+i]
 }),almanac17)
}
function almanac17(){
 const beds=plots83.map((s,i)=>{
  const c=crop17(s),left=dueIn('grainTime'+s);
  return fieldName17(s)+' · '+(i===3&&!bought(7)?'Locked':farm['grainTime'+s]?(c?.[0]||'Wheat')+' · '+(left?left+' min':'Ready'):'Soil '+farm['soil17'+s]+'/4')
 });
 book82('Seasonal farming',beds.join('\n')+'\n\n'+(farm.gift?'Press E beside a prepared northern field. Wheat stays free. The greenhouse allows every season.':'Help Elias with his soup, then clear and dig a northern field.'),[
  ...(farm.drill17||farm.harvester17?[["Run machinery",machinery17,'machines17']]:[]),
  ['Find a field',fields83,'find17'],['Harvest crates',()=>crates17(),'crates17'],['Equipment & compost',farm.gift?equipment17:null,'gear17'],['Fruit orchard',orchardBook17,'trees17'],
  ['Seed catalogue & soil guide',()=>guide17(clock.read().index),'guide17']
 ],()=>{openMenu('play');farmBook()})
}
function guide17(index){
 const lines=crops17.map((c,i)=>c&&c[1]===index?c[0]+' · '+farm['packet17_'+i]+' packets · '+c[3]+' coins · '+c[4]+' × '+c[8]+' picks · '+use56(c):'').filter(Boolean);
 book82(calendarConfig.seasons[index]+' crops',lines.join('\n')+'\n\nRotate varieties to restore soil. Repeating one reduces fertility. Compost raises fertility by two. Water, soil at 3+, compost and mastery 12 each add one grade. Weeds take one away.\nNormal ×1 · Silver ×1.25 · Gold ×1.5 · Perfect ×2. Unit prices round to the nearest coin.',[['Next season',()=>guide17((index+1)%4),'next17']],almanac17)
}
// Rebuild only a changed bed. All plants in one bed share a single draw.
const view17=new Map();
function draw17(){
 equipmentArt17();
 for(let j=0;j<4;j++){
  const s=plots83[j],c=crop17(s),left=dueIn('grainTime'+s);
  const phase=!left?2:left>farm['span17'+s]*.55?0:1;
  const id=c?[c[0],phase,weeds17(s)].join('/'):'',old=view17.get(s);
  if((old?.id||'')===id)continue;
  old?.mesh.dispose();view17.delete(s);if(!id)continue;
  const [,x,z]=field88(j+1),w=workshop(),kind=c[7];
  const size=[.35,.74,1][phase],rows=kind==='melon'?2:kind==='berry'?4:3,cols=kind==='melon'?4:6;
  for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
   const a=(col-(cols-1)*.5)*2.25/cols,b=(r-(rows-1)*.5)*1.25/rows;
   const h=size*(kind==='corn'?1.37:kind==='flower'?.83:kind==='pod'?.66:.35)*(.96+.13*Math.cos(r*11+col*24));
   plant452(w,c,phase,a,b,h,r*9+col)
  }
  if(weeds17(s))for(let i=0;i<7;i++)for(let j=0;j<4;j++)w.blade(i*.28-.85,.186,.55,j*1.57+i,.134,.112+.13*Math.sin(i*j),.033,'907134');
  const mesh=w.finish(c[0]+' · '+fieldName17(s));mesh.material=mats[12];mesh.position.set(x,0,z);mesh.isPickable=false;view17.set(s,{mesh,id})
 }
}
function iColor17(c){return c==='ff8224'?'de5416':'275736'}
let fixtures17;
function equipmentArt17(){
 if(!fixtures17&&!farm.scare17&&!farm.hive17)return;
 if(!fixtures17){
  const w=workshop();
  w.disc(0,.06,0,.077,1.51,.077,w.timber);
  w.box(0,1.07,0,.94,.065,.07,w.oak);
  w.solid(0,.67,0,.42,.54,.26,'287d76',[[0,1],[.24,.78],[.78,1],[1,.41]]);
  for(const s of [-1,1]){
   w.box(s*.277,1.01,0,.274,.16,.17,'2f9792');
   w.box(s*.395,1.015,0,.045,.16,.18,w.cream);
   for(let i=0;i<4;i++)w.box(s*.46,1.025+i*.031,0,.14+.048*Math.cos(i),.019,.08,'edb743')
  }
  w.ball(0,1.17,0,.397,.42,.367,'ffc976');w.disc(0,1.154,0,.32,.085,.302,'c14027');
  w.disc(0,1.506,0,.62,.049,.577,'efb849');w.solid(0,1.53,0,.402,.196,.399,'d99631',[[0,1],[.82,.81],[1,.62]],true);
  w.disc(0,1.55,0,.408,.052,.414,'9a482b');
  for(const s of [-1,1]){
   w.ball(.075*s,1.374,-.169,.042,.054,.037,w.dark);
   w.ball(.075*s,1.374,.169,.042,.054,.037,w.dark)
  }
  for(let i=-3;i<=3;i++)for(const s of [-1,1])w.ball(i*.021,1.295+i*i*.004,s*.166,.02,.019,.019,w.dark);
  const straw=w.finish('Lantern Row scarecrow');straw.position.set(4.33,0,14.22);
  const h=workshop();
  for(const s of [-1,1])h.box(s*.17,.16,0,.066,.27,.26,w.oak);
  for(let i=0;i<4;i++){h.box(0,.39+i*.112,0,.47,.108,.38,i%2?'ffce55':'eda43a');h.box(0,.41+i*.112,-.194,.19,.033,.018,'753723')}
  h.solid(0,.84,0,.55,.167,.47,'398679',[[0,1],[.24,1],[1,.36]]);
  const hive=h.finish('Wildflower hive');hive.position.set(7.39,0,14.12);
  fixtures17={straw,hive}
 }
 fixtures17.straw.setEnabled(farm.scare17);fixtures17.hive.setEnabled(farm.hive17)
}

function sowBed17(s,i){
 const c=crops17[i],j=plots83.indexOf(s)+1,seed='packet17_'+i,old=farm['last17'+s];
 const duration=Math.round(c[2]*(1-.04*farm.shovel)),soil=clamp(farm['soil17'+s]+(old===i?-1:old?1:0),0,4);
    if(farm[seed])farm[seed]--;else farm.coins-=c[3];
    farm['soil17'+s]=soil;farm['crop17'+s]=i;farm['pick17'+s]=c[8];farm['span17'+s]=duration;
    farm['weed17'+s]=Number(!farm.scare17&&(old===i||(day69()+j+i)%5===0));
    farm['grainTime'+s]=dueAfter(duration);farm['wateredGrain'+s]=false;
}
function reapBed17(s){
 const i=farm['crop17'+s],c=crops17[i],n=c[4],timer='grainTime'+s,wet='wateredGrain'+s,crate='crate17_'+i+'_'+grade17(s);
   farm[crate]+=n;farm.straw17=Math.min(99,farm.straw17+1);markLife(1);
   farm[wet]=false;farm['weed17'+s]=0;
   if(--farm['pick17'+s]){
    farm['span17'+s]=Math.ceil(c[2]*.55);farm[timer]=dueAfter(farm['span17'+s])
   }else{
    farm['last17'+s]=i;farm['crop17'+s]=farm['span17'+s]=farm[timer]=farm['feed17'+s]=0;
    farm['soil17'+s]=Math.max(0,farm['soil17'+s]-1);farm['plot'+s]=farm.plough17?2:1
   }
}
function machinery17(){
 const beds=plots83.filter((s,i)=>i!==3||bought(7)),ready=beds.filter(s=>crop17(s)&&!dueIn('grainTime'+s));
 const open=beds.filter(s=>farm['plot'+s]===2&&!farm['grainTime'+s]),rows=[];
 if(farm.harvester17)rows.push(['Harvest ripe beds · '+ready.length,ready.length?()=>{
  let picked=0;
  for(const s of ready){
   if(!crop17(s)||dueIn('grainTime'+s))continue;
   const c=crop17(s),key='crate17_'+farm['crop17'+s]+'_'+grade17(s);
   if(farm[key]+c[4]>24)continue;
   reapBed17(s);picked++
  }
  task();refreshFarm();save();
  book82('Harvest report',picked+' fields picked. '+(ready.length-picked)+' left standing because a crate is full.',[['View crates',()=>crates17(),'machineCrates17']],almanac17)
 }:null,'combine17']);
 if(farm.drill17&&open.length)crops17.forEach((c,i)=>{
  if(!c||!eligible17(c))return;
  const cost=Math.max(0,open.length-farm['packet17_'+i])*c[3];
  rows.push(['Sow '+c[0]+' · '+cost+' coins',farm.coins>=cost?()=>{
   book82(c[0],open.map(fieldName17).join('\n')+'\n'+plantInfo56(c,Math.round(c[2]*(1-.04*farm.shovel)))+'\nUses stored packets first. Remaining cost '+cost+' coins · no stamina.',[['Sow all '+open.length+' fields',()=>{
    if(farm.coins<cost||!eligible17(c)||cost!==Math.max(0,open.length-farm['packet17_'+i])*c[3]||open.some(s=>farm['plot'+s]!==2||farm['grainTime'+s]))return;
    for(const s of open)sowBed17(s,i);
    task();refreshFarm();save();almanac17()
   },'batch17']],machinery17)
  }:null,'drill17_'+i])
 });
 book82('Run machinery',open.length+' empty prepared beds. The harvester skips wheat and full crates. Machines use no stamina.',rows,almanac17)
}

// Each crop keeps its saved identity and timing. Its profile is visible even at the middle stage.
function plant452(w,c,phase,x,z,h,id){
 const [name,,,,,,colour,kind]=c,green=['397729','6aa42b','589b26','87b831'];
 const a=id*2.399,y=.176+h,k=[.38,.74,1][phase],ripe=phase===2;
 const tall=['corn','flower','pod'].includes(kind),leafy=kind==='head';
 const curl=name==='Kale',scale=kind==='melon'?1.3:1;
 const bulb=(X,Y,Z,R,H,C,shape,lobes=0,depth=.092)=>{
  const rows=shape.map(([v,b])=>[Y+H*v,X,Z,R*b,R*b]);
  w.form(rows,C,false,.97,lobes?Math.max(lobes*5,24):15,(p,t,j,u,v)=>{
   const l=Math.cos(t*lobes+a),d=lobes?l*depth:0;
   p[0]+=u*R*d*shape[j][1];p[2]+=v*R*d*shape[j][1];
   return .74+.31*j/(shape.length-1)+d*1.2+(name==='Watermelon'?.195*l:0)
  })
 };
 const leaf=(i,L,H,W,tone)=>w.blade(x,.181+h*(tall?.094:.041)*i,z,a+i*2.399,L*k,H*k,W*k,tone);
 if(kind==='melon'&&phase){
  // Ground-hugging runners outside the ripening fruit.
  const R=ripe?.207:.109;
  for(let i=0;i<7;i++){
   const t=a+i*2.399;
   w.blade(x+Math.sin(t)*R*.63,.183,z+Math.cos(t)*R*.63,t,R*.77,.022+.025*Math.sin(t),R*.37,green[i%4])
  }
 }else{
 w.solid(x,.159,z,.029,h+.027,.028,'397b29',[[0,1],[.91,.72],[1,.36]]);
 for(let i=0;i<9;i++){
  const f=i/8,v=.91+.12*Math.sin(i*4+a);
  leaf(i,(tall?.377:.226)*v*scale,(tall?.042+.28*f:.069+.154*f)*v,(tall?.066:leafy?.105:.081)*v,green[(i+id)%4])
 }
 }
 if(!phase)return;
 if(kind==='flower'){
  if(name==='Tulips'){
   for(let j=0;j<7;j++){
    const t=j*2.4+a,dx=Math.cos(t),dz=Math.sin(t),r=(j%2?.047:.063)*k;
    w.form([[y-.054,x,z,.027,.026],[y+.008,x+dx*r,z+dz*r,.051*k,.05*k],[y+.074*k,x+dx*r*1.08,z+dz*r*1.08,.041*k,.04*k],[y+.118*k,x+dx*r*1.25,z+dz*r*1.25,.008,.008]],ripe?(j%2?'e1356a':colour):'8aaf37',false,.93,10)
   }
  }else{
   if(ripe)for(let j=0;j<15;j++){
    const t=j*2.4,co=Math.cos(t),si=Math.sin(t);
    w.form([[0,0,0,.013,.009],[.46,0,0,.046,.017],[.8,0,0,.031,.009],[1,0,0,.002,.003]],j%2?colour:'f49213',false,1,9,(p,angle,q,u,v)=>{
     const d=.044+p[1]*.145;
     p[0]=x+d*co-u*.037*si*Math.sin(q*1.047);
     p[1]=y+d*si+u*.037*co*Math.sin(q*1.047);p[2]+=z+.022*Math.sin(q)
    })
   }
   w.form([[-.043,y,.003,.003],[-.023,y,.093,.022],[.025,y,.096,.02],[.044,y,.023,.007]].map(([a,b,c,d])=>[z+a,x,b,c,c]),ripe?'81431a':'698e25',true)
  }
 }else if(kind==='melon'){
  const pumpkin=name==='Pumpkins';
  bulb(x,.174,z,ripe?.204:.104,ripe?.337:.184,ripe?colour:'739a29',[[0,.36],[.13,.79],[.38,1],[.61,1],[.83,.88],[.975,.51],[1,.12]],pumpkin?9:11,pumpkin?.11:.026);
  if(ripe)w.form([[.478,x,z,.035,.035],[.516,x,z,.03,.031],[.586,x+.034,z-.012,.02,.022],[.596,x+.054,z-.009,.018,.012]],'697025')
 }else if(kind==='berry'){
  const berry=name==='Strawberries';
  for(let j=0;j<(ripe?4:2);j++){
   const t=1.57*j+a,X=x+.123*Math.sin(t)*k,Z=z+.122*Math.cos(t)*k,Y=y-.134+.029*(j%2);
   const top=Y+.168*k;
   w.beam(x,y-.097,z,X,top,Z,.016,'558635');
   bulb(X,Y,Z,k*.083,k*.166,ripe?(j%2?colour:'cf2519'):'91b62e',berry?[[0,.084],[.28,.67],[.65,1],[.87,.88],[1,.33]]:[[0,.38],[.19,.84],[.52,1],[.84,.82],[1,.28]],berry?0:5,.046);
   for(let m=0;m<5;m++)w.blade(X,top,Z,m*1.257,.075*k,-.038*k,.02*k,'397525');
   if(berry&&ripe)for(let i=0;i<9;i++){
    const r=i%2?.062:.08;
    w.solid(X+Math.sin(i*2.4)*r,Y+(i%2?.053:.106),Z+Math.cos(i*2.4)*r,.008,.012,.008,'ffbf56',[[0,.35],[1,1]])
   }
  }
 }else if(kind==='head'){
  if(name==='Cabbages'){
   bulb(x,.22,z,.167*k,.265*k,ripe?'bdea72':'769b34',[[0,.5],[.28,1],[.65,.95],[.89,.7],[1,.15]],7,.047)
  }
  if(name==='Cauliflower'){
   bulb(x,.241,z,.165*k,.24*k,ripe?colour:'81a834',[[0,.58],[.23,.95],[.53,1],[.78,.88],[.924,.61],[1,.19]],10,.056)
  }
  for(let i=0;i<12;i++){
   const t=2.4*i+a,r=(name==='Spinach'?.21:.16)-.006*i;
   if(curl)for(let l=1;l<5;l++)for(const side of [-1,1]){
    const v=l*.21*k;
    w.blade(x+r*v*Math.sin(t),.2+i*.011+.34*v,z+r*v*Math.cos(t),t+side*1.15,.071*k,.067*k,.036*k,l%2?'285c3f':'529b45')
   }
   w.blade(x,.201+i*.011,z,t,r*k,(curl?.34:name==='Spinach'?.24:.213)*k,(curl?.072:.107)*k,i%3?name==='Cauliflower'?'618d38':colour:'44792e');
   w.blade(x,.202+i*.011,z,t,r*k*.91,(curl?.34:name==='Spinach'?.24:.213)*k+.009,.008,'a4be57')
  }
 }else if(kind==='cap'){
  w.form([[.193,x,z,.066,.067],[.28,x,z,.052,.053],[.345,x+.018,z,.031,.032]],'f2e1be');
  bulb(x+.018,.321,z,.155*k,.151*k,colour,[[0,.88],[.11,1],[.57,.84],[.9,.48],[1,.074]])
 }else if(kind==='root'){
  bulb(x,.151,z,.139*k,.234*k,ripe?colour:'99b659',[[0,.16],[.29,.79],[.55,1],[.81,.83],[1,.218]],name==='Garlic'?7:0)
 }else if(name==='Winter wheat'){
  for(let j=0;j<9;j++){
   const X=x+Math.sin(j*2.4)*.064,Z=z+Math.cos(j*2.4)*.06,Y=.148+h*(.67+.139*Math.cos(j*6.9));
   w.beam(x,.166,z,X,Y,Z,.019,ripe?'be8534':'81a43e');
   w.form([[Y-.022,X,Z,.016,.014],[Y+.058,X,Z,.036,.028],[Y+.151,X+.013,Z,.022,.019],[Y+.22,X+.022,Z,.003,.003]],ripe?colour:'a2b33a',false,.84,10)
  }
 }else if(name==='Leeks'){
  for(let j=-2;j<=2;j++)w.blade(x,.38,z,a+j*1.58,.17*k,.61*k,.043*k,j%2?'308967':'4a9954');
  bulb(x,.162,z,.064,.414*k,colour,[[0,.86],[.22,1],[.86,.61],[1,.4]])
 }else{
  for(const s of [-1,1]){
   const X=x+s*.078,Y=y-.318*k+(s>0?.036:-.071),corn=kind==='corn',pepper=name==='Chillies';
   const R=(corn?.068:pepper?.034:name==='Cucumber'?.066:.039)*k;
   if(name==='Peas')for(let i=0;i<5;i++)w.solid(X+.026*s,Y+.052*i+.036,z-.019,.075*k,.078*k,.065*k,ripe?'a6d935':'7db437',[[0,.36],[.5,1],[1,.41]])
   const rows=[[0,.13],[.12,.66],[.31,.96],[.66,1],[.88,.77],[1,.12]];
   w.form(rows.map(([t,b])=>[Y+t*.31*k,X+s*(corn?t*.086:pepper?.06*(1-t)**2:.027*Math.sin(3*t)),z,b*R,b*R]),ripe?colour:'95b530',false,.94,16);
   if(corn)for(let j=0;j<3;j++)w.blade(X,Y,z,j*1.59+s,.148*k,.162*k,.044*k,'659629');
   else w.beam(x,y-.037,z,X,Y+.306*k,z,.014,'5e9233')
  }
 }
 if(!ripe&&kind==='berry')for(let j=0;j<5;j++)w.blade(x,y,z,j*1.256,.07,.021,.027,'fff6cd')
}
