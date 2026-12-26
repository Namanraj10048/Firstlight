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
  else for(let j=0;j<4;j++)n+=farm['crate17_'+i+'_'+j]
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
 book82(c[0],name+'   ·   '+duration+' min\n'+c[4]+' per harvest × '+c[8]+' picking(s). Base price '+c[5]+' each.\n'+(old===i?'Repeated crop · soil −1':old?'Rotation · soil +1':'First planting')+'   ·   Soil '+soil+'/4.\nRain or watering saves 25%. Crops survive a season change.',[
  ['Plant · '+(farm[seed]?'1 packet':c[3]+' coins')+' · 2 stamina',()=>{
   if(!canWork(4)||farm['grainTime'+s]||!eligible17(c)||(!farm[seed]&&farm.coins<c[3]))return;
   activity83('sow',x,z,()=>{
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
 const rows=[];
 if(left)rows.push([farm[wet]?'Watered':'Water · save up to '+water17(s)+' min',farm[wet]?null:()=>activity83('water',x,z,()=>{
  farm[wet]=true;farm[timer]=Math.max(Math.ceil(clock.elapsed),farm[timer]-water17(s)*GAME_MINUTE);farmDone(name,'Watered '+c[0].toLowerCase()+'.')
 }),'water17']);
 else rows.push(['Harvest '+n+' · '+grades17[g],()=>{
  if(farm[crate]+n>24)return say('Crate full','Sell this grade through F → Seasonal farming → Harvest crates. Your crop will wait.');
  if(canWork(4))activity83('harvest',x,z,()=>{
   reapBed17(s);
   farmDone(c[0],n+' '+grades17[g]+' stored. Sell through F → Seasonal farming.'+(farm[timer]?' The next crop is growing.':''),4)
  })
 },'pick17']);
 if(weeds17(s))rows.push(['Pull weeds · 1 stamina',()=>{if(canWork(2)){energy-=staminaCost(2);farm['weed17'+s]=0;save();tend17(s)}},'weed17']);
 rows.push(soilRow17(s),['Harvest crates',()=>crates17(()=>tend17(s)),'crates17']);
 book82(c[0],name+'   ·   '+(left?left+' min':'Ripe')+'   ·   '+farm['pick17'+s]+' picking(s) left\nSoil '+farm['soil17'+s]+'/4   ·   '+grades17[g]+'   ·   '+rate17(i,g)+' coins each\n'+(weeds17(s)?'Weeds reduce quality by one grade.':'Water, fertile soil and compost improve quality.'),rows,()=>openMenu('play'))
}
function crates17(back=almanac17){
 task();
 const rows=[];
 for(let i=1;i<crops17.length;i++)for(let g=0;g<4;g++){
  const k='crate17_'+i+'_'+g,n=farm[k],seed='packet17_'+i;
  if(!n)continue;
  const label=crops17[i][0]+' · '+grades17[g],price=rate17(i,g);
  rows.push([label+' × '+n,()=>{
   const sell=q=>{if(farm[k]<q)return;farm[k]-=q;farm.coins+=q*price;save();crates17(back)};
   book82(label,n+' / 24 held · '+price+' coins each\nSeed packets held · '+farm[seed],[
    ['Sell one · +'+price,()=>sell(1),'one17'],
    ['Sell crate · +'+n*price,()=>sell(n),'all17'],
    ['Mill one into a seed packet',farm.seedMill17&&farm[seed]<24?()=>{farm[k]--;farm[seed]++;save();crates17(back)}:null,'mill17'],
    ['Compost one',farm.compost17<99?()=>{farm[k]--;farm.compost17++;save();crates17(back)}:null,'rot17']
   ],()=>crates17(back))
  },k])
 }
 book82('Harvest crates',rows.length?'Martha collects from the farm. Choose a crate to sell, compost or save seed.':'Empty · harvest a seasonal crop first.',rows,back)
}
function equipment17(){
 task();
 const rows=[['drill17','Seed drill',85,'Sow several prepared fields'],['harvester17','Harvester',120,'Pick ripe seasonal beds together'],['scare17','Scarecrow',25,'Protect all beds from weeds'],['seedMill17','Seed maker',35,'Mill produce in Harvest crates'],['plough17','Plough',55,'Leave harvested beds ready to plant'],['hive17','Beehive',48,'Collect honey daily after planting flowers']];
 const flowers=plots83.some(s=>crop17(s)?.[7]==='flower');
 book82('Farm equipment',farm.straw17+' trimmings   ·   '+farm.compost17+' compost\nTwo trimmings make one compost. Tulips or sunflowers feed the bees while planted.',[
  ['Make compost',farm.straw17>=2&&farm.compost17<99?()=>{farm.straw17-=2;farm.compost17++;save();equipment17()}:null,'mix17'],
  ...rows.map(([k,n,c,line])=>[n+' · '+(farm[k]?'Owned':c+' coins')+' · '+line,!farm[k]&&farm.coins>=c?()=>{farm[k]=true;farm.coins-=c;save();equipment17()}:null,k]),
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
 const lines=crops17.map((c,i)=>c&&c[1]===index?c[0]+' · '+farm['packet17_'+i]+' packets · '+c[3]+' coins · '+c[4]+' × '+c[8]+' picks':'').filter(Boolean);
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
  const [,x,z]=field88(j+1),w=workshop(),kind=c[7],color=c[6],ripe=phase===2;
  const size=[.35,.74,1][phase],rows=kind==='melon'?2:kind==='berry'?4:3,cols=kind==='melon'?4:6;
  for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
   const a=(col-(cols-1)*.5)*2.25/cols,b=(r-(rows-1)*.5)*1.25/rows;
   const h=size*(kind==='corn'?1.37:kind==='flower'?.83:kind==='pod'?.66:.35)*(.96+.13*Math.cos(r*11+col*24));
   const y=.16+h;
   w.disc(a,.14,b,.031,h,.032,'438033');
   for(let k=0;k<9;k++){
    const ang=2.4*k+col,dx=Math.sin(ang),dz=Math.cos(ang);
    const tall=kind==='corn'||kind==='flower'||kind==='pod';
    w.blade(a,.15+h*k*.096,b,ang,size*(tall?.36:.22),size*(tall?.26:.09),size*(tall?.073:.086),['327929','75b32a','4b9a27'][k%3])
   }
   if(!ripe)continue;
   if(kind==='flower'){
    for(let k=0;k<9;k++){const t=k*6.283/9;w.ball(a+.103*Math.cos(t),y-.029+.103*Math.sin(t),b,.088,.095,.056,color)}
    w.ball(a,y-.076,b-.025,.16,.16,.112,'7f4120')
   }else if(kind==='melon'){
    for(let k=0;k<9;k++)w.ball(a+.081*Math.cos(k*.698),.19,b+.081*Math.sin(k*.698),.275,.332,.275,k%3?color:iColor17(color));
    w.disc(a,.49,b,.048,.107,.052,'5f7335')
   }else if(kind==='berry'){
    for(let k=0;k<4;k++){
     const t=1.57*k+col*.71+r,x1=a+.134*Math.sin(t),z1=b+.132*Math.cos(t),h1=y-.099+.039*(k%2);
     w.solid(x1,h1,z1,.161,.181,.164,k%2?color:'c91416',c===crops17[1]?[[0,.24],[.49,.92],[.72,1],[1,.52]]:w.oval);
     for(let m=0;m<4;m++)w.blade(x1,h1+.18,z1,m*1.57,.085,-.035,.026,'468023')
    }
   }else if(kind==='head'){
    for(let k=0;k<7;k++)w.ball(a+.074*Math.sin(k),.335+.028*Math.cos(k*2),b+.074*Math.cos(k),.188,.21,.166,color)
   }else if(kind==='cap'){
    w.disc(a,.18,b,.11,.21,.11,'f2e1be');w.solid(a,.36,b,.34,.16,.34,color,[[0,1],[.47,.91],[.86,.52],[1,.18]],true)
   }else if(kind==='root')w.ball(a,.171,b,.266,.246,.27,color);
   else for(const sign of [-1,1])w.solid(a+sign*.078,y-.29,b,.113,.315,.122,color,[[0,.22],[.25,.9],[.7,1],[1,.21]],true)
  }
  if(weeds17(s))for(let i=0;i<7;i++)w.ball(i*.28-.85,.19,.55,.106,.26,.114,'907134');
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
   book82(c[0],open.map(fieldName17).join('\n')+'\nUses stored packets first. Remaining cost '+cost+' coins.',[['Sow all '+open.length+' fields',()=>{
    if(farm.coins<cost)return;
    for(const s of open)sowBed17(s,i);
    task();refreshFarm();save();almanac17()
   },'batch17']],machinery17)
  }:null,'drill17_'+i])
 });
 book82('Run machinery',open.length+' empty prepared beds. The harvester skips wheat and full crates. Machines use no stamina.',rows,almanac17)
}
