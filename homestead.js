// Farm economy is optional. The existing chapter errands always take priority.
const farmSites=[
 ['Woolly',8.16,-2.3,1.85,'Care for Woolly'],
 ['Stone outcrop',9.3,13.65,1.82,'Mine stone'],
 ['Fallen timber',6.5,13.65,1.82,'Cut timber'],
 ['Grain plot',3.25,13.65,2.05,'Tend wheat']
];
const livestock=[
 ['Buttercup','milk','bucket','Milk',180,8],
 ['Clover','eggs','','Collect eggs',120,5],
 ['Woolly','wool','shears','Shear',300,14]
];
const tiers=['Wooden','Stone','Iron','Diamond'];
const farmTools={shovel:'Shovel',pickaxe:'Pickaxe',axe:'Axe',bucket:'Bucket',shears:'Shears'};
const goods={milk:8,eggs:5,wool:14,wheat:4,wood:2,stone:2};
const farmTimers=['stoneTime','woodTime','grainTime','milkTime','eggsTime','woolTime'];
function farmDefaults(){
 const f={plot:0,wateredGrain:false,rolls:2,pies:0,stew:0};
 for(const k of [...Object.keys(farmTools),...Object.keys(goods),...farmTimers,'milkCare','eggsCare','woolCare'])f[k]=0;
 return f
}
function validHomestead(f,t){
 return Object.keys(farmTools).every(k=>f[k]<=3)&&f.plot<=2&&
 [...Object.keys(goods),'rolls','pies','stew'].every(k=>f[k]<=24)&&
 farmTimers.every(k=>f[k]<=t+360*GAME_MINUTE+1)&&
 (!f.grainTime? !f.wateredGrain:f.plot===2)&&
 livestock.every(([,k])=>f[k+'Care']<=3&&!!f[k+'Time']===(f[k+'Care']===3))
}
function siteBlocked(x,z){
 return farmSites.some(([,a,b],j)=>j===3?Math.abs(x-a)<1.47&&Math.abs(z-b)<.99:Math.hypot(x-a,z-b)<(j===0?.89:.81))
}
const dueIn=key=>Math.max(0,Math.ceil((farm[key]-clock.elapsed)/GAME_MINUTE));
const dueAfter=minutes=>Math.ceil(clock.elapsed+minutes*GAME_MINUTE);
const toolName=k=>tiers[farm[k]]+' '+farmTools[k].toLowerCase();
function farmPanel(title,body,buttons,back){
 panel('MARIGOLD FARM   /   '+farm.coins+' COINS',title,body,buttons);
 if(back)by('counter').lastElementChild.onclick=()=>{openMenu('play');back()}
}
function farmDone(name,line,cost=0){
 energy=Math.max(0,energy-cost);refreshFarm();say(name,line)
}
function canWork(cost){
 if(energy>=cost)return true;
 say('Time for a break','This task takes '+cost+' stamina. Press F for food, or rest in the cottage. You can always walk home.');
 return false
}
function careLabel(k){
 const bits=farm[k+'Care'],left=dueIn(k+'Time');
 return bits===3?(left?left+' min':'Ready'):['Feed & water','Needs water','Needs feed'][bits]
}
function tendAnimal(index){
 const [name,k,tool,verb,minutes]=livestock[index],care=k+'Care',timer=k+'Time';
 const bits=farm[care],left=dueIn(timer),qty=tool?1+farm[tool]:2;
 const buttons=[];
 if(bits!==3){
  for(const [bit,label] of [[1,k==='eggs'?'Scatter grain':'Offer hay'],[2,'Fill water bowl']]){
   buttons.push([bits&bit?(bit===1?'Fed':'Watered'):label,bits&bit?null:()=>{
    farm[care]|=bit;
    if(farm[care]===3)farm[timer]=dueAfter(minutes);
    refreshFarm();save();tendAnimal(index)
   },bit===1?'giveFeed':'giveWater'])
  }
 }else if(!left){
  buttons.push([verb+' · +'+qty,()=>{
   if(farm[k]+qty>24)return say('Storage full','Make space for '+qty+' '+k+'. Your produce will wait.');
   if(!canWork(3))return;
   if(tool)useTool(tool);
   farm[k]+=qty;farm[care]=farm[timer]=0;
   farmDone(name,'You collect '+qty+' '+k+'. Feed and water '+name+' again to begin another cycle.',3)
  },'collectGoods'])
 }
 farmPanel(name,careLabel(k)+'  ·  '+farm[k]+' / 24 '+k+' stored\n'+
 (tool?toolName(tool)+' · ':'')+qty+' '+k+' per '+minutes+' game minutes. '+(bits===3?'Collection costs 3 stamina.':'Feed and fresh water are free from the farm.'),buttons)
}
function farmBook(){
 if(screen!=='play'||!by('bubble').hidden)return;
 const ready=farm.gift;
 farmPanel('Farm almanac',livestock.map(([name,k])=>name+'  ·  '+careLabel(k)).join('\n')+
 '\n\nVisit the animals with E. Woolly grazes beside Buttercup. Across the market lane from the corn, find the wheat plot, timber and stone.'+
 (ready?'':' Help Elias with the soup to open the workshop and grain plot.'),[
  ['Food · '+Math.round(energy)+' / 100 stamina',pantry,'pantry'],
  ['Farm workshop',ready?toolShop:null,'tools'],
  ['Stores & field guide',fieldGuide,'stores']
 ])
}
function fieldGuide(){
 farmPanel('The north field',Object.keys(goods).map(k=>k+'  '+farm[k]+'/24').join('    ·    ')+
 '\n\nUse a pickaxe to clear the plot, then dig with a shovel. Plant free wheat seed. Water once and harvest at gold. Cut fallen timber and mine stone nearby every 2 game hours.\n\nSell goods to Martha after the soup gift. Use milk, eggs and wheat in the kitchen.',[],farmBook)
}
function toolShop(){
 const cost=[[12,2,2],[36,4,4],[80,6,6]];
 farmPanel('Farm workshop',farm.wood+' wood   ·   '+farm.stone+' stone\nUpgrade with farm materials and coins. Better tools give larger harvests or collections.',Object.keys(farmTools).map(k=>{
  const n=farm[k];
  if(n===3)return [toolName(k)+' · Max',null,'up'+k];
  const [coins,wood,stone]=cost[n];
  return [farmTools[k]+' → '+tiers[n+1]+' · '+coins+' coins + '+wood+' of each',farm.coins>=coins&&farm.wood>=wood&&farm.stone>=stone?()=>{
   farm.coins-=coins;farm.wood-=wood;farm.stone-=stone;farm[k]++;save();toolShop()
  }:null,'up'+k]
 }),farmBook)
}
function pantry(){
 const eat=[['rolls','Bread roll',15],['pies','Farm pie',30],['stew','Root stew',45],['carrot','Carrot',8],['milk','Milk',12]];
 farmPanel('Lunch basket',Math.round(energy)+' / 100 stamina. Rest in the cottage or eat from your basket.',[
  ...eat.map(([k,name,value])=>[name+' × '+farm[k]+' · +'+value,farm[k]&&energy<99.5?()=>{
   const before=energy;farm[k]--;energy=Math.min(100,energy+value);
   farmDone(name,'Restored '+(energy-before).toFixed(1)+' stamina.')
  }:null,'eat'+k]),
  ['Cook a meal',kitchen,'cook']
 ],farmBook)
}
function kitchen(){
 const recipes=[['rolls','Bread roll',{wheat:1}],['pies','Farm pie',{wheat:1,eggs:1,milk:1}],['stew','Root stew',{potato:1,carrot:1,milk:1}]];
 farmPanel('Farm kitchen','Each recipe uses one of each ingredient.\n'+['wheat','milk','eggs','potato','carrot'].map(k=>k+' × '+farm[k]).join('  ·  '),recipes.map(([item,label,recipe])=>{
  const keys=Object.keys(recipe);
  return [label+' · '+keys.join(' + '),farm[item]<24&&keys.every(k=>farm[k]>0)?()=>{
   for(const k of keys)farm[k]--;
   farm[item]++;save();pantry()
  }:null,'make'+item]
 }),pantry)
}
function farmTrade(){
 farmPanel('Farm produce','Sell a whole stack to Martha or buy a roll for the road.',[
  ['Buy bread roll · 3 coins',farm.coins>=3&&farm.rolls<24?()=>{farm.coins-=3;farm.rolls++;save();farmTrade()}:null,'buyRoll'],
  ...Object.entries(goods).map(([k,v])=>['Sell '+farm[k]+' '+k+' · '+farm[k]*v+' coins',farm[k]?()=>{
   farm.coins+=farm[k]*v;farm[k]=0;save();farmTrade()
  }:null,'sell'+k])
 ],()=>trade())
}
function farmAction(j){
 if(!j)return tendAnimal(2);
 if(!farm.gift)return say(farmSites[j][0],'Help Elias with the soup first. He’ll lend you his tools.');
 if(j===3)return grainPlot();
 const k=j===1?'stone':'wood',tool=j===1?'pickaxe':'axe',n=farm[tool],qty=2+n,wait=dueIn(k+'Time');
 if(wait)return say(farmSites[j][0],'More '+k+' in '+wait+' game minutes.');
 farmPanel(farmSites[j][0],toolName(tool)+' · '+farm[k]+'/24 stored\nUse this material to upgrade tools in the farm almanac.',[
  ['Gather '+qty+' '+k+' · 6 stamina',()=>{
   if(farm[k]+qty>24)return say('Storage full','Use your materials or sell a stack to Martha.');
   if(!canWork(6))return;
   useTool(tool);farm[k]+=qty;farm[k+'Time']=dueAfter(120);
   farmDone('Gathered · '+k,'Added '+qty+' '+k+'. This spot replenishes in 2 game hours.',6)
  },'gather'+k]
 ])
}
function grainPlot(){
 const left=dueIn('grainTime'),qty=6+farm.shovel;
 let label,cost=0,action;
 if(farm.plot<2){
  const k=farm.plot?'shovel':'pickaxe';cost=8-farm[k];
  label=(farm.plot?'Dig soil':'Break rocks')+' · '+toolName(k);
  action=()=>{useTool(k);farm.plot++;return farm.plot===1?'The rocks are gone. Dig the soil next.':'The ground is ready for wheat.'}
 }else if(!farm.grainTime){
  label='Sow wheat';cost=4;action=()=>{farm.grainTime=dueAfter(300);return 'Wheat ripens in five game hours.'}
 }else if(left){
  label=farm.wateredGrain?'Watered':'Water once · save up to 75 min';
  if(!farm.wateredGrain)action=()=>{actionDust("water");farm.wateredGrain=true;farm.grainTime=Math.max(Math.ceil(clock.elapsed),farm.grainTime-75*GAME_MINUTE);return 'Watered the wheat.'}
 }else{
  label='Harvest '+qty+' wheat';cost=4;
  action=()=>{specialHarvest(farm.wateredGrain);farm.wheat+=qty;farm.grainTime=0;farm.wateredGrain=false;return 'Bake bread in the lunch basket or sell wheat at the market.'}
 }
 farmPanel('Grain plot',(left?left+' game minutes remaining. ':'')+farm.wheat+'/24 wheat stored. Seed is free.',[
  [label+(cost?' · '+cost+' stamina':''),action?()=>{
   if(farm.grainTime&&!left&&farm.wheat+qty>24)return say('Storage full','Use or sell wheat first. The grain will wait.');
   if(canWork(cost))farmDone('Grain plot',action(),cost)
  }:null,'grainAction']
 ])
}

