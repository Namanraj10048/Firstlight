const castIds=[0,5,6,10],homeX=[-7,1,9,17],villagerNames=['Pip','Elias','Martha','Rowan'];
const seasons69=['Clear','Rain','Breeze','Misty','Storm','Sun shower','Snow'];
const changes=['Golden','Giant','Dew-kissed','Frosted','Moonlit','Rainbow'];
const upgrades=['Greenhouse','Orchard','Barn','Irrigation','Bicycle','Riding horse','Pond boat','Extra field'];
const prices=[68,55,85,60,45,125,75,90];
const bought=i=>!!(farm.projects&(1<<i));
const day69=()=>clock.read().dayNumber+1;
function lifeDefaults(){
 const f={projects:0,home:0,discover:0,mutations:0,marks:0,markChapter:1,ownWay:0,quiet:false,bonus:0,findDay:0,eventDay:0,fruitDay:0,berriesDay:0,pondDay:0,swingDay:0,seedMagic:0,stormDay:0,snapshotCount:0,plotCare:0};
 for(const id of castIds)for(const k of ['likes','visit','present','favours'])f[k+id]=0;
 return f
}
function validLife(f){
 return f.projects<=255&&f.home<=4&&f.discover<256&&f.mutations<64&&f.marks<32&&f.markChapter<=6&&f.ownWay<128&&castIds.every(i=>f['likes'+i]<=100)
}
function weather(){
 const {dayNumber:n,index:s,minute}=clock.read();
 const cycle=[0,2,1,5,3,0,4,1,2,5,0,3,6,0,6,3];
 const w=cycle[(n+Math.floor(minute/360)+15)%16];
 return s===3&&[1,5,4].includes(w)?6:w===6&&s!==3?0:w
}
const rainy=w=>[1,4,5].includes(w);
function markLife(bit){
 if(farm.markChapter!==chapter()){farm.markChapter=chapter();farm.marks=0}
 farm.marks|=bit
}
function pathsMenu(){
 const c=chapter(),flags=farm.markChapter===c?farm.marks:0;
 const names=['Harvest a crop','Play with a dog','Visit a neighbour','Explore or picnic','Finish a local event'];
 const count=names.filter((_,i)=>flags&(1<<i)).length;
 farmPanel('Your own path',names.map((n,i)=>((flags&(1<<i))?'✓ ':'○ ')+n).join('\n')+'\n\nChoose any three this chapter to cover the four extra errands. Main story choices remain yours.',[
  [farm.quiet?'Show the compass':'Hide the compass',()=>{farm.quiet=!farm.quiet;task();save();pathsMenu()},'quiet'],
  [farm.stops>=c*4?'Chapter errands complete':'Use my path · '+count+'/3',count>=3&&farm.stops<c*4?()=>{
   function finish(){
    farm.ownWay|=1<<c;farm.stops=c*4;
    refreshKeepsakes();say('Farm journal','The neighbours covered the remaining errands. '+objective()[2])
   }
   if(c===1&&!farm.ribbon)return farmPanel('Your doorstep','Choose your ribbon.',[['Marigold gold',()=>{farm.ribbon='gold';finish()},'goldRibbon'],['Poppy red',()=>{farm.ribbon='red';finish()},'redRibbon']],pathsMenu);
   if(c===6&&!farm.dedication)return farmPanel('Your dedication','Who is your lantern for?',[['Those who made me welcome',()=>{farm.dedication='home';finish()},'toHome'],['The next traveller',()=>{farm.dedication='road';finish()},'toRoad']],pathsMenu);
   finish()
  }:null,'ownPath']
 ],lifeMenu)
}
function lifeMenu(){
 if(screen!=='play'||indoors||!by('bubble').hidden)return;
 const w=weather();
 farmPanel('A day in the valley',seasons69[w]+' · '+calendarText()+'\n'+dayEvent()[0]+'\nWalk away from the blue door past the turnips for the pond and four neighbours’ houses.',[
  ['My chapter · choose any three',pathsMenu,'lifeGoals'],
  ['Neighbours & visits',neighbours,'friends'],
  ['Farm improvements',buildMenu,'buildMenu'],
  ['Play & travel',leisure,'leisure'],
  ['Field notes · '+farm.snapshotCount+' photographs',notesMenu,'notes69']
 ])
}
function notesMenu(){
 farmPanel('Collected memories','Rare crops · '+(changes.filter((_,i)=>farm.mutations&(1<<i)).join(', ')||'None yet')+'\nWild seeds · '+farm.seedMagic+'\nFinds · '+(treasures.filter((_,i)=>farm.discover&(1<<i)).map(t=>t[0]).join(', ')||'Explore off the paths')+'\nWater crops for higher quality. Harvest at dawn, by moonlight or after sun showers for unusual varieties. A wild seed is used on your next harvest.',[],lifeMenu)
}
function buildMenu(){
 farmPanel('Grow your farm','Improvements appear around the green beyond the turnips. Travel purchases unlock in Play & travel.',upgrades.map((n,i)=>[n+(bought(i)?' · Owned':' · '+prices[i]+' coins'),!bought(i)&&farm.coins>=prices[i]?()=>{
  farm.coins-=prices[i];farm.projects|=1<<i;updateTown();task();save();buildMenu()
 }:null,'project'+i]),lifeMenu)
}
function leisure(){
 const wet=inWater();
 farmPanel('Take the afternoon off','Space to jump or splash. R to dismount. Walk into the pond to swim. Use B to play with your dogs.',[
  ['Rest in the grass',()=>restView('Watch the clouds'), 'watch'],
  ['Frame a photograph',()=>photoMode(),'photo'],
  ['Picnic · 1 roll',farm.rolls?()=>{farm.rolls--;energy=Math.min(100,energy+20);companions.forEach((d,i)=>{if(!resting(i))earnBond(i,3)});markLife(8);restView('A picnic together')}:null,'picnic'],
  ...['bike','horse','boat'].map((id,i)=>[upgrades[i+4]+(bought(i)?i===2?' · in pond':'':' · locked'),bought(i)&&wet===(i===2)?()=>mount(id):null,'ride'+i]),
  ['Ring a bell',()=>{soundCue(1110,.5);soundCue(1470,.43,.03,.11)},'bell']
 ],lifeMenu)
}
function restView(text){
 markLife(8);frameScene(goal[3]+1.45,.08,4.1);energy=Math.min(100,energy+3);
 say(text,clock.read().minute>1140?'Above the roofs a scatter of stars glimmers. Stay as long as you like.':'The leaves rustle above the lane. For a moment there’s nowhere you have to be.')
}
function photoMode(){
 by('hud').hidden=true;by('lens').hidden=false;pad.clear();walk(0)
}
function closeLens(){
 by('lens').hidden=true;by('hud').hidden=false
}
by('shutter').onclick=()=>{
 closeLens();scene.render();
 canvas.toBlob(blob=>{
  if(!blob)return;
  const a=document.createElement('a');a.download='Firstlight-'+Date.now()+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 });
 farm.snapshotCount++;markLife(8);save();soundCue(850,.05)
};
by('leaveLens').onclick=closeLens;
const treasures=[['Blue feather',-10,8.86],['Sunstone',9.8,-4.8],['Willow button',37,9.15],['Moon lily',-10,25.3],['Amber shell',-.46,24.2],['Old brass key',20,29.2],['Storm glass',-8.2,18.6],['Fox tracks',11,22]];
function digFind(i){
 if(farm.findDay===day69())return 'Just a muddy nose this time.';
 farm.findDay=day69();const amount=rank(i)*3;farm.coins+=amount;farm.seedMagic+=rank(i)>3?2:1;markLife(8);
 return 'A wild seed and '+amount+' coins!'
}
function discover(i){
 if(i===3&&clock.read().minute<1110&&clock.read().minute>345)return say('Closed petals','Come back after dark.');
 if(i===6&&!rainy(weather()))return say('A dry hollow','Something glints here when it rains.');
 if(farm.discover&(1<<i))return say(treasures[i][0],'Already sketched in your field notes.');
 farm.discover|=1<<i;markLife(8);farm.seedMagic++;farm.coins+=7;soundCue(733,.41);say(treasures[i][0],'You add a sketch to your field notes and find a wild seed and 7 coins.')
}
const events=[
 ['A basket on the green','The neighbours left two rolls for the new farmer.'],
 ['Travelling seed seller','A pair of wild seeds free today.'],
 ['Potluck supper','Bring one egg for the cook.'],
 ['Lost parcel','Return the parcel to the letter box beside Pip’s door.'],
 ['Starlight gathering','Visit the board on the green after sunset.'],
 ['Wood for the village','Donate two wood to mend a broken shutter.']
];
const dayEvent=()=>events[(day69()-1)%events.length];
function localEvent(){
 const [name,line]=dayEvent(),i=events.indexOf(dayEvent());
 if(farm.eventDay===day69())return say(name,'Thank you for helping today. Check the green again tomorrow.');
 if(i===3&&V.Distance(player.position,new V(-7,0,30))>2)return say(name,line);
 if(i===4&&clock.read().minute<1090)return say(name,line);
 const ok=i===2?farm.eggs>0:i===5?farm.wood>=2:i===0?farm.rolls<=22:true;
 farmPanel(name,line,[[ok?'Join in':'Check your supplies',ok?()=>{
  if(i===0)farm.rolls+=2;if(i===1)farm.seedMagic+=2;if(i===2)farm.eggs--;if(i===5)farm.wood-=2;
  farm.eventDay=day69();farm.coins+=12;markLife(16);say(name,'The village thanks you. +12 coins.')
 }:null,'joinDay']])
}
function specialHarvest(watered){
 markLife(1);
 const d=clock.read(),w=weather(),magic=farm.seedMagic>0;
 const score=Number(watered)+Number(bought(0))+Number(bought(3))+Number(magic)+Number(w===0);
 const quality=['Ordinary','Fresh','Premium','Perfect','Legendary'][Math.min(score,4)];
 const type=w===5?5:w===6?3:d.minute<480&&d.minute>=300?2:magic&&(d.minute>=1140||d.minute<300)?4:magic?0:score>=3&&Math.random()<.28?1:-1;
 if(magic)farm.seedMagic--;
 if(type>=0)farm.mutations|=1<<type;
 const premium=2*score+(type>=0?12:0);
 farm.coins+=premium;
 hintLife(quality+(type>=0?' · '+changes[type]:'')+' harvest · +'+premium+' quality coins');
 actionDust('crop');soundCue(522,.23);soundCue(782,.32,.03,.115)
}
function waterPlots(force=false){
 if(!force&&!rainy(weather())&&!bought(3))return;
 if(farm.readyAt>clock.elapsed&&!farm.tended){farm.tended=true;farm.readyAt=Math.max(clock.elapsed,farm.readyAt-FREE_CARE)}
 if(farm.rootDue>clock.elapsed&&!farm.rootWater){farm.rootWater=true;farm.rootDue=Math.max(clock.elapsed,farm.rootDue-roots[farm.rootKind].minutes*GAME_MINUTE*.25)}
 if(farm.grainTime>clock.elapsed&&!farm.wateredGrain){farm.wateredGrain=true;farm.grainTime=Math.max(Math.ceil(clock.elapsed),farm.grainTime-75*GAME_MINUTE)}
}
