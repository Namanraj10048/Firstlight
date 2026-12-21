// Persistent farm training and expedition log.
function defaults9(){return {xp9:0,assist9:false,press9:false,stall9:false,cheese9:0,cake9:0,pickle9:0,batch9:0,due9:0,
 lesson9:false,photos9:0,clues9:0,ruin9:false,relic9:0,cache9:0,hollow9:0,falls9:0,axe9:0,shovel9:0,pickaxe9:0,fortune9:0,stag9:false,herb9:0,mint9:0,exotic9:0,steps9:false}}
function valid9(f,t){
 return f&&f.photos9<16&&f.clues9<8&&f.batch9<4&&!!f.batch9===!!f.due9&&f.due9<=t+60*GAME_MINUTE+1&&f.fortune9<=3&&['axe','shovel','pickaxe'].every(k=>f[k+'9']<=5)
}
function level9(){return Math.min(25,1+Math.floor(farm.xp9/12))}
function train9(a){
 if(!['pickaxe','shovel','water','sow','reap','harvest','eggs','milk','feed','brush','shear','apple'].includes(a.kind))return;
 const l=level9();farm.xp9+=4+(a.perfect9?2:0);
 if(level9()>l){hintLife('Farm mastery '+level9()+' · See Farm almanac');soundCue(990,.25)}
 if(a.kind==='pickaxe'&&farm.fortune9){
  const n=1+Math.floor(Math.random()*(1+farm.fortune9));farm.seedMagic+=n;hintLife('Fortune · Found '+n+' wild seeds in the rocks')
 }
}
const recipes9=[['Cheese','cheese9',32,{milk:2}],['Tea cake','cake9',42,{eggs:2,wheat:3}],['Pickles','pickle9',36,{turnips:5}]];
function mastery9(note=''){
 const l=level9(),left=Math.ceil((farm.due9-clock.elapsed)/GAME_MINUTE),r=recipes9[farm.batch9-1];
 function done(s){save();soundCue(660,.16);mastery9(s)}
 const buttons=[];
 if(l>=20)buttons.push(['Automatic digging · '+(farm.assist9?'On':'Off'),()=>{farm.assist9=!farm.assist9;done('Applies to shovels and pickaxes.')},'auto9']);
 if(!farm.press9)buttons.push(['Build farm kitchen · 6 wood + 45 coins',farm.gift&&farm.wood>=6&&farm.coins>=45?()=>{farm.wood-=6;farm.coins-=45;farm.press9=true;done('Your first batch takes one game hour.')}:null,'press9']);
 else if(r)buttons.push([left>0?r[0]+' · '+left+' min left':'Collect '+r[0],left>0?null:()=>{farm[r[1]]++;farm.batch9=farm.due9=0;done(r[0]+' packed for sale.')},'collect9']);
 else recipes9.forEach(([name,k,v,c],i)=>{
  const entries=Object.entries(c);
  buttons.push([name+' · '+entries.map(([a,b])=>b+' '+a).join(' + '),entries.every(([a,b])=>farm[a]>=b)?()=>{for(const [a,b] of entries)farm[a]-=b;farm.batch9=i+1;farm.due9=dueAfter(60);done('Ready in one game hour.')}:null,'make9'+i])
 });
 if(!farm.stall9&&farm.press9)buttons.push(['Build roadside stall · 4 wood + 30 coins',farm.wood>=4&&farm.coins>=30?()=>{farm.wood-=4;farm.coins-=30;farm.stall9=true;done('Earn 25% more on every batch.')} :null,'stall9']);
 for(const [name,k,v] of recipes9)if(farm[k]){
  const price=v*(farm.stall9?1.25:1)|0;
  buttons.push(['Sell '+name+' × '+farm[k]+' · '+price*farm[k]+' coins',()=>{farm.coins+=price*farm[k];farm[k]=0;done('Sold through '+(farm.stall9?'your own stall.':'Martha.'))},'sell'+k])
 }
 farmPanel('Farm mastery · '+l+' / 25',(note||(!farm.gift?'Help Elias with soup to build the kitchen.':'Complete chores for 4 XP. A perfect strike adds 2 per job.'))+'\n'+(l===25?'Master farmer':farm.xp9%12+' / 12 XP')+'   ·   '+farm.wood+' wood\n5 · wider perfect strikes   10 · faster digging\n15 · extra harvest sales   20 · optional auto dig\n25 · double chance of rare premium crops',buttons,farmBook)
}
const sites9=[
 ['Oliver',-2.35,94,2.15,'Talk to Oliver'],
 ['Hollow oak',-3,103,2.55,'Search the hollow oak'],
 ['Veil Falls',-18,117,3.65,'Search beneath the falls'],
 ['Echo cave',18,119,2.6,'Search the crystal vein'],
 ['Ancient ruins',0,116,2.42,'Read the sun dial'],
 ['Fern',2.4,110,2,'Talk to Fern'],
 ['Hazel',1.85,154.52,2.46,'Talk to Hazel'],['Seed press',0,160.9,2.36,'Inspect seed press'],['Moonmint',-28,173,3,'Pick moonmint']
];
let start9,actors9=[],stagMesh9,foam9,glow9,guide9;
const animals9=[[1.45,96,.32],[-1.58,105,.32],[1.63,111,.32],[10,120,1.1]];
const shots9=()=>[1,2,4,8].filter(b=>farm.photos9&b).length;
function near9(){
 const i=sites9.findIndex(([,x,z,r])=>Math.hypot(player.position.x-x,player.position.z-z)<r);
 return i<0?-1:start9+i
}
function notes9(){
 const list=['Oak · Moon','Falls · Rain','Cave · Sun'];
 farmPanel('Whispering Woods',(farm.travel&16?'Follow the main trail from the lanterns. Cross the rope bridge beyond the ruins to reach Hazel.':'Cross Rowan’s bridge at Willow Bend. Entry costs 150 coins.')+
 '\n'+(farm.lesson9?'Wildlife portraits '+shots9()+'/4 · Each new angle extends the trail guide.':'Meet Oliver at the entrance. Use '+binding85('KeyC')+' for photos.')+
 '\n'+list.map((s,i)=>farm.clues9&1<<i?'✓ '+s:s.split(' ·')[0]+' · ?').join('   ')+
 '\n'+(farm.ruin9?'Sun dial restored · '+farm.relic9+' relics left.':'Collect three runes and visit the ruins beyond Fern.')+
 '\nBring your dogs. Play and pet them for richer finds. Search each site once a day. Wild seeds enhance the next harvest.\nEfficiency · axe '+farm.axe9+' / shovel '+farm.shovel9+' / pickaxe '+farm.pickaxe9+'   Fortune '+farm.fortune9,[],farmBook)
}
function capture9(){
 if(!farm.lesson9)return hintLife('Meet Oliver near the entrance for photography lessons.');
 const i=animals9.findIndex(([x,z,h])=>{
  const p=new V(x,h,z),q=project88(p),d=p.subtract(camera.position);
  return d.length()<13&&V.Dot(camera.getForwardRay().direction,d.normalize())>.87&&Math.abs(q.x/innerWidth-.5)<.34&&Math.abs(q.y/innerHeight-.5)<.39
 });
 if(i<0)return hintLife('Frame a bird or the white stag near the middle of the picture.');
 const fresh=!(farm.photos9&1<<i);farm.photos9|=1<<i;
 if(fresh){farm.coins+=10;farm.relic9++;soundCue(882,.3)}
 hintLife((i===3?'White stag':'Kingfisher')+(fresh?' · +10 coins, +1 relic · Trail range increased':' · Already in field notes'))
}
function search9(i,done=false){
 const key=['','hollow9','falls9','cache9'][i],bit=1<<(i-1);
 if(farm[key]===day69())return say(sites9[i][0],'The trail is quiet. Try again tomorrow.');
 if(!done)return search91(i,()=>search9(i,true));
 const bond=[0,1].reduce((n,j)=>n+(resting(j)?0:rank(j)),0),extra=Math.random()<bond*.075+(farm.gift11===1?.15:0);
 farm[key]=day69();farm.clues9|=bit;
 const n=1+Number(extra);farm.relic9+=n;const seeds=n+Number(farm.route11===1);farm.seedMagic+=seeds;
 const bonus=Math.random()<.12+.045*bond&&['axe9','pickaxe9','shovel9'].find(k=>farm[k]<5);
 if(bonus)farm[bonus]++;
 soundCue(587,.4);soundCue(880,.6,.05,.18);save();
 say(sites9[i][0]+' · '+['','Moon','Rain','Sun'][i]+' rune',(extra?'Your dogs nose out a second cache. ':'')+'+'+n+' relics · +'+seeds+' wild seeds.'+(bonus?' Found '+bonus.slice(0,-1)+' Efficiency '+farm[bonus]+'.':'')+(farm.clues9===7?' Take the three runes to the ruins.':' Record the rune in your field notes.'))
}
function forge9(){
 const options=['axe','shovel','pickaxe','fortune'].map((n,i)=>{
  const k=n+'9',max=i===3?3:5,lv=farm[k];
  return [(i===3?'Pickaxe · Fortune':farmTools[n]+' · Efficiency')+' '+lv+'/'+max,lv<max&&farm.relic9?()=>{farm.relic9--;farm[k]++;soundCue(988,.36);save();forge9()}:null,k]
 });
 farmPanel((farm.region===3?'Seaside cave · ':'Ancient ruins · ')+farm.relic9+' relics','One relic per level. Efficiency adds 5% damage per level and speeds up each swing. Fortune uncovers extra wild seeds when breaking field rocks. Equip the tool to see its glow.',options)
}
function dial9(step=0){
 if(farm.ruin9)return forge9();
 if(farm.clues9!==7)return notes9();
 farmPanel('The sun dial · '+step+' / 3','“First the rain, then the light of day, then the keeper of the night.”\nChoose the sites in order.',[1,2,3].map(i=>[sites9[i][0],()=>{
  if(i!==[2,3,1][step])return say('The dial turns back','Listen to the order of the verse and try again.');
  soundCue(520+step*160,.28);
  if(step<2)return dial9(step+1);
  farm.ruin9=true;farm.relic9+=3;save();forge9()
 },'rune'+i]))
}
function woodsTalk9(i){
 if(i===0){
  if(!farm.lesson9){farm.lesson9=true;save();return say('Oliver · Field photographer','See that flash of blue? Frame a kingfisher with '+binding85('KeyC')+', then time the shutter. Find three along the path and a white stag beyond the arch. Each new portrait lights the trail farther ahead.')}
  if(farm.photos9===15&&!farm.stag9){farm.stag9=true;farm.coins+=75;farm.relic9+=3;save();return say('Oliver · A complete album','All four! I’ll hang these in the village. Take 75 coins and three relics.')}
  return notes9()
 }
 if(i===5)return fern9();
 if(i>5)return ranger9(i);
 if(i===4)return search91(4,()=>dial9());
 search9(i)
}
function clear9(x,z){
 if(Math.abs(x)>51||z<87||z>193||!beyond9(x,z)||Math.hypot(x-1.85,z-154.52)<.65)return false;
 if(Math.abs(x+18)<4.7&&z>120.25&&z<124)return false;
 if(Math.abs(x-18)<4.1&&z>114&&z<122.7&&(Math.abs(x-18)>2.3||z>120))return false;
 if(Math.abs(Math.abs(x)-2.5)<1.08&&Math.abs(z-114)<1.08)return false;
 return ![[-2.35,94,.65],[2.4,110,.65],[0,116,.87],[10,120,1]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r)
}
function layer9(w,name,x,y,z){
 const m=w.finish(name);m.position.set(x,y,z);m.layerMask=portMask;layers8.push(m);return m
}
function build9(w){
 actors9=[0,5].map((i,j)=>{
  const [name,x,z]=sites9[i],m=resident8(name,j?8:7,j?'b25647':'27776b',portMask);
  m.position.set(x,0,z);m.rotation.y=j?-2:2;layers8.push(m);sign8(name,x,2.32,z,1.35,'245341',portMask);return m
 });
 for(const [label,x,z,h] of [['Hollow oak',-3,101.99,2.5],['Veil Falls',-18,118,3.4],['Echo cave',18,113.9,3.7],['Ancient ruins',0,113,4.95]])sign8(label,x,h,z,2.68,'214b46',portMask);
 w.ball(-3,.53,102.15,1.2,1.59,.49,'352219');
 for(let i=0;i<3;i++)w.disc(0,.22*i,116,1.29-i*.19,.23,1.29-i*.19,i===1?'4c736f':'c5b68a');
 w.ball(0,.66,116,.52,.51,.52,'f6bb41');
 loop9(w);
 const g=workshop();
 for(let i=0;i<145;i++){
  const x=Math.sin(i*7.46)*21,z=88+(i*5.81)%36;
  if(Math.abs(x)<2)continue;
  w.flowers(x,0,z);
  if(i%3===0){w.disc(x,0,z,.105,.32,.105,'ffedd6');g.ball(x,.27,z,.46,.25,.46,'60e9d4')}
 }
 for(const s of [-1,1]){
  for(let i=0;i<22;i++){
   const x=s*(i*.81+.4),z=115.65+.085*i+Math.sin(i*.36);
   w.disc(x,.012,z,1.1,.022,1.14,'b69e6a');w.ball(x,.03,z-1,.32,.36,.31,s<0?'54caf4':'bc74f6')
  }
  for(let i=0;i<5;i++){
   w.ball(18+3.5*s,-.5,115+i*1.23,2.85,5.7+Math.sin(i),3.2,i%2?'55576a':'404655');
   w.ball(18,3.2,115+i*1.23,8.5,3.25,3.3,'575868');
   w.ball(-18+s*(2.4+i*.63),-1,121+i*.32,3.85,8-i*.64,5,'637979')
  }
  for(let i=0;i<8;i++)g.disc(18+s*(.62+i*.2),0,120,.33,.7+(i%3)*.52,.33,i%2?'a17df3':'71e0fa')
 }
 w.box(18,0,121.53,8,5,2.29,'333b55');
 w.disc(-18,0,117.84,6.5,.11,4.8,'248c9c');
 const f=workshop();
 for(let i=0;i<17;i++){
  const x=-20+i*.25;
  w.box(x,0,120+Math.sin(i)*.18,.31,6.38+Math.cos(i)*.16,.55,i%2?'7ce2eb':'4fb4ce');
  f.ball(x,.06,119+Math.cos(i)*.24,.82,.65,.79,'dcffff');
  for(let j=0;j<4;j++)f.box(x,.66+j*1.5+Math.sin(i*3)*.41,119.49,.08,.49,.14,'d6ffff')
 }
 foam9=layer9(f,'Cascade',0,0,0);
 glow9=layer9(g,'Mooncaps',0,0,0);
 const d=workshop(),fur='fff5e3';
 d.ball(0,.77,0,.65,.69,1.43,fur);d.ball(0,1,.53,.44,.94,.43,fur);
 d.ball(0,1.64,.68,.49,.48,.65,fur);d.ball(0,1.69,1,.21,.16,.18,'3f302d');
 for(const s of [-1,1]){
  d.ball(.22*s,1.86,.75,.075,.078,.08,'36282a');d.ball(.24*s,1.95,.62,.13,.33,.16,fur);
  for(const t of [-1,1]){d.disc(.18*s,.09,.43*t,.122,.84,.12,fur);d.disc(.18*s,0,.43*t,.15,.12,.17,'665247')}
  for(let i=0;i<9;i++){d.ball(s*(.13+i*.062),2+i*.063,.58,.124,.16,.12,'c89248');if(i%3===1)d.disc(s*(.13+i*.062),2+i*.063,.58,.056,.27,.06,'e7b865')}
 }
 stagMesh9=layer9(d,'White stag',10,0,120);
 const beacon=workshop();beacon.ball(0,0,0,.23,.27,.23,'ffce49');beacon.disc(0,-.56,0,.036,.58,.036,'fff0b3');
 guide9=layer9(beacon,'Trail guide',0,0,0)
}
function tick9(){
 if(!playing||farm.region!==2||!guide9||guide9.isDisposed())return;
 const p=player.position,t=gameTime,m=clock.read().minute;
 for(const [i,[m,h]] of critters9.entries()){
  m.rotation.y=(i%2?2:-2)+.42*Math.sin(t*1.7+i);
  if(i<3)m.position.y=h+.16*Math.max(0,Math.sin(t*5+i))**6
 }
 fireflies9.setEnabled(m<320||m>1100);fireflies9.position.set(Math.sin(t),.23*Math.sin(t*1.3),Math.cos(t));
 flutter9.position.set(1.2*Math.sin(t),1.44+.31*Math.cos(t*2),95+1.6*Math.cos(t));flutter9.scaling.x=.62+.38*Math.sin(t*14);
 foam9.position.y=.08+.1*Math.sin(t*6);stagMesh9.rotation.y=-2.41+.21*Math.sin(t*.87);
 glow9.material=m<320||m>1100?mats[10]:mats[0];
 for(const a of actors9){
  const dx=p.x-a.position.x,dz=p.z-a.position.z;
  if(Math.hypot(dx,dz)<4)a.rotation.y=Math.atan2(dx,dz);
  talkPose8(a,!by('bubble').hidden&&Math.hypot(dx,dz)<2.3,false)
 }
 const i=!farm.lesson9?0:!(farm.clues9&1)?1:!(farm.clues9&2)?2:!(farm.clues9&4)?3:!farm.ruin9?4:farm.photos9===15&&!farm.stag9?0:!farm.steps9?6:!farm.exotic9?7:farm.exotic9===2?5:-1;
 const [,x,z]=sites9[Math.max(i,0)],d=Math.hypot(x-p.x,z-p.z);
 guide9.setEnabled(i>=0&&d>2&&d<10+shots9()*10);
 if(d>2)guide9.position.set(p.x+2*(x-p.x)/d,.66+.14*Math.sin(t*3),p.z+2*(z-p.z)/d)
}
// The northern loop runs beyond the core trail, with two crossings.
let critters9=[];
const outer9=[];
for(let i=0;i<230;i++){
 const x=49*Math.sin(i*5.243),z=90+i*3.763%101;
 if((Math.abs(x)<24&&z<128)||Math.abs(x)<3||Math.abs(z-143)<5||Math.abs(z-173)<4||Math.abs(x-31)<3||Math.hypot(x+28,z-173)<9||Math.hypot(x,z-159)<10)continue;
 outer9.push([x,z])
}
function beyond9(x,z){
 if(z>141&&z<145&&Math.abs(x)>1.24&&Math.abs(x-31)>1.24)return false;
 if(Math.abs(x)<3.7&&z>155.6&&z<162.6){
  if(!farm.steps9||Math.abs(x)>2.75||z>161.66||z<156.6&&Math.abs(x)>1.07)return false
 }
 return outer9.every(([a,b])=>Math.abs(x-a)>.68||Math.abs(z-b)>.68)
}
function ranger9(i){
 if(i===6){
  if(!farm.steps9)return farmPanel('Hazel · Forest ranger','“Take only what you need. Use your axe on the pines near Oliver. We replant each stump and it grows back in three days. Could you fix the steps with four logs?”\nWood · '+farm.wood+'/4',[
   ['Register & repair the steps',farm.wood>=4?()=>{farm.wood-=4;farm.steps9=true;steps9.setEnabled(true);save();say('Hazel','Come in and look at my seed press. Fern knows what to do with the flower inside.')} :null,'repair9'],
   ['Return to Oliver',()=>return9(0,92),'return9']
  ]);
  return farmPanel('Hazel’s lookout','“Take a seed inside. Follow the path behind my cabin to the flower meadow. Bring Fern some moonmint.”',[
   ['Travel to Oliver',()=>return9(0,92),'return9'],
   ['Visit the meadow',()=>return9(-28,171),'meadow9']
  ])
 }
 if(i===7){
  if(!farm.steps9)return ranger9(6);
  if(!farm.exotic9){farm.exotic9=1;farm.seedMagic++;save()}
  return say('Hazel’s seed press',farm.exotic9===1?'You have a star lily seed. Harvest a crop at home to grow it alongside your produce. Then visit Fern.':'The pressed leaves smell faintly of lemon.')
 }
 if(farm.herb9===day69())return say('Moonmint meadow','Come back tomorrow for fresh sprigs.');
 farm.herb9=day69();farm.mint9++;save();say('Moonmint meadow','You pick a fragrant sprig for Fern. Her watch post is beside the ruins.')
}
function return9(x,z){
 ride='';jumping=0;settle(x,z,0);goal[3]=Math.PI;look=goal.slice();lastPaw=null;save();prompt()
}
function fern9(){
 if(!farm.mint9&&farm.exotic9!==2)return say('Fern · Keeper of the arch','Follow blue flowers to Veil Falls and purple ones to Echo Cave. Beyond the arch, cross the rope bridge for Hazel’s cabin. I trade relics for moonmint from the meadow behind it.')
 const n=farm.mint9+(farm.exotic9===2?3:0);
 if(farm.exotic9===2)farm.exotic9=3;
 farm.mint9=0;farm.relic9+=n;save();say('Fern · Herbarium','These belong in the village herbarium. Take '+n+' relics from my collection.')
}
let steps9,fireflies9,flutter9;
function loop9(w){
 critters9=[];
 for(const [i,x,z] of [[0,3,97],[1,-4,107],[2,4,130],[3,-2,149]]){
  const a=workshop(),fur=['c09871','b45222','ce5425','765036'][i],owl=i===3,h=owl?.86:.32;
  a.ball(0,0,0,.44,owl?.67:.41,owl?.43:.62,fur);a.ball(0,.19,.24,.44,.42,.42,fur);
  if(!owl)a.ball(0,i?.19:0,-.36,i?.29:.18,i?.66:.21,.27,i?fur:'fff6df');
  a.ball(0,.08,.38,.29,.23,.23,'ffeac1');
  for(const s of [-1,1]){
   a.ball(.13*s,.42,.19,.119,i?.21:.38,.117,fur);
   if(owl)a.ball(.114*s,.23,.416,.197,.196,.087,'ffda65');
   a.ball(.112*s,.23,.45,owl?.091:.055,owl?.103:.055,.058,'231728');
   for(const j of [-1,1])a.ball(.133*s,-.18,j*.17,.134,.22,.18,fur)
  }
  if(owl)w.disc(x,0,z,.41,.6,.41,w.timber);
  const m=layer9(a,['Rabbit','Squirrel','Fox','Owl'][i],x,h,z);critters9.push([m,h])
 }
 for(let j=0;j<95;j++){
  const x=3.6+Math.sin(j*7.23)*2.1,z=123+j*.685;
  if(z>140&&z<146||z>152&&z<164)continue;
  w.flowers(j%2?x:-x,0,z)
 }
 w.box(0,-.33,141,114,.32,118,'709949');
 for(let i=0;i<110;i++){
  const x=i<55?-54+2*i:0,z=87+2*(i-55);
  for(const s of [-1,1]){
   const a=i<55?x:s*54,b=i<55?141+s*56:z;
   if(b<87&&Math.abs(a)<5)continue;
   w.ball(a,-1,b,7,6+2*Math.cos(i),7,'345e44')
  }
 }
 for(const [x,z] of outer9){
  w.disc(x,0,z,.79,4.58,.79,'624133');
  for(let j=0;j<3;j++)w.ball(x,2.67+j*1.22,z,4.7-j,3.48,4.7-j,j===0?'275c44':j===1?'43834b':'74a846')
 }
 for(let j=0;j<155;j++){
  const x=-28+7*Math.sin(j*2.24),z=173+6*Math.cos(j*1.31);
  w.disc(x,0,z,.05,.4,.05,'44864e');w.ball(x,.35,z,.29,.24,.28,['fd9879','fbe75f','b8a8ff','ffecda'][j%4])
 }
 for(let j=0;j<60;j++){
  const z=116+j;
  if(z<141||z>145)w.disc(0,.012,z,1.96,.019,1.52,'be9963');
  if(j<29)w.disc(-j,.02,173,1.24,.025,1.31,'be9963')
 }
 w.box(0,.013,143,105,.025,4.3,'3289a4');
 for(const x of [0,31]){
  for(let j=0;j<=22;j++){
   const z=140+j*.27;
   w.box(x,.042,z,2.65,.079,.252,j%2?w.oak:w.timber);
   for(const s of [-1,1]){
    if(j%11===0)w.disc(x+s*1.32,0,z,.19,1.64,.19,w.timber);
    w.box(x+s*1.32,1.06+.42*Math.cos(j*.285)**2,z,.092,.087,.31,w.cream)
   }
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<11;j++){
   w.box(s*3.24,j*.27,159,.33,.25,6.44,w.oak);
   w.box(s*2.24,j*.27,156,2.18,.25,.33,w.oak)
  }
  w.box(s*1.2,0,160.9,.14,.84,.18,w.timber);
  w.box(s*1.37,1.26,155.8,.23,.4,.24,w.gold)
 }
 w.box(0,0,162.1,6.53,3,.32,w.timber);w.box(0,0,159,6.44,.046,6.23,w.edge);
 for(let j=0;j<9;j++)w.box(0,2.95+j*.19,159,7.76-j*.79,.22,7.2,'385c57');
 w.box(0,.83,160.9,3,.16,.86,w.oak);w.box(0,1,160.9,.8,.11,.52,w.cream);w.flowers(.6,.99,160.9);
 const step=workshop();for(let j=0;j<5;j++)step.box(0,.014,154.65+.27*j,2.18,.047,.251,w.oak);
 steps9=layer9(step,'Cedar steps',0,0,0);steps9.setEnabled(farm.steps9);
 const m=resident8('Hazel',9,'658942',portMask);m.position.set(1.85,0,154.52);m.rotation.y=-2.6;actors9.push(m);layers8.push(m);
 sign8('Hazel · Ranger',1.85,2.27,154.52,2,'694130',portMask);
 for(const [s,x,z] of [['Ranger cabin ↑',1.56,125],['Moonmint meadow',-28,173],['Meadow →',-2,173],['Rope bridge',1.8,140]]){
  w.disc(x,0,z,.12,1.67,.12,w.oak);sign8(s,x,1.58,z,2.45,'32533c',portMask)
 }
 const f=workshop(),b=workshop();
 for(let j=0;j<160;j++)f.ball(Math.sin(j*2.24)*21,.7+Math.cos(j)*.59,91+j*3.5%85,.073,.086,.074,'fff378');
 fireflies9=layer9(f,'Fireflies',0,0,0);
 for(const s of [-1,1])b.ball(s*.092,0,0,.16,.19,.053,'ffad42');
 flutter9=layer9(b,'Copper butterfly',0,0,0)
}
function pool9(x,z){return Math.hypot((x+18)/3.21,(z-117.84)/2.34)}
function swim9(){
 farmPanel('Veil Falls','Swim under the waterfall? Approach the bank and interact again to step out.',[
 ['Swim',()=>{ride='';jumping=0;const p=player.position;p.x=-18+(p.x+18)*.74;p.z=117.84+(p.z-117.84)*.74;splash(p,'85d8ea');prompt()},'swimNow'],
 ['Search the falls',()=>search9(2),'search9']
 ])
}