const farmArt=[];
function buildFarm(){
 function prop(name,x,z,draw,visible){
  const w=workshop();draw(w);
  const m=w.finish(name);m.position.set(x,0,z);
  if(visible)farmArt.push([m,visible]);
  return m
 }
 const fleece='fff2cf',face='372331';
 const sheep=prop('Woolly',8.16,-2.3,w=>{
  for(const side of [-1,1])for(const end of [-1,1]){
   w.disc(.19*side,0,.27*end,.128,.43,.128,face);
   w.disc(.19*side,.08,.27*end,.105,.22,.105,'945644')
  }
  w.ball(0,.25,0,.72,.72,1.09,fleece);
  for(let i=0;i<5;i++)for(let j=0;j<9;j++){
   const a=j*.64+.14*(i%2),r=.3-.029*(i-2)**2;
   w.ball(Math.cos(a)*r,.48+Math.sin(a)*r,i*.19-.38,.32,.31,.35,fleece)
  }
  w.ball(0,.59,.47,.54,.55,.49,face);
  w.ball(0,.545,.671,.336,.232,.222,'674240');
  w.ball(0,.672,.766,.115,.063,.045,'241829');
  for(const s of [-1,1]){
   w.ball(s*.128,.797,.666,.079,.098,.068,'160e15');
   w.ball(s*.119,.847,.697,.026,.027,.018,'ffffff');
   w.ball(s*.287,.913,.46,.25,.119,.132,face);
   w.ball(s*.306,.95,.511,.165,.065,.043,'c57566');
   w.ball(s*.16,1,.49,.27,.206,.29,fleece)
  }
  w.ball(0,1.025,.545,.34,.235,.286,fleece);
  w.disc(0,.558,.462,.455,.067,.379,w.red);
  w.ball(0,.461,.668,.118,.125,.112,w.gold)
 });
 sheep.rotation.y=-1.05;
 for(const [i,[name,k]] of livestock.entries()){
  const [,x,z]=i===2?farmSites[0]:points[i+1];
  prop(name+' produce',x,z,w=>{
   const h=[2.2,1.1,1.46][i];
   w.ball(0,h,0,.24,.23,.24,w.gold);
   w.disc(0,h-.086,0,.085,.12,.085,w.gold)
  },()=>farm[k+'Care']===3&&!dueIn(k+'Time'))
 }
 prop('North field',3.25,13.65,w=>{
  w.box(0,.015,0,2.44,.13,1.38,'633121');
  for(const s of [-1,1]){
   w.box(0,0,s*.7,2.53,.22,.09,w.oak);w.box(s*1.22,0,0,.1,.22,1.4,w.edge)
  }
 });
 prop('Packed soil',3.25,13.65,w=>{
  for(let j=0;j<7;j++)w.ball(-.96+j*.32,.13,0,.35,.13,1.28,'ab6843')
 },()=>farm.plot<2);
 prop('Field stones',3.25,13.65,w=>{
  for(let j=0;j<9;j++)w.ball(-1+j*.245,.135,Math.sin(j*5)*.34,.38,.35,.4,'857f81')
 },()=>farm.plot===0);
 for(const ripe of [false,true])prop(ripe?'Golden wheat':'Young wheat',3.25,13.65,w=>{
  for(let j=0;j<48;j++){
   const x=(j%12-5.5)*.19,z=(Math.floor(j/12)-1.5)*.29+.044*Math.sin(j);
   const h=(ripe?.7:.33)+.076*Math.cos(j*5);
   w.box(x,.13,z,.03,h,.028,ripe?'cb831f':'477d25');
   for(const s of [-1,1])w.ball(x+.04*s,.4*h+.12,z,.076,.4*h,.07,ripe?'d59d26':'7fa437');
   w.ball(x,h+.07,z,.104,.235,.108,ripe?'ffd34d':'b0ce48')
  }
 },()=>!!farm.grainTime&&ripe===!dueIn('grainTime'));
 prop('Outcrop',9.3,13.65,w=>{
  for(let i=0;i<6;i++)w.ball(Math.cos(i*2)*.29,0,Math.sin(i*2)*.29,.62,.46+i*.08,.61,'6c7380')
 });
 prop('Mineral caps',9.3,13.65,w=>{
  for(let j=0;j<4;j++)w.solid(j*.16-.24,.51,0,.19,.64-.056*j,.21,'8ddada',[[0,.94],[.76,1],[1,.03]])
 },()=>!dueIn('stoneTime'));
 prop('Old stump',6.5,13.65,w=>{
  w.disc(0,0,0,.76,.48,.76,w.timber);w.disc(0,.48,0,.7,.023,.7,w.edge);
  w.disc(0,.505,0,.45,.015,.45,w.oak)
 });
 prop('Cut timber',6.5,13.65,w=>{
  for(let i=0;i<3;i++){
   const x=(i-1)*.27;
   w.disc(x,.5,0,.23,.38,.23,w.oak);w.disc(x,.88,0,.19,.015,.19,w.cream)
  }
 },()=>!dueIn('woodTime'));
 refreshFarm()
}
let farmStamp='';
function refreshFarm(){
 const n=Math.round(energy);
 if(by('strength').value!==n||!by('strengthLabel').textContent){
  by('strength').value=n;by('strengthLabel').textContent='Stamina '+n+'% · F'
 }
 const stamp=[farm.plot,farm.grainTime,...farmTimers.map(k=>Number(farm[k]>0)+Number(farm[k]>clock.elapsed))].join('/');
 if(stamp===farmStamp)return;
 farmStamp=stamp;
 for(const [m,test] of farmArt)m.setEnabled(!!test())
}
by('farmBook').onclick=farmBook;


