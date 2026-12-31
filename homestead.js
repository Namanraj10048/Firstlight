// Farm economy is optional. The existing chapter errands always take priority.
const farmSites=[
 ['Woolly',8.16,-2.3,1.85,'Care for Woolly'],
 ['Northern field · Centre',3.25,13.65,2.05,'Tend field'],
 ['Northern field · West',.05,13.65,2.05,'Tend field'],
 ['Northern field · East',6.45,13.65,2.05,'Tend field']
];
const livestock=[
 ['Buttercup','milk','bucket','Milk',180,8],
 ['Clover','eggs','','Collect eggs',120,5],
 ['Woolly','wool','shears','Shear',300,14]
];
const tiers=['Wooden','Stone','Iron','Diamond'];
const farmTools={shovel:'Shovel',pickaxe:'Pickaxe',axe:'Axe',bucket:'Bucket',shears:'Shears'};
const goods={milk:8,eggs:5,wool:14,wheat:4,wood:2};
const farmTimers=['grainTime','milkTime','eggsTime','woolTime'];
const plots83=['','West','East','Extra'];
const field88=i=>i===4?['Extra field',8,22]:farmSites[i];
function additions88(){return {plotExtra:1,grainTimeExtra:0,wateredGrainExtra:false,bed86_8:0,postDay88:0,answer88:0,foundP88:0,foundE88:0,stories88:0}}
function newPlots83(){
 const f={};
 for(const suffix of plots83.slice(1))Object.assign(f,{['plot'+suffix]:0,['grainTime'+suffix]:0,['wateredGrain'+suffix]:false});
 return f
}
function farmDefaults(){
 const f={...newPlots83(),...additions88(),...defaults9(),...coastDefaults(),plot:0,wateredGrain:false,rolls:2,pies:0,stew:0};
 for(const k of [...Object.keys(farmTools),...Object.keys(goods),...farmTimers,'milkCare','eggsCare','woolCare'])f[k]=0;
 return f
}
function validHomestead(f,t){
 return Object.keys(farmTools).every(k=>f[k]<=3)&&f.plot<=2&&
 [...Object.keys(goods),'rolls','pies','stew'].every(k=>f[k]<=24)&&
 farmTimers.every(k=>f[k]<=t+360*GAME_MINUTE+1)&&
 plots83.every(s=>f["plot"+s]<=2&&f["grainTime"+s]<=t+360*GAME_MINUTE+1&&(f["grainTime"+s]?f["plot"+s]===2:!f["wateredGrain"+s]))&&
 livestock.every(([,k])=>f[k+'Care']<=3&&!!f[k+'Time']===(f[k+'Care']===3))
}
function siteBlocked(x,z){
 return farmSites.some(([,a,b],j)=>j>0?Math.abs(x-a)<1.47&&Math.abs(z-b)<.99:Math.hypot(x-a,z-b)<(j===0?.89:.81))
}
const dueIn=key=>Math.max(0,Math.ceil((farm[key]-clock.elapsed)/GAME_MINUTE));
const dueAfter=minutes=>Math.ceil(clock.elapsed+minutes*GAME_MINUTE);
const toolName=k=>tiers[farm[k]]+' '+farmTools[k].toLowerCase();
function farmPanel(title,body,buttons,back){
 panel('MARIGOLD FARM   /   '+farm.coins+' COINS',title,body,buttons);
 if(back)by('counter').lastElementChild.onclick=()=>{openMenu('play');back()}
}
function farmDone(name,line,cost=0){
 energy=Math.max(0,energy-staminaCost(cost));refreshFarm();say(name,line)
}
function canWork(cost){
 if(energy>=staminaCost(cost))return true;
 farmPanel('Time for a break','You need '+staminaCost(cost)+' stamina and have '+Math.floor(energy*10)/10+'. Eat from your basket or rest in the cottage.',[
  ['Lunch basket',pantry,'lunch56'],...(!indoors&&!farm.region?[['Find the cottage',()=>track82(3),'bed56']]:[])
 ]);
 return false
}
function careLabel(k){
 const bits=farm[k+'Care'],left=dueIn(k+'Time');
 return bits===3?(left?left+' min':'Ready'):['Feed & water','Needs water','Needs feed'][bits]
}
function tendAnimal(index){
 const [name,k,tool,verb,minutes]=livestock[index],care=k+'Care',timer=k+'Time';
 const bits=farm[care],left=dueIn(timer),qty=(tool?1+farm[tool]:2)+Number(farm["friend18_"+index]>=5);
 const buttons=[];
 if(bits!==3){
  for(const [bit,label] of [[1,k==='eggs'?'Scatter grain':'Offer hay'],[2,'Fill water bowl']]){
   buttons.push([bits&bit?(bit===1?'Fed':'Watered'):label,bits&bit?null:()=>{
    const give=()=>{
    if(farm[care]&bit)return;
    if(bit===1)record56(index,'fed');
    farm[care]|=bit;
    if(farm[care]===3)farm[timer]=dueAfter(minutes);
    refreshFarm();save();tendAnimal(index)
    };
    if(bit===1)care84(index,false,give);else begin86('water',0,0,give)
   },bit===1?'giveFeed':'giveWater'])
  }
 }else if(!left){
  buttons.push([verb+' · +'+qty,()=>{
   if(farm[k]+qty>24)return say('Storage full','Make space for '+qty+' '+k+'. Your produce will wait.');
   if(!canWork(3))return;
   begin86(tool==='bucket'?'milk':tool?'shear':'eggs',0,0,()=>{
   if(farm[timer]===0||dueIn(timer)||farm[k]+qty>24)return;
   if(tool)useTool(tool);record56(index,'gather',qty);
   farm["friend18_"+index]=Math.min(5,farm["friend18_"+index]+1);farm[k]+=qty;farm[care]=farm[timer]=0;
   farmDone(name,'You collect '+qty+' '+k+'. Feed and water '+name+' again to begin another cycle.',3)
  })},'collectGoods'])
 }
 if(!index)buttons.push(['Brush Buttercup',()=>care84(0,true,()=>tendAnimal(0)),'brush84']);
 farmPanel(name,((bits&1)?['Hay eaten','Grain scattered','Hay nibbled'][index]+' · ':'')+careLabel(k)+'  ·  '+farm[k]+' / 24 '+k+' stored\n'+
 (tool?toolName(tool)+' · ':'')+qty+' '+k+' per '+minutes+' game minutes. '+(bits===3?'Collection costs '+staminaCost(3)+' stamina.':'Feed and fresh water are free from the farm.')+'\n'+log56(index),buttons)
}
function farmBook(){
 if(screen!=='play'||!by('bubble').hidden)return;
 const ready=farm.gift;
 almanac34('Farm almanac',livestock.map(([name,k])=>name+'  ·  '+careLabel(k)).join('\n')+
 '\n\nVisit the animals with E. Woolly grazes beside Buttercup. Across the lane from the corn are three Northern Fields.'+
 (ready?'':' Help Elias with the soup to open the workshop and grain plots.'),[
  ['Field journal · Fishing, trails & museum',discoveries30,'discovery30'],
  ['Farm dashboard',()=>dashboard27(),'dashboard27'],
  ['Farm automation',hub24,'hub24'],
  ['Crafting · 29 recipes',craft20,'craft20'],
  ['My shop · '+names21[farm.shopName21],shop21,'shop21'],
  ['Neighbour requests',friends22,'friends22'],
  [fairs23[clock.read().index][0]+(fairDay23()?' · Today':' · Calendar'),festival23,'festival23'],
  ['Friends on Four Legs',pasture18,'pasture18'],
  ['Home Sweet Home',home19,'home19'],

  ['Seasonal farming · Fields & crates',almanac17,'seasonal17'],
  ['Season calendar · Forecast & day speed',forecast16,'forecast16'],
  [(farm.postDay88===day69()?'Read again · ':'✉ Letter from ')+villagerNames[mail88()[0]],letter88,'mail88'],
  ['Food · '+Math.round(energy)+' / '+capacity86()+' stamina',pantry,'pantry'],
  ['Mastery '+level9()+' · Farm kitchen & stall',()=>mastery9(),'mastery9'],
  ['Azure Coast · '+farm.fish10+' fish · '+farm.shells10+' shells',coastBook10,'coastBook10'],
  ['Whispering Woods · Field notes',notes9,'notes9'],
  ['Farm workshop',ready?toolShop:null,'tools'],
  ['Fields · 3 north + extra',fields83,'fields83'],
  ['Stores & field guide',fieldGuide,'stores'],
  ['Farm improvements · Barn & extra field',buildMenu,'improve8'],
  ['Game guide & unlocks',guide82,'guide82'],
  ...(bought(5)&&!indoors&&!inWater()?[[ride==='horse'?'Dismount':'Call horse · H',callHorse,'horse8']]:[])
 ])
}
function fieldGuide(){
 farmPanel('The north field',Object.keys(goods).map(k=>k+'  '+farm[k]+'/24').join('    ·    ')+
 '\n\nUse a pickaxe to clear the plot, then dig with a shovel. Plant free wheat seed. Water once and harvest at gold. Cut trees only in Whispering Woods. Use slot 3 and E.\n\nSell goods to Martha after the soup gift. Use milk, eggs and wheat in the kitchen.',[],farmBook)
}
function toolShop(){
 const cost=[[12,0],[36,4],[80,6]];
 farmPanel(farm.shop===2?'Arthur’s forge':'Farm workshop',farm.wood+' wood\nUpgrade with farm materials and coins. Better tools give larger harvests or collections.',Object.keys(farmTools).map(k=>{
  const n=farm[k];
  if(n===3)return [toolName(k)+' · Max',null,'up'+k];
  const [base,wood]=cost[n],coins=price8(base);
  return [farmTools[k]+' → '+tiers[n+1]+' · '+coins+' coins'+(wood?' + '+wood+' wood':'')+' · '+({shovel:'+1 wheat, quicker planting',pickaxe:'Stronger strikes · save 0.5 stamina per bed',axe:'+1 wood per tree',bucket:'+1 milk per collection',shears:'+1 wool per collection'})[k],farm.coins>=coins&&farm.wood>=wood?()=>{
   if(farm[k]!==n||farm.coins<coins||farm.wood<wood)return;farm.coins-=coins;farm.wood-=wood;farm[k]++;save();toolShop()
  }:null,'up'+k]
 }),farm.shop===2?counter8:farmBook)
}
function pantry(){
 const eat=[['rolls','Bread roll',15],['pies','Farm pie',30],['stew','Root stew',45],['carrot','Carrot',8],['milk','Milk',12]];
 farmPanel('Lunch basket',Math.round(energy)+' / '+capacity86()+' stamina. 10 work actions or 5 perfect tool strikes add 1 permanent point, up to 250. Three perfect hits in a row restore 3. Rest or eat to refill.',[
  ...eat.map(([k,name,value])=>[name+' × '+farm[k]+' · +'+value,farm[k]&&energy<capacity86()-.5?()=>{
   const before=energy;farm[k]--;energy=Math.min(capacity86(),energy+value);
   farmDone(name,'Restored '+(energy-before).toFixed(1)+' stamina.')
  }:null,'eat'+k]),
  ['Cook a meal',kitchen,'cook'],['Picnic · 1 roll',!indoors&&farm.rolls?picnic8:null,'picnic']
 ],farmBook)
}
function kitchen(){
 const recipes=[['rolls','Bread roll',{wheat:1}],['pies','Farm pie',{wheat:1,eggs:1,milk:1}],['stew','Root stew',{potato:1,carrot:1,milk:1}]];
 farmPanel('Farm kitchen','Each recipe uses one of each ingredient.\n'+['wheat','milk','eggs','potato','carrot'].map(k=>k+' × '+farm[k]).join('  ·  '),recipes.map(([item,label,recipe])=>{
  const keys=Object.keys(recipe);
  return [label+' · '+keys.join(' + '),farm[item]<24&&keys.every(k=>farm[k]>0)?()=>{
   begin86('cook',0,0,()=>{for(const k of keys)farm[k]--;
   farm[item]++;pantry()})
  }:null,'make'+item]
 }),pantry)
}
function farmTrade(){
 farmPanel('Farm produce','Sell a whole stack to Martha or buy a roll for the road.',[
  ['Buy bread roll · '+price8(3)+' coins',farm.coins>=price8(3)&&farm.rolls<24?()=>{farm.coins-=price8(3);farm.rolls++;save();farmTrade()}:null,'buyRoll'],
  ...Object.entries(goods).map(([k,v])=>['Sell '+farm[k]+' '+k+' · '+farm[k]*v+' coins · 0 left · balance '+(farm.coins+farm[k]*v),farm[k]?()=>{
   farm.coins+=farm[k]*v;farm[k]=0;save();farmTrade()
  }:null,'sell'+k])
 ],()=>trade())
}
function farmAction(j){
 if(!j)return tendAnimal(2);
 if(!farm.gift)return say(farmSites[j][0],'Help Elias with the soup first. He’ll lend you his tools.');
 return grainPlot(j)
}
function fields83(){
 const rows=plots83.map((s,i)=>{
  if(i===3&&!bought(7))return ['Extra field · Unlock',()=>project82(7),'bed833'];
  const stage=farm['plot'+s],key='grainTime'+s,left=dueIn(key);
  const status=i!==3&&!farm.gift?'Help Elias with soup':stage===0?'Break rocks':stage===1?'Turn soil':!farm[key]?'Ready to sow':left?left+' min'+(farm['wateredGrain'+s]?' · Watered':' · Needs water'):'Ready to harvest';
  return [field88(i+1)[0]+' · '+(crop17(s)?.[0]?crop17(s)[0]+' · ':'')+status,!indoors&&!farm.region?()=>i===3?bought(7)?track82(townBase+9):project82(7):track82(farmStart+1+i):null,'bed83'+i]
 });
 book82('Northern fields',(!indoors&&!farm.region?'Choose a plot to track it. Press E beside its timber rim.':'Return to the farm to track a plot.')+'\n\n'+toolName('pickaxe')+' · '+range86('pickaxe')+' to clear\n'+toolName('shovel')+' · '+range86('shovel')+' to dig\nSow for free. Water to save up to 75 game minutes. Harvest at gold.',rows,farmBook)
}
function grainPlot(j){
 if(crop17(plots83[j-1]))return tend17(plots83[j-1]);
 const [name,x,z]=field88(j),suffix=plots83[j-1],plot='plot'+suffix,timer='grainTime'+suffix,wet='wateredGrain'+suffix;
 let type='water';
 const left=dueIn(timer),qty=6+farm.shovel,stamp=farm[timer],stage=farm[plot];
 let label,cost=0,action;
 if(farm[plot]<2){
  const k=farm[plot]?'shovel':'pickaxe';cost=8-farm[k];type=k;
  label=(farm[plot]?'Dig soil':'Break rocks')+' · '+toolName(k);
  action=()=>{farm[plot]++;return farm[plot]===1?'The rocks are gone. Dig the soil next.':'Choose free wheat or seasonal crops.'}
 }else if(!farm[timer]){
  type='sow';label='Sow wheat';cost=4;action=()=>{farm[timer]=dueAfter(300);return 'Wheat ripens in five game hours.'}
 }else if(left){
  label=farm[wet]?'Watered':'Water once · save up to 75 min';
  if(!farm[wet])action=()=>{actionDust("water");farm[wet]=true;farm[timer]=Math.max(Math.ceil(clock.elapsed),farm[timer]-75*GAME_MINUTE);return 'Watered the wheat.'}
 }else{
  type='harvest';label='Harvest '+qty+' wheat';cost=4;
  action=()=>{specialHarvest(farm[wet]);farm.wheat+=qty;farm.straw17=Math.min(99,farm.straw17+1);farm[plot]=farm.plough17?2:1;farm['soil17'+suffix]=Math.min(4,farm['soil17'+suffix]+1);farm['last17'+suffix]=0;farm[timer]=0;farm[wet]=false;return 'Bake bread in the lunch basket or sell wheat at the market.'}
 }
 farmPanel(name,(left?left+' game minutes remaining. ':'')+farm.wheat+'/24 wheat stored. Seed is free. '+qty+' per harvest · 300 min before watering.',[
  ...(farm[plot]===2&&!farm[timer]&&farm.gift?[
   ['Plant seasonal crops',()=>menu17(suffix),'seasonSow17'],soilRow17(suffix)
  ]:[]),
  [label+(workTimes83[type]?' · '+range86(type)+'':'')+(cost?' · '+staminaCost(cost)+' stamina':''),action?()=>{
   if(farm[timer]&&!left&&farm.wheat+qty>24)return say('Storage full','Use or sell wheat first. The grain will wait.');
   if(farm[timer]===stamp&&farm[plot]===stage&&canWork(cost))activity83(type==="harvest"?"reap":type,x,z,()=>{if(farm[timer]===stamp&&farm[plot]===stage)farmDone(name,action(),cost)})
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
 const sheep=sheep84=prop('Woolly',8.16,-2.3,w=>{
  for(const side of [-1,1])for(const end of [-1,1]){
   const x=.197*side,z=.269*end;
   w.form([[0,x,z,.072,.082],[.068,x,z,.064,.072],[.094,x,z,.049,.056,'804837'],[.214,x,z-.023,.054,.058],[.339,x,z,.081,.088,fleece],[.474,x,z,.103,.105,fleece]],face)
  }
  // Crimped fleece follows one continuous shoulder, back and rump.
  const curls=[];
  for(let j=0;j<=36;j++){
   const t=j/36,r=.36*Math.pow(Math.sin(t*Math.PI),.47)+.004;
   curls.push([t*1.15-.58,0,.618+.042*t,r,r*.97])
  }
  w.form(curls,fleece,true,.83,64,(p,a,j,u,v)=>{
   const f=Math.cos(a*12+.73*Math.sin(j*.8))*Math.cos(j*1.09);
   p[0]+=.026*f*u;p[1]+=.026*f*v;return .943+.057*f
  });
  w.form([[.554,0,.629,.073,.128],[.612,0,.585,.154,.191],[.759,0,.506,.209,.204],[.916,0,.457,.237,.178],[1.028,0,.456,.181,.165],[1.081,0,.459,.076,.095]],face);
  w.form([[.559,0,.671,.086,.078],[.602,0,.689,.149,.096],[.663,0,.67,.153,.106],[.734,0,.643,.094,.072]],'674240');
  w.form([[.671,0,.781,.018,.009],[.702,0,.774,.069,.021],[.725,0,.766,.042,.013]],'241829');
  for(const s of [-1,1]){
   w.ball(s*.128,.797,.639,.079,.098,.068,'160e15');
   w.ball(s*.119,.847,.669,.026,.027,.018,'ffffff');
   w.form([[.863,.423*s,.49,.012,.018],[.907,.346*s,.476,.082,.063],[.969,.301*s,.46,.107,.067],[1.009,.231*s,.46,.066,.035]],face);
   w.form([[.894,.381*s,.528,.013,.012],[.935,.317*s,.536,.067,.014],[.965,.291*s,.521,.041,.009]],'c57566')
  }
  w.form([[.984,0,.473,.197,.174],[1.044,0,.469,.242,.206],[1.146,0,.471,.203,.177],[1.193,0,.468,.098,.102],[1.209,0,.466,.027,.028]],fleece,false,.81,48,(p,a,j,u,v)=>{p[1]+=.023*Math.sin(9*a+j)});
  w.disc(0,.558,.462,.455,.067,.379,w.red);
  w.ball(0,.461,.668,.118,.125,.112,w.gold)
 });
 sheep.rotation.y=-1.05;
 for(const [i,[name,k]] of livestock.entries()){
  const [,x,z]=i===2?farmSites[0]:points[i+1];
  const el=document.createElement('span');
  el.className='ready91';el.textContent='!';el.hidden=true;
  el.setAttribute('aria-label',name+' ready to collect');by('hud').append(el);
  ready91.push({el,k,point:new V(x,[2.06,1.01,1.37][i],z)})
 }
 for(const [i,suffix] of plots83.entries()){
 const [,cx,cz]=field88(i+1),timer='grainTime'+suffix;
 const start88=farmArt.length;
 prop('Sprinklers',cx,cz,w=>{
  w.box(0,.22,.68,2.4,.07,.07,'197c87');
  for(const a of [-1,1]){
   w.disc(a,.23,.68,.085,.42,.085,'197c87');
   w.disc(a,.65,.68,.18,.06,.18,w.gold);
   for(let j=0;j<8;j++)w.ball(a-a*j*.065,.68+j*.07-j*j*.017,.64-j*.123,.044,.07,.046,'54dcff')
  }
 },()=>bought(3));
 const rim88=prop('North field',cx,cz,w=>{
  w.box(0,.015,0,2.44,.13,1.38,'633121');
  for(const s of [-1,1]){
   w.box(0,0,s*.7,2.53,.22,.09,w.oak);w.box(s*1.22,0,0,.1,.22,1.4,w.edge)
  }
 });
 prop('Packed soil',cx,cz,w=>{
  for(let j=0;j<7;j++){
   const X=-.96+j*.32;
   w.form([[-.638,X,.158,.125,.02],[-.54,X,.171,.173,.052],[-.23,X,.167,.161,.061],[.119,X,.171,.159,.068],[.47,X,.163,.166,.062],[.638,X,.167,.132,.037]],'764028',true,.83,14,(p,a,k)=>{
    p[1]+=.008*Math.sin(a*3+k+j);return .93+.12*Math.cos(4*a+j)
   })
  }
 },()=>farm['plot'+suffix]<2);
 prop('Field stones',cx,cz,w=>{
  for(let j=0;j<9;j++)w.form([[.125,0,0,.146,.136],[.204,0,0,.177,.163],[.269,.022,0,.139,.129],[.33,.047,.012,.086,.076],[.348,.057,.019,.038,.037]],['756059','766c63','645653'][j%3],false,.73,11,(p,a,k)=>{
    const stone=stone52(j);p[0]+=stone.x+.022*Math.sin(a*4+j);p[1]+=.034*Math.sin(j*7+a*2)+stone.y-.313;p[2]+=stone.z+.027*Math.sin(a*3+j);return .93+.072*k
   })
 },()=>farm['plot'+suffix]===0);
 for(const ripe of [false,true])prop(ripe?'Golden wheat':'Young wheat',cx,cz,w=>{
  for(let j=0;j<48;j++){
   const x=(j%12-5.5)*.19,z=(Math.floor(j/12)-1.5)*.29+.044*Math.sin(j);
   const h=(ripe?.7:.33)+.076*Math.cos(j*5);
   w.box(x,.13,z,.03,h,.028,ripe?'cb831f':'477d25');
   for(const s of [-1,1])w.ball(x+.04*s,.4*h+.12,z,.076,.4*h,.07,ripe?'d59d26':'7fa437');
   w.form([[h+.069,x,z,.013,.013],[h+.122,x,z,.049,.042],[h+.233,x+.025,z,.036,.038],[h+.311,x+.054,z,.005,.005]],ripe?'ffd34d':'b0ce48',false,.88,15,(p,a,j,u,v)=>{p[0]+=.004*Math.sin(5*a);return .84+.124*j});
   for(const s of [-1,1])w.blade(x,h+.168,z,s*1.53,.084,.153,.007,ripe?'ffc445':'8dac34')
  }
 },()=>!crop17(suffix)&&!!farm[timer]&&ripe===!dueIn(timer));
 if(i===3){
  for(let a=start88;a<farmArt.length;a++){const test=farmArt[a][1];farmArt[a][1]=()=>bought(7)&&test()}
  farmArt.push([rim88,()=>bought(7)])
 }
 }
 refreshFarm()
}
let farmStamp='';
function refreshFarm(){
 draw17();
 const n=Math.round(energy);
 if(by('strength').max!==capacity86()||by('strength').value!==n||!by('strengthLabel').textContent){
  by('strength').max=capacity86();by('strength').value=n;by('strengthLabel').textContent='Stamina '+n+' / '+capacity86()
 }
 const stamp=[farm.projects,...plots83.flatMap(s=>[farm["plot"+s],farm["grainTime"+s],dueIn("grainTime"+s)>0]),...farmTimers.map(k=>Number(farm[k]>0)+Number(farm[k]>clock.elapsed))].join('/');
 if(stamp===farmStamp)return;
 farmStamp=stamp;
 for(const [m,test] of farmArt)m.setEnabled(!!test())
}
by('almanac83').onclick=by('farmBook').onclick=farmBook;
by('upgrades83').onclick=()=>{openMenu('play');buildMenu(journal)};


// Draw the current tool at the hand only during a successful work stroke.
// A separate parent keeps the authored walk and petting tracks untouched.
let farmGrip,farmArm,heldTool,workAt;
function useTool(kind,idle=false){if(!idle){farm.slot8=keys8.indexOf(kind)+1;actionDust(kind)}
 if(!farmArm){
  const arm=player.getDescendants().find(n=>n.name==='ArmR');
  farmArm=new B.TransformNode('Work shoulder',scene);
  farmArm.parent=arm.parent;farmArm.setPivotPoint(arm.position.clone());arm.parent=farmArm;
  farmGrip=new B.TransformNode('Tool grip',scene);farmGrip.parent=arm;
  farmGrip.position.set(-.074,-.307,.058);
  scene.onBeforeRenderObservable.add(()=>{
   if(!heldTool||activityNow83)return;
   const t=Math.min(1,(performance.now()-workAt)/1250);
   if(!playing||indoors||!farm.slot8||screen==='petting'){
    heldTool.dispose();heldTool=null;farmArm.rotation.x=0;return
   }
   heldTool.setEnabled(!ride&&!inWater()&&screen==='play');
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
  for(let i=0;i<7;i++)w.disc(0,-.105+i*.025,0,.066,.021,.066,i%2?'85472a':'a76335');
  w.disc(0,.151,0,.073,.021,.073,'d99a4a');
  if(kind==='pickaxe'){
   // The striking point and bevel coincide with edges52, in grip coordinates.
   w.form([[-.284,0,-.465,.003,.004,'eee5c9'],[-.242,0,-.507,.013,.016,'dedcce'],[-.18,0,-.548,.022,.023],[-.105,0,-.577,.032,.03],[-.052,0,-.588,.043,.043],[0,0,-.59,.049,.049],[.065,0,-.585,.04,.037],[.15,0,-.567,.032,.028],[.225,0,-.53,.046,.017],[.261,0,-.505,.052,.005,'efe5d5']],metal,true,.72,16)
  }else if(kind==='axe'){
   w.form([[-.083,0,-.612,.034,.056],[-.067,0,-.612,.045,.066],[0,0,-.615,.05,.071],[.055,0,-.619,.037,.066],[.102,0,-.625,.029,.082],[.148,0,-.634,.021,.109],[.177,0,-.631,.014,.12,'cfccc8'],[.196,0,-.63,.003,.119,'fff2dd']],metal,true,.56,16)
  }else w.solid(0,-.77,0,.253,.26,.057,metal,[[0,.16],[.28,.92],[.96,1],[1,.6]]);
  if(kind==='pickaxe'||kind==='axe')w.disc(0,kind==='axe'?-.537:-.534,0,.078,.023,.078,'d99a4a')
 }
 heldTool=w.finish(kind);if(farm[kind+'9']||kind==='pickaxe'&&farm.fortune9)heldTool.material=mats[10];heldTool.parent=farmGrip;heldTool.layerMask=0x2fffffff;workAt=performance.now()-(idle?1300:0)
}

const ready91=[];
function markers91(){
 for(const {el,k,point} of ready91){
  el.hidden=true;
  if(!playing||indoors||farm.region||screen!=='play'||!by('bubble').hidden||farm[k+'Care']!==3||dueIn(k+'Time'))continue;
  const delta=point.subtract(camera.position);
  if(delta.length()>19||V.Dot(delta,camera.getForwardRay().direction)<.3)continue;
  const {x,y}=project88(point);
  if(x<16||x>innerWidth-16||y<38||y>innerHeight)continue;
  el.style.left=x+'px';el.style.top=(y+3*Math.sin(gameTime*3))+'px';el.hidden=false
 }
}
