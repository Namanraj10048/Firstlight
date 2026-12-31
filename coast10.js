// Azure Coast. The pier and skerry share the coastal layer, separated by open water.
function coastDefaults(){return {azure:0,fish10:0,shells10:0,beach10:0,beachDay10:0,survey10:0,caveDay10:0,shared10:false}}
function valid10(f){return f&&f.azure<=11&&f.fish10<=24&&f.beach10<64&&f.survey10<8}
const sites10=[
 ['Captain Finn',-1.7,96,2.45,'Talk to Finn'],
 ['Marina',8,126,2.25,'Talk to Marina'],
 ['Fishing bay',6,129,2.1,'Cast a line'],
 ['Bay stall',11,126,2.1,'Buy or sell fish'],
 ['Fish market',-9,113,2.32,'Trade fish and shells'],
 ['Coral',9,113,2.2,'Cook with Coral'],
 ['Pearl',28,125,2.35,'Talk to Pearl'],
 ['Anemones',33,128,2.25,'Survey anemones'],
 ['Hermit crabs',39,126,2.25,'Survey crabs'],
 ['Starfish',44,129,2.25,'Survey starfish'],
 ['Finn’s pier',0,141,2.26,'Board the cutter'],
 ['Seaside cave',0,197,2.5,'Explore the crystal seam'],
 ['Homeward boat',0,181,2.3,'Sail back to the pier'],
 ['Hugo',-30,123,2.2,'Talk to Hugo'],
 ['Sunset point',-70,128,2.8,'Watch the sunset'],
 ['Pearl’s cottage',24,106,2.3,'Read Pearl’s field book'],
 ['Finn’s cottage',-23,104,2.3,'Read Finn’s log'],
 ['Fishing pier',0,136,2,'Fish off the pier']
];
for(const [x,z] of [[-15,127],[19,128],[52,127],[79,126],[-49,126],[-6,188]])sites10.push(['Sun shell',x,z,1.85,'Collect shell']);
let start10,coast10;
const rooms10=[[-9,113,'Fish market','17579a'],[9,113,'Salt & Citrus','cd543d'],[24,106,'Pearl’s cottage','148ca0'],[-23,104,'Finn’s cottage','185887'],[-30,123,'Light station','c34536']];
const quest10=[
 [0,'Meet Captain Finn by the welcome arch.'],[1,'Ask Marina about fishing at the bay.'],
 [2,'Catch a fish at the bay or pier.'],[5,'Share a fish with Coral or feed a dog.'],
 [5,'Cook a harbour stew with Coral. Bring two fish.'],[6,'Find Pearl beside the tide pools.'],
 [7,'Survey all three pools, then report to Pearl.'],[10,'Take Finn’s cutter from the end of the pier.'],
 [11,'Recover the lens in the seaside cave.'],[13,'Bring the lens to Hugo inside the lighthouse.'],
 [14,'The light is back. Visit Sunset Point.'],[0,'The First Horizon complete. Visit the skerry daily for relics.']
];
function target10(){
 let id=quest10[farm.azure][0];
 if(farm.azure===6)id=[7,8,9].find(i=>!(farm.survey10&1<<(i-7)))??6;
 if(farm.azure===8&&player.position.z<170)id=10;
 if(player.position.z>170&&farm.azure!==8)id=12;
 return sites10[id]
}
function coastBook10(){
 farmPanel('Azure Coast · The First Horizon',(farm.travel&32?quest10[farm.azure][1]:'Reach stage 14 and follow the blue road northeast of Martha. Bring 300 coins.')+
 '\nFish '+farm.fish10+'/24   ·   Shells '+farm.shells10+'   ·   Pools '+[1,2,4].filter(n=>farm.survey10&n).length+'/3\nWalk through open doors. Follow the arrow and distance at the top of the screen. Fish at the bay or pier, trade in the market or feed either dog with B. The tide brings new shells each morning.',[
 ['Things to do · Beach directions',coastList12,'list12'],['Seafood basket',basket10,'basket10'],['Coastal recipes',()=>recipe10(false),'recipes10']
 ],farmBook)
}
function coastSay(name,line,next){
 if(next===farm.azure+1){farm.azure=next;soundCue(785,.27,.045)}
 say(name,line)
}
function feed10(i){
 if(!farm.fish10||resting(i))return;
 if(!takeFish57(1))return;earnBond(i,7);companions[i].joy=3;farm.shared10=true;
 coastSay(companions[i].name,'A clean bowl and a wagging tail. +7 friendship.'+(farm.azure===3?' Bring two more fish to Coral.':''),4)
}
function basket10(){
 farmPanel('Seafood basket · '+farm.fish10+'/24','Fish from the coast, the pond or either stall. Call your companion first.',companions.map((d,i)=>['Feed '+d.name+' · 1 fish · +7 friendship',farm.fish10&&!resting(i)?()=>feed10(i):null,'feedFish'+i]),farmBook)
}
function trade10(bay){
 const sale=fishPrice57(),price=price8(bay?6:5),again=()=>{save();soundCue(630,.17);trade10(bay)};
 farmPanel(bay?'Marina’s bay stall':'Fish market',farm.fish10+'/24 fish · '+farm.shells10+' shells. Catches sell first. Shop fish resell for at most what you paid.',[
 ['Buy a fish · '+price+' coins',farm.fish10<24&&farm.coins>=price?()=>{if(farm.fish10>=24||farm.coins<price)return;farm.coins-=price;farm.fish10++;farm['paidFish'+price]++;again()}:null,'buyFish'],
 ['Sell a fish · '+sale+' coins',farm.fish10?()=>{if(fishPrice57()===sale&&takeFish57(1,true))farm.coins+=sale;again()}:null,'sellFish'],
 ['Sell all shells · '+farm.shells10*7+' coins',farm.shells10?()=>{farm.coins+=7*farm.shells10;farm.shells10=0;again()}:null,'sellShells'],
 ['Feed a companion',basket10,'basket10']
 ])
}
function fish10(coast=true){
 if(farm.fish10>=24)return basket10();
 begin86('fish',0,0,()=>{
  farm.catch86++;farm.fish10++;energy=Math.min(capacity86(),energy+8);
  if(coast&&farm.azure===2)farm.azure=farm.shared10?4:3;
  say(landed28(coast),'Fish stored · '+farm.fish10+'/24. +8 stamina. '+(coast?quest10[farm.azure][1]:'Use B to feed your dogs.'))
 })
}
function recipe10(cafe){
 const order=cafe&&farm.azure===4,meal=farm.gift11===2?35:25;
 function cook(n){
  begin86('cook',0,0,()=>{
   if(!takeFish57(n))return;
   if(order&&n===2){farm.coins+=36;return coastSay('Coral','Stew for the survey crew! Here are 36 coins. Pearl is waiting by the pools.',5)}
   energy=Math.min(capacity86(),energy+meal*n);
   say('Seafood supper','You share the warm meal. Up to '+meal*n+' stamina restored.')
  })
 }
 farmPanel(cafe?'Coral · Salt & Citrus':'Coastal recipes',farm.fish10+' fish · '+(order?'Two fish for the survey crew. Stir the pot for me?':cafe?'The market across the lane sells fresh fish.':'Eat a warm meal or visit Coral for her order.'),[
 ...(cafe&&farm.azure===3?[['Share a fish with Coral',farm.fish10?()=>{if(!takeFish57(1))return;farm.shared10=true;coastSay('Coral','Thank you! Come back with two fish for the crew.',4)}:null,'shareFish']]:[]),
 ['Grilled fish · 1 fish · +'+meal+' stamina',farm.fish10?()=>cook(1):null,'grill10'],
 [order?'Deliver harbour stew · 2 fish · +36 coins':'Harbour stew · 2 fish · +'+(meal*2)+' stamina',farm.fish10>=2?()=>cook(2):null,'stew10']
 ])
}
function near10(){
 let id=-1,min=1;
 sites10.forEach(([,x,z,r],i)=>{
  if(i>=18&&farm.beachDay10===day69()&&(farm.beach10&1<<(i-18)))return;
  const d=Math.hypot(player.position.x-x,player.position.z-z)/r;
  if(d<min){min=d;id=start10+i}
 });
 return id
}
function cave10(){
 if(activityNow83)return;
 if(farm.caveDay10>=day69())return farmPanel('Seaside cave','You already searched this seam today. Come back tomorrow.',[['Enchant with stored relics',forge9,'enchant10']]);
 const first=farm.azure===8;
 search91(11,()=>{
  if(farm.caveDay10>=day69())return;
  const bond=[0,1].reduce((v,i)=>v+(resting(i)?0:rank(i)),0),n=2+Number(Math.random()<bond*.08);
  farm.caveDay10=day69();farm.relic9+=n;
  if(farm.azure===8)farm.azure=9;
  save();farmPanel('Seaside cave',(first?'You found the brass lens! Bring it to Hugo in the striped lighthouse. ':'The tide brought more crystals. ')+'+'+n+' relics. Return tomorrow for more.',[['Enchant tools',forge9,'enchant10']])
 },sites10)
}
function coastTalk(i){
 const a=farm.azure,[name]=sites10[i],hint=quest10[a][1];
 if(i>=18){
  if(farm.beachDay10!==day69()){farm.beach10=0;farm.beachDay10=day69()}
  const bit=1<<(i-18);if(farm.beach10&bit)return;
  farm.beach10|=bit;farm.shells10++;soundCue(997,.23);save();return hintLife('Sun shell · '+farm.shells10+' collected. Sell at the fish market.')
 }
 if(i===0)return coastSay('Finn',(farm.met8&32?'I remember you from the Old Quarter! ':'Captain once, storyteller now. ')+'Our beacon went dark in a squall. Marina saw the last flash from the fishing bay. '+(a?hint:''),1);
 if(i===1)return coastSay('Marina','Wait for the dip, click to hook, then hold and release to keep the line in the middle. Fish beside my stall or on the pier. '+(a>1?hint:''),2);
 if(i===2||i===17)return fish10();
 if(i===3||i===4)return trade10(i===3);
 if(i===5)return recipe10(true);
 if(i===6)return coastSay('Pearl',a===6&&farm.survey10===7?'Three pools, one drift line. The lens washed into the skerry cave. Finn will take you there.':a===5?'Something glittered in the shallows. Look in all three pools, then come back.':hint,a===6&&farm.survey10===7?7:6);
 if(i<=9){
  if(a<6)return say(name,'Let Pearl show you how to survey the pools first.');
  const bit=1<<(i-7);
  if(!(farm.survey10&bit)){farm.survey10|=bit;farm.shells10++;soundCue(733,.24)}
  return say(name,['A thread of brass curls between the tentacles.','A tiny crab has made a home in the blue glass.','The current draws a line of sparks toward the skerry.'][i-7]+(farm.survey10===7?' Report to Pearl.':''))
 }
 if(i===10||i===12)return a<7?coastSay('Finn',hint):farmPanel('Finn’s cutter','The crossing takes a few seconds. Your dogs can come too.',[[i===10?'Sail to the skerry':'Return to the pier',()=>sail10(i===10),'sail10']]);
 if(i===11)return a>=8?cave10():say(name,hint);
 if(i===13)return a===9?farmPanel('Hugo · Lighthouse keeper','Set the lens in its brass cradle and align the light.',[['Focus the lens',()=>focus10(),'beacon10']]):coastSay('Hugo',a>=10?'Every sweep tells a sailor where home is.':hint);
 if(i===14)return farmPanel(name,'Wait until sunset and watch the harbour lights? Time will advance.',[['Watch the sunset',sunset10,'sunset10']]);
 say(name,i===15?'Pearl sketched three pools beside Fishing Bay. A bright spiral marks her favourite shell.':'“A light on shore is a promise to the crew.” A chart shows the hidden skerry beyond the pier.')
}
function height10(x,z){
 return Math.max(0,Math.min(3.2,(-x-40)*.19,(x+96)*.21,(z-113)*.22))
}
function room10(x,z){return rooms10.findIndex(([a,b])=>Math.abs(x-a)<3.5&&Math.abs(z-b)<3.7)}
function free10(x,z){
 const island=Math.abs(x)<=14&&z>=180&&z<=200;
 if(!island&&(z<87||Math.abs(x)>102||z>130&&(z>143||Math.abs(x)>1.46)&&!(x>51&&x<81&&z<145)))return false;
 if(island&&z>192&&(Math.abs(x)>2.1||z>198))return false;
 if(z<88&&Math.abs(Math.abs(x)-1.72)<.47)return false;
 if([0,1,5,6,13].some(i=>Math.hypot(x-sites10[i][1],z-sites10[i][2])<.65))return false;
 if(Math.abs(x-11)<1.7&&Math.abs(z-126)<.79)return false;
 if(Math.abs(x+70)<1.23&&z>128.55&&z<129.55)return false;
 for(const [a,b] of rooms10){
  const dx=Math.abs(x-a),dz=z-b;
  if(dx<3.56&&Math.abs(dz)<3.66&&(dx>2.52||dz>1.69||dz< -2.65&&dx>1.02))return false
 }
 return true
}
function coastLayer(w,name,x=0,y=0,z=0){return layer9(w,name,x,y,z)}
function cottage10(w,x,z,label,c,i){
 const h=workshop(),tower=i===4;
 // Hand-laid tile borders and inlaid compass roses.
 for(let j=-5;j<=5;j++)for(const s of [-1,1]){
  w.box(x+j*.49,.07,z+s*2.69,.46,.018,.26,j%2?c:'fff3cb');
  w.box(x+s*2.69,.07,z+j*.49,.26,.018,.46,j%2?c:'fff3cb')
 }
 for(let j=0;j<24;j++){
  const t=j*Math.PI/12;
  w.disc(x+1.38*Math.cos(t),.067,z+1.38*Math.sin(t),j%3?.075:.17,.032,j%3?.075:.17,j%3?c:'ffb832')
 }
 w.box(x,0,z,6.4,.059,6.42,'ecd7ab');
 for(let j=0;j<13;j++)w.box(x-3+j*.5,.058,z,.025,.009,6.3,'c7ab7f');
 const walls=[],front=workshop(),back=workshop();coast10.walls.push(walls);
 back.box(x,0,z+3.15,6.5,3.54,.27,'fff8dd');
 for(const s of [-1,1]){
  const side=workshop();side.box(x+s*3.1,0,z,.24,3.54,6.48,'fff9ea');
  for(let j=-3;j<=3;j++){
   side.box(x+s*2.96,.08,z+j*.84,.055,.92,.82,j%2?c:'277e81');
   side.box(x+s*2.93,1,z+j*.84,.09,.085,.86,w.oak)
  }
  for(let j=-5;j<=5;j++)side.box(x+s*3.24,.32,z+j*.53,.09,.37,.51,j%2?c:'45b8b7');
  for(const j of [-1,1]){
   side.box(x+s*3.24,1.14,z+j*1.42,.1,1.48,1.35,c);
   side.box(x+s*3.31,1.26,z+j*1.42,.08,1.23,1.1,'75cee1');
   side.box(x+s*3.36,1.82,z+j*1.42,.08,.1,1.13,w.cream);
   side.box(x+s*3.36,1.26,z+j*1.42,.08,1.22,.1,w.cream)
  }
  walls.push(coastLayer(side,label+' side'));
  for(let j=0;j<7;j++)front.ball(x+s*(1.18+j*.31),2.68,z-4.22,.34,.29,.14,j%2?c:'fff2c0');
  front.box(x+s*2.26,0,z-3.14,1.99,3.54,.26,'fffaec');
  for(const a of [-1,1]){
   front.box(x+s*3.22,0,z+a*3.15,.25,3.72,.32,c);
   front.box(x+s*2.21+a*.53,1.18,z-3.316,.15,1.14,.11,c)
  }
  front.box(x+s*2.21,1.2,z-3.29,.99,1.12,.11,'58a8cb');
  front.box(x+s*2.21,1.73,z-3.36,.94,.066,.06,front.cream);
  front.box(x+s*2.21,1.2,z-3.36,.07,1.1,.06,front.cream);
  front.box(x+s*2.21,.92,z-3.39,1.36,.22,.35,c);front.flowers(x+s*2.21,1.13,z-3.42);
  front.box(x+s*2.21,2.324,z-3.39,1.37,.087,.314,c);
  for(const t of [-1,1]){
   const u=x+s*2.21+t*.708;
   front.box(u,1.179,z-3.335,.205,1.155,.101,c);
   for(let k=0;k<6;k++)front.box(u,1.213+.178*k,z-3.408,.192,.065,.051,'f6e7bf')
  }
  front.beam(x+s*1.198,2.28,z-3.391,x+s*1.201,2.76,z-4.14,.055,'986334');
  front.box(x+s*1.2,0,z-3.16,.13,2.81,.36,c);
  front.ball(x+s*1.22,2.18,z-3.5,.22,.38,.21,'ffda70');
  w.box(x+s*2.24,.05,z+.04,.79,.51,1.2,c);
  w.box(x+s*2.24,.56,z+.04,.83,.13,1.21,w.edge)
 }
 front.box(x,2.7,z-3.14,2.8,.86,.26,c);
 w.box(x,0,z+2.14,5.4,.95,.89,c);w.box(x,.94,z+2.14,5.54,.13,1,w.edge);
 for(let j=-2;j<=2;j++){
  back.box(x+j,1.83,z+2.97,.91,1.27,.09,j%2?c:'216d78');
  back.box(x+j,1.91,z+2.91,.77,1.11,.08,'71c9db');
  back.box(x+j,2.4,z+2.85,.76,.065,.058,'fff3db');
  back.box(x+j,1.91,z+2.85,.064,1.11,.06,w.cream);
  w.disc(x+j,1.08,z+2.1,.52,.09,.51,w.cream);
  w.ball(x+j,1.17,z+2.1,.38,.21,.24,[i===0?'59adc3':'ed7641','efb042','47ab83'][Math.abs(j)%3])
 }
 for(let j=0;j<13;j++)front.box(x-3+j*.5,2.74,z-3.7,.496,.14,1.16,j%2?c:'fff6db');
 if(i===0||i===1){
  for(const s of [-1,1]){
   w.box(x+s*2.84,1.35,z,.27,.085,3.1,w.oak);
   for(let j=0;j<5;j++){
    w.disc(x+s*2.84,1.43,z-1.08+j*.5,.23,.32,.23,j%2?'137989':'dc7338');
    w.disc(x+s*2.84,1.74,z-1.08+j*.5,.16,.12,.16,'e8d199')
   }
  }
 }else if(!tower){
  w.box(x,1.32,z+2.97,2.4,1.56,.08,w.timber);
  w.box(x,1.4,z+2.89,2.26,1.4,.08,'337fa2');w.ball(x+.6,2.26,z+2.79,.47,.47,.075,w.gold);
  for(let j=0;j<5;j++)w.box(x-.32,1.69+j*.18,z+2.79,1.03-j*.21,.18,.07,w.cream)
 }
 if(tower){
  for(let j=0;j<6;j++)h.disc(0,3.5+j*1.66,0,6.5-j*.53,1.67,6.5-j*.53,j%2?'fff4db':c);
  h.disc(0,13.42,0,5,.44,5,w.timber);h.disc(0,13.86,0,3.37,2.21,3.37,'758e9b');
  for(let j=0;j<4;j++)h.disc(0,16+j*.29,0,5-j*1.18,.32,5-j*1.18,c);
  for(let j=0;j<10;j++)h.disc(1.72*Math.sin(j*.628),13.88,1.72*Math.cos(j*.628),.12,2.24,.12,w.timber);
  w.disc(x,.06,z+1.53,.63,1,.63,w.timber);w.ball(x,1.12,z+1.53,.58,.56,.58,'ffcf59')
 }else{
  for(let j=0;j<9;j++)h.box(0,3.5+j*.18,0,7.4-.77*j,.23,7.35,j%2?c:'216997');
  h.box(1.96,3.64,1,.75,1.62,.69,'fff8de');h.box(1.96,5.2,1,.85,.23,.77,c)
 }
 for(let j=-2;j<=2;j++){
  back.box(x+j,1.23,z+3.32,.82,1.22,.1,c);
  back.box(x+j,1.34,z+3.4,.66,1,.1,'7acdde');
  back.box(x+j,1.83,z+3.49,.68,.08,.07,w.cream)
 }
 walls.unshift(coastLayer(back,label+' back'));walls.push(coastLayer(front,label+' entrance'));
 coast10.roofs.push(coastLayer(h,label,x,0,z));
 sign8(label,x,3.29,z-3.79,3.13,'124865',portMask)
}
function cutter10(){
 const w=workshop();
 w.solid(0,-.28,0,2.7,.81,5.29,'99482a',[[0,.48],[1,1]],true);
 w.disc(0,.51,0,2.71,.13,5.3,'ffe5b6');w.disc(0,.62,.86,.14,4.69,.14,w.timber);
 for(let i=0;i<30;i++){
  const a=i*Math.PI/15,x=1.29*Math.sin(a),z=2.51*Math.cos(a);
  w.ball(x,.47,z,.31,.34,.57,'613622');
  if(i%3===0)w.disc(x,.55,z,.099,.41,.099,w.edge)
 }
 for(let j=0;j<11;j++)w.box(0,.645,-1.85+.34*j,1.65,.022,.31,j%2?'bd8446':'d59d62');
 w.box(-.36,4.85,.86,.72,.39,.052,'de4229');
 for(let j=0;j<15;j++)w.box(.85-.05*j,1.37+j*.235,.86,1.61-.1*j,.245,.074,j%5===0?'db5a3a':'fffae7');
 return coastLayer(w,'Cutter')
}
function buildCoast10(){
 const w=workshop(),sea=workshop(),g=coast10={walls:[],roofs:[],shells:[],actors:[],boats:[],gulls:[]};
 sea.box(0,-.48,175,520,.41,325,'268fb5');coastLayer(sea,'Open sea').material=mats[9];
 w.box(0,-1,107,213,1,46,'f4d5a0');w.box(0,-1,190,29,1,21,'edce99');
 const bay=workshop();bay.box(66,-.6,137,30,.55,15,'37baca');coastLayer(bay,'Swim cove').material=mats[9];
 for(let j=0;j<=15;j++)w.ball(51+j*2,0,144.84,.37,.41,.37,j%2?'db5136':'fff2cc');
 for(let j=0;j<310;j++){
  const x=Math.sin(j*2.61)*101,z=122+j*3.73%7.77;
  w.ball(x,0,z,.11+.08*Math.sin(j),.062,.14,j%3?'e8bc8a':'fff6dc')
 }
 for(let j=0;j<6;j++){
  const x=53+5*j,z=119+2*Math.sin(j);
  w.disc(x,0,z,.08,2.48,.08,w.timber);
  for(let n=0;n<5;n++)w.disc(x,2.2+n*.13,z,3.1-n*.58,.16,3.1-n*.58,n%2?w.cream:j%2?'e85839':'007c9c');
  for(let n=0;n<9;n++)w.box(x+.62,.028,z+.23*n,.95,.037,.24,n%2?'dc6641':'ffedd2')
 }
 for(let i=0;i<120;i++){
  const x=i*1.78-106;
  w.ball(x,-.6,83,6,5+3*Math.sin(i)**2,6,'739658');
  if(i%3===0)w.ball(x,1.82,83,4,4.6,4,'447658');
  for(const s of [-1,1])if(i<25)w.ball(s*105,-.37,85+2*i,6,5,5,'847664');
  if(i%2===0)w.disc(x,.001,119,.9,.018,1.36,'e3bc82')
 }
 for(let j=0;j<47;j++){
  w.box(0,.001,88+j*.87,3.59,.024,.84,j%2?'e6c291':'ebcda1');
  if(j<17)w.box(0,.021,129.8+j*.79,3.35,.097,.76,j%2?w.edge:w.oak);
  if(j%3===0&&j<18)for(const s of [-1,1])w.disc(s*1.71,0,129.8+j*.79,.23,.87,.23,w.timber)
 }
 for(const s of [-1,1]){
  w.box(s*1.72,0,87.4,.21,3.5,.23,'125d79');
  w.ball(s*1.72,3.44,87.4,.42,.54,.42,w.gold);
  for(let j=0;j<19;j++){
   const x=s*(3.5+j*2.6),z=93+Math.sin(j)*2;
   w.ball(x,-.16,z,3.48,.73+.22*Math.cos(j),3.48,'91a964');w.flowers(x,.34,z-.45)
  }
 }
 sign8('Valley road',0,3,87.38,3.25,'175986',portMask);
 // Sea grapes, dune flowers, swim flags and a shell mosaic along the promenade.
 for(let j=0;j<23;j++){
  const x=3+j*2.74,z=116+Math.min(8,j*.54);
  for(let k=-2;k<=2;k++)w.ball(x-.26*Math.abs(k),.028,z+k*.22,.28,.044,.24,'149f9b');
  if(j%5===0){
   w.disc(x,0,z-1.25,.1,3.1,.1,w.timber);
   for(let k=0;k<6;k++)w.box(x+.1+k*.18,2.18+k*.065,z-1.25,.19,.89-k*.12,.06,k%2?'fff6d4':'f25142');
   sign8('Swim beach',x,1.95,z-1.27,3.1,'087971',portMask)
  }
  if(j>9&&j%3===0){
   for(let k=0;k<7;k++){
    const a=k*.898;
    w.ball(x+Math.cos(a),.52,110+Math.sin(a),2.25,1.46,2.27,k%2?'308c70':'61ad55');
    w.flowers(x+1.6*Math.cos(a),0,110+1.6*Math.sin(a))
   }
  }
 }
 for(const x of [59,72]){
  w.disc(x,0,129,.14,4.3,.14,w.timber);
  for(let i=0;i<5;i++)w.box(x+.77,2.85+.28*i,129,1.56,.29,.08,i%2?'fffad8':'e33832');
  for(let j=0;j<24;j++)w.ball(x+.58*Math.sin(j*.262),1.45+.58*Math.cos(j*.262),128.89,.23,.23,.18,j%6<3?'ff6134':'fff6cf')
 }
 rooms10.forEach((a,i)=>cottage10(w,...a,i));
 for(const [id,v,c] of [[0,5,'3868a5'],[1,8,'008889'],[5,9,'de6044'],[6,4,'3868a5'],[13,7,'27425a']]){
  const [name,x,z]=sites10[id],m=resident8(name,v,c,portMask);
  m.position.set(x,0,z);m.rotation.y=Math.PI;layers8.push(m);g.actors.push(m);
  sign8(name,x,2.39,z,1.86,'145366',portMask)
 }
 for(const [label,x,z] of [['Fishing Bay',3.55,125.3],['Fresh fish',11,126],['Finn’s pier',0,141],['Tide pools',36,128],['Swim beach',65,128],['Sunset Point',-70,128],['Seaside cave',0,192],['Homeward',0,181]]){
  w.disc(x+.99,height10(x,z),z,.121,2.1,.121,w.timber);sign8(label,x+.99,height10(x,z)+2.14,z,2.26,'116481',portMask)
 }
 for(const s of [-1,1])w.disc(11+1.45*s,0,126,.14,2.7,.14,w.timber);
 w.box(11,0,126,3,.92,1.25,'208195');
 for(let j=0;j<12;j++){
  const x=9.59+j*.26;
  w.box(x,2.66,126,.26,.15,1.88,j%2?'faf2da':'f56045');
  w.ball(x,.93,126,.22,.15,.72,j%2?'5099ae':'b8e0de')
 }
 for(let i=7;i<=9;i++){
  const [,x,z]=sites10[i];w.disc(x,.015,z,3.56,.035,2.55,'32adba');
  for(let j=0;j<13;j++){
   const a=j*.483;w.ball(x+1.65*Math.sin(a),0,z+1.21*Math.cos(a),.53,.34,.46,'9d8873');
   w.ball(x+.49*Math.sin(a),.03,z+.38*Math.cos(a),.23,.32+.23*Math.sin(j),.24,['cc67ad','ee5b35','f39036'][i-7])
  }
 }
 for(let j=0;j<110;j++){
  const x=Math.sin(j*3.81)*99,z=96+j*6.733%25;
  if(Math.abs(x)<4||room10(x,z)>=0||height10(x,z)>0)continue;
  w.flowers(x,0,z);
  if(Math.abs(x)>34&&z<115){
   w.ball(x,0,z,1.68,1.44,1.7,'81a553');
   if(j%2){w.disc(x,0,z,.32,3.96,.32,'a36e3b');for(let a=0;a<6;a++)w.ball(x+Math.sin(a*1.05),3.42,z+Math.cos(a*1.05),2.46,.87,2.21,a%2?'3c9261':'72ad51')}
  }
 }
 for(let j=0;j<56;j++)for(let k=0;k<17;k++){
  const x=-40.5-j,z=113.5+k,h=height10(x,z);
  if(h>.01)w.box(x,-.07,z,1.01,h+.07,1.01,k===16?'957159':k>=12?'dbb578':'93b765')
 }
 for(let j=0;j<45;j++){
  const x=-33-j*1.18;
  w.ball(x,-.74,129.75,2.67,height10(x,129.75)+.83,2.31,'967b68');
  w.disc(x,height10(x,127)+.12,127,.98,.028,1.71,'bd9575');
  if(j%3===0)w.disc(x,height10(x,130),130,.16,1,.16,w.timber)
 }
 w.box(-70,3.67,129,2.26,.15,.78,w.oak);
 for(const s of [-1,1])w.box(-70+s*.83,3.21,129,.12,.52,.67,w.timber);
 for(let j=0;j<16;j++){
  for(const s of [-1,1]){
   w.ball(s*(4+j*.69),-1,194+j*.21,3.7,6+Math.cos(j),6,'566979');
   w.ball(s*3.97,-1,192+j*.46,3.4,6.1,3.14,'4e5769');
   w.disc(s*(.37+j*.115),0,198,.26,.54+.95*Math.sin(j)**2,.26,j%2?'75e6df':'9a91ef')
  }
 }
 w.box(0,0,200,8,6,2.4,'32445e');w.box(0,3.82,196,8,2.5,9,'526474');
 w.ball(0,.53,197.8,.87,.89,.78,'ffda62');
 for(const [i,[,x,z]] of sites10.slice(18).entries()){
  const q=workshop();
  for(let j=-3;j<=3;j++)q.ball(j*.052,.06,Math.abs(j)*.037,.109,.15,.46-.046*Math.abs(j),j%2?'ffb09a':'fff9dc');
  g.shells.push(coastLayer(q,'Sun shell',x,0,z))
 }
 for(let i=0;i<11;i++){
  const b=cutter10();b.position.set([3,4,-14,21,-34,43,-62,88,-76,-5,13][i],0,i===1?177:137+i%4*5);g.boats.push(b)
 }
 for(let i=0;i<8;i++){
  const f=workshop();tern455(f);
  const tern=coastLayer(f,'Tern');refine455(tern,1992/(tern.getTotalIndices()/3));g.gulls.push(tern)
 }
 const b=workshop();
 b.disc(0,-.86,0,3.49,1.81,3.49,'ffec91');
 g.beam=coastLayer(b,'Beacon',-30,14.91,123);
 // A translucent cone turns with the lantern and fades toward open water.
 const cone=B.MeshBuilder.CreateCylinder('Lantern rays',{height:25,diameterTop:4.4,diameterBottom:.34,tessellation:24},scene);
 const mat=new B.StandardMaterial('Lantern haze',scene);
 mat.disableLighting=true;mat.emissiveColor=new B.Color3(1,.84,.41);mat.alpha=.21;
 cone.material=mat;cone.layerMask=portMask;cone.position.set(0,-.85,13.86);cone.rotation.x=Math.PI/2+.069;
 cone.parent=g.beam;cone.onDisposeObservable.add(()=>mat.dispose());
 const sun=workshop();sun.ball(0,0,0,3.22,3.22,3.22,'ffdb74');
 g.sun=coastLayer(sun,'Sundown',-69,5.38,156);g.sun.setEnabled(false);
 const light=workshop();light.ball(0,0,0,.34,.39,.34,'ffd045');light.disc(0,-.42,0,.059,.51,.059,'fffbaf');
 g.guide=coastLayer(light,'Harbour trail');
 g.signs=layers8.filter(m=>m.material?.emissiveTexture);portMesh=w.finish('Azure Coast');portMesh.layerMask=portMask;
 const glint=workshop();glint.ball(0,0,0,.28,.34,.28,w.gold);token7=glint.finish('Glimmer');token7.layerMask=portMask
}
// Keep the orbit heading. Only the skerry's narrow arch needs a shorter boom.
function coastCamera10(x,y,z,dx,dz,r,pitch){
 let k=1;
 if(z>189&&Math.abs(x)<2.4){
  const enter=smoothWeight(clamp((z-189)/3,0,1));
  const room=Math.min(1,(2.08-Math.sign(dx)*x)/Math.max(.001,Math.abs(dx)),dz>0?(198.3-z)/dz:1);
  k=1-enter*(1-clamp(room,.13,1))
 }
 camera.position.set(x+dx*k,y+Math.min(z>190?2.2:20,r*Math.sin(pitch)*k+.6*(1-k)),z+dz*k);
 camera.setTarget(new V(x,y,z));return true
}
function cutaway12(g,p,room){
 const eye=camera.position;
 g.walls.forEach((walls,i)=>{
  const [x,z]=rooms10[i],open=!trip7;
  const dx=eye.x-p.x,dz=eye.z-p.z;
  const cut=(axis,at,center)=>{
   const delta=axis?dz:dx;
   if(!open||Math.abs(delta)<.001)return false;
   const t=(at-(axis?p.z:p.x))/delta;
   return t>=0&&t<=1.08&&Math.abs((axis?p.x:p.z)+t*(axis?dx:dz)-center)<3.65
  };
  const hide=[cut(1,z+3.15,x),cut(0,x-3.1,z),cut(0,x+3.1,z),cut(1,z-3.16,x)];
  walls.forEach((m,j)=>m.setEnabled(!hide[j]));
  g.roofs[i].setEnabled(!open||room!==i&&!hide.some(Boolean))
 })
}
let beachRoute12=false;
function coastList12(){
 panel('AZURE COAST   /   FIELD GUIDE','A day by the sea',quest10[farm.azure][1]+
 '\n\n• Meet Finn at the arch and fish at the pier.\n• Sell shells at the market. Cook at Salt & Citrus.\n• Survey three pools with Pearl.\n• Follow coral flags past the pools to swim with your dogs.\n• Sail to the cave for a daily find.\n• Light Hugo’s beacon and watch the sunset.',[
 [farm.region===3?'Guide me to the swimming beach':'Travel to Azure Coast first',farm.region!==3?null:()=>{beachRoute12=true;hintLife('Follow the turquoise trail to the striped flags.')},'beach12'],
 ['Follow the lighthouse story',()=>{beachRoute12=false},'main12'],
 ['Open coastal notes',coastBook10,'notes12']])
}
function coastTick10(dt){
 const g=coast10;if(!playing||farm.region!==3||!g)return;
 if(!suspended)g.time=(g.time||0)+dt;
 const t=g.time||0,p=player.position,room=room10(p.x,p.z);
 for(const m of g.signs){
  const v=m.position.subtract(camera.position),along=V.Dot(v,camera.getForwardRay().direction);
  m.setEnabled(!trip7&&screen!=='working'&&along>3.7&&along<32)
 }
 cutaway12(g,p,room);
 g.shells.forEach((m,i)=>{m.setEnabled(farm.beachDay10!==day69()||!(farm.beach10&1<<i));m.position.y=height10(m.position.x,m.position.z)+.09+.046*Math.cos(i+t*3)});
 for(const m of g.actors){
  const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz);
  if(d<4)m.rotation.y+=shortArc(Math.atan2(dx,dz)-m.rotation.y)*Math.min(1,dt*6);
  talkPose8(m,d<2.55&&(!by('bubble').hidden||screen==='counter'),false)
 }
 g.boats.forEach((b,i)=>{b.position.y=.066*Math.sin(t*1.86+i);b.rotation.z=.046*Math.cos(t*1.52+i)});
 g.gulls.forEach((m,i)=>{
  const q=i*.83+t*.35;
  m.position.set((trip7?.first?0:p.x)+12*Math.sin(q),5+i*.27+Math.sin(t*1.3+i),trip7?.first?132+8*Math.cos(q):p.z+8+9*Math.cos(q));
  m.rotation.y=q+Math.PI/2;m.rotation.z=.29*Math.sin(q*2)
 });
 g.beam.setEnabled(farm.azure>=10&&room!==4);g.beam.rotation.y=trip7?.mode==='sunset'?-2.18-trip7.time*.26:t*.83;g.sun.setEnabled(trip7?.mode==='sunset');
 if(beachRoute12&&p.x>55&&p.x<78&&p.z>127&&p.z<145){beachRoute12=false;hintLife('Swimming beach · Walk to the water and press '+binding85('KeyE'))}
 const [label,x,z]=beachRoute12?(p.z>170?sites10[12]:room>=0?['Step outside',rooms10[room][0],rooms10[room][1]-4.5]:p.z<118&&p.x<25?['Beach path',1,120]:['Swim beach',65,130]):target10(),d=Math.hypot(p.x-x,p.z-z);
 g.guide.setEnabled(false);
 if(d>2.3)g.guide.position.set(p.x+2*(x-p.x)/d,height10(p.x,p.z)+.87+.15*Math.sin(t*3),p.z+2*(z-p.z)/d);
 const el=by('coastGuide');
 el.hidden=!beachRoute12&&(!!(row11()&&(row11()[1]!==3||ready11()))||farm.azure===11)||screen!=='play'||!by('bubble').hidden||!by('lens').hidden||!by('prompt').hidden;
 const line=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(shortArc(Math.atan2(x-p.x,z-p.z)-goal[3]-Math.PI)*4/Math.PI)+8)%8]+' '+label+' · '+Math.round(d)+' m';
 if(el.textContent!==line)el.textContent=line;
 if(screen==='play'&&p.x>51&&p.x<81&&p.z>128){
  companions.forEach((dog,i)=>{
   if(resting(i)||!dog.root.isEnabled())return;
   if(inWater(dog.root.position))dog.tail.rotation.y=.78*Math.sin(t*12+i);
   if(t>(dog.splash10||0)&&inWater(dog.root.position)&&dog.speed>.08){splash(dog.root.position,'b3eef7');dog.splash10=t+.55}
  })
 }
}
function coastTrip10(mode,seconds,title){
 if(trip7||screen!=='play')return;
 stopGame();walk(0);ride='';jumping=0;
 trip7={time:0,duration:seconds,first:true,mode};
 openMenu('travel');by('hud').hidden=true;by('roadScene').hidden=false;
 by('roadTitle').textContent=title;by('skip7').hidden=false
}
function sail10(out){coastTrip10(out?'out':'back',9,out?'The glass skerry':'Home on the tide')}
function sunset10(){
 const now=clock.read().minute;
 clock.advance(((1125-now+1440)%1440)*GAME_MINUTE);refreshDay();save();
 coastTrip10('sunset',14,'The last light')
}
function arrive10(){
 const m=trip7.mode;
 if(m==='out'||m==='back'){
  if(m==='out'&&farm.azure===7)farm.azure=8;
  const b=coast10.boats[0];b.position.set(3,0,137);b.rotation.y=0;
  coast10.boats[1].setEnabled(true);
  settle(0,m==='out'?182:140,0);goal[3]=m==='out'?Math.PI:0;look=goal.slice()
 }else if(!m&&trip7.first){settle(0,92,0);goal[3]=Math.PI;look=goal.slice()}
 else if(m==='sunset'){
  markLife(8);
  if(farm.azure===10){farm.azure=11;farm.relic9+=3;hintLife('The First Horizon complete · +3 relics');soundCue(988,.42)}
 }
 lastPaw=null;walk(0)
}
function film10(t,k){
 const m=trip7.mode,p=player.position;
 const view=(x,y,z,a,b,c,label)=>{
  camera.position.set(x,y,z);camera.setTarget(new V(a,b,c));by('roadSub').textContent=label
 };
 if(m==='sunset'){
  if(k<.44&&farm.azure>=10){
   by('shade7').style.opacity=Math.max(0,1-t/.7,1-(.44-k)*16);
   view(-45+11*k,11+k*6,109,-30,13.8,123,'A light for the fleet');return
  }
  if(farm.azure>=10)by('shade7').style.opacity=Math.max(0,1-(k-.44)*16);
  view(-74+5*k,5.4,123,-70,4.3,136,farm.azure>=10?'Hugo’s light sweeps the bay. The fleet has a way home.':'The tide is turning.');
  return
 }
 if(m==='out'||m==='back'){
  const out=m==='out',b=coast10.boats[0],u=smoothWeight(k),z=out?140+37*u:177-37*u;
  b.position.set(3+.69*Math.sin(k*Math.PI),0,z);b.rotation.y=out?0:Math.PI;
  coast10.boats[1].setEnabled(false);
  p.set(b.position.x,.67,z-.64);player.rotation.y=b.rotation.y;
  companions.forEach((d,i)=>{if(!resting(i)){d.root.position.set(p.x+(i?.58:-.58),.67,z+.18);d.root.rotation.y=b.rotation.y}});
  view(p.x+6,3.5,z+(out?-5:5),p.x,1.2,z,out?'Following the drift line':'The lighthouse lies beyond the harbour');
  return
 }
 if(t<7){
  const f=t/7;p.set(0,0,88+4*f);player.rotation.y=0;walk(1);
  companions.forEach((d,i)=>{
   if(resting(i))return;
   d.root.position.set((i?-1:1)*(.85+.23*Math.sin(t)),.04*Math.abs(Math.sin(9*t)),87+7*f+i*.6);
   d.root.rotation.y=0;for(const [leg,s] of d.legs)leg.rotation.x=.56*s*Math.sin(t*17)
  });
  view(.19,1.21+1.5*f*f,84+4*f,0,1.1,89.3+5*f,'The First Horizon');return
 }
 walk(0);p.set(0,0,92);
 const shots=[
  [0,4,97,0,1,130,'Beyond the dunes'],[2,7,117,0,1,141,'Fishing Bay'],
  [10,3,136,3,1,137,'Finn’s cutter'],[16,3,101,24,2,105,'Blue shutters and salt air'],
  [-2,3,104,-9,2,113,'The fish market'],[-19,14,111,-30,13,123,'The silent beacon'],
  [-65,4,121,-70,1,131,'Sunset Point'],[0,2.28,86.81,0,1.04,92,'Azure Coast']
 ];
 const v=(t-7)/6,i=Math.min(7,Math.floor(v)),f=v-i,[x,y,z,a,b,c,label]=shots[i];
 by('shade7').style.opacity=clamp(1-Math.min(f,1-f)*10,0,1);
 view(x+(i===7?0:3*(f-.5)),y+(i===6?3.2:0),z+(i===7?0:2*f),a,b+(i===6?3.2:0),c,label);
 if(!trip7.notes)trip7.notes={};
 if(!trip7.notes[i]){trip7.notes[i]=true;soundCue([392,494,587,659,587,494,392,784][i],.6,.042)}
}

// Let each dog run a short arc in the wash while the player watches.
function chase10(d,i,p,dt){
 if(farm.region!==3||outing||resting(i)||pace>.05||screen!=='play'||!by('bubble').hidden||p.x<54||p.x>78||p.z<128||p.z>137)return;
 const q=d.root.position,t=gameTime*1.68+i*2.4;
 const a=p.x+(i?-1:1)*(1.38+.66*Math.cos(t)),b=p.z<131?130.57+1.14*Math.sin(t):p.z+1.22*Math.sin(t);
 const f=Math.min(1,dt*3.7);
 q.x+=(a-q.x)*f;q.z+=(b-q.z)*f;d.path.length=0
}

function focus10(){
 begin86('photo',0,0,()=>{farm.coins+=90;coastSay('Hugo','Look at that beam! The fleet can come home. +90 coins. Follow the cliff trail to Sunset Point.',10)});
 const a=activityNow83;
 if(a?.kind==='photo'){
  by('jobLabel83').textContent='Align the lighthouse lens';
  a.hint='Align the lens when the light reaches the centre';a.buttons=['Light the beacon'];render86(a)
 }
}