// Draw the current tool at the hand only during a successful work stroke.
// A separate parent keeps the authored walk and petting tracks untouched.
let farmGrip,farmArm,heldTool,workAt;
function useTool(kind){actionDust(kind);
 if(!farmArm){
  const arm=player.getDescendants().find(n=>n.name==='ArmR');
  farmArm=new B.TransformNode('Work shoulder',scene);
  farmArm.parent=arm.parent;farmArm.setPivotPoint(arm.position.clone());arm.parent=farmArm;
  farmGrip=new B.TransformNode('Tool grip',scene);farmGrip.parent=arm;
  farmGrip.position.set(-.065,-.36,.03);
  scene.onBeforeRenderObservable.add(()=>{
   if(!heldTool)return;
   const t=Math.min(1,(performance.now()-workAt)/1250);
   if(t===1||screen!=='play'||by('bubble').hidden){
    heldTool.dispose();heldTool=null;farmArm.rotation.x=0;return
   }
   const lift=Math.sin(Math.PI*t),swing=Math.sin(4*Math.PI*t);
   farmArm.rotation.x=-lift*(1.15+.44*swing);
   farmGrip.rotation.x=heldTool.name==='bucket'?-farmArm.rotation.x:-.23+.35*swing
  })
 }
 heldTool?.dispose();
 const w=workshop(),metal=['b8753d','737580','c9d8dc','2adbd5'][farm[kind]];
 if(kind==='bucket'){
  w.solid(0,-.44,0,.34,.31,.34,metal,[[0,.75],[1,1]],true);
  w.disc(0,-.139,0,.31,.012,.31,w.cream);
  for(const i of [-1,1])w.disc(.14*i,-.15,0,.022,.16,.022,w.ink);
  w.box(0,0,0,.31,.02,.021,w.ink)
 }else if(kind==='shears'){
  for(const s of [-1,1]){
   w.ball(s*.04,-.06,0,.082,.14,.08,w.red);
   w.solid(s*.024,-.35,0,.042,.31,.067,metal,[[0,.1],[1,1]])
  }
 }else{
  w.disc(0,-.59,0,.061,.76,.061,w.timber);
  if(kind==='pickaxe'){
   for(let i=-5;i<=5;i++)w.box(0,-.59+.005*i*i,i*.052,.081,.095-.009*Math.abs(i),.065,metal)
  }else if(kind==='axe')w.box(0,-.63,.066,.12,.235,.26,metal);
  else w.solid(0,-.77,0,.253,.26,.057,metal,[[0,.16],[.28,.92],[.96,1],[1,.6]])
 }
 heldTool=w.finish(kind);heldTool.parent=farmGrip;workAt=performance.now()
}
