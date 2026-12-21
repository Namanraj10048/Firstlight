const castIds=[0,5,6,10],homeX=[-7,1,9,17],villagerNames=['Pip','Elias','Martha','Rowan'];
const seasons69=['Clear','Rain','Breeze','Misty','Storm','Sun shower','Snow'];
const changes=['Golden','Giant','Dew-kissed','Frosted','Moonlit','Rainbow'];
const upgrades=['Greenhouse','Orchard','Barn','Irrigation',,'Riding horse','Pond boat','Extra field'];
const prices=[68,55,85,60,0,125,75,90];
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
 // Fixed windows follow the save clock, including when a chore pauses it.
 const block=Math.floor(minute/360),slot=(n*5+block*3)%16;
 const w=[0,2,1,0,3,5,0,2,4,0,1,2,3,0,6,0][slot];
 const start=48+(n*43+block*59)%162;
 if([1,4,5,6].includes(w)){
  if(minute%360<start||minute%360>=start+(w===4?48:78))return 0;
  return s===3?6:w===6?0:w
 }
 return w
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
 ],journal)
}
function notesMenu(){
 farmPanel('Collected memories','Rare crops · '+(changes.filter((_,i)=>farm.mutations&(1<<i)).join(', ')||'None yet')+'\nWild seeds · '+farm.seedMagic+'\nFinds · '+(treasures.filter((_,i)=>farm.discover&(1<<i)).map(t=>t[0]).join(', ')||'Explore off the paths')+'\nWater crops for higher quality. Harvest at dawn, by moonlight or after sun showers for unusual varieties. A wild seed is used on your next harvest.',[],journal)
}
function restView(text){
 markLife(8);frameScene(goal[3]+1.45,.08,4.1);energy=Math.min(capacity86(),energy+3);
 say(text,clock.read().minute>1140?'Above the roofs a scatter of stars glimmers. Stay as long as you like.':'The leaves rustle above the lane. For a moment there’s nowhere you have to be.')
}
function photoMode(){
 by('hud').hidden=true;by('lens').hidden=false;by('shutter').textContent=farm.region===2?'Focus & save · look for kingfishers':'Save photo';pad.clear();walk(0)
}
function closeLens(){
 by('lens').hidden=true;by('hud').hidden=false
}
by('shutter').onclick=()=>{
 if(farm.region===2){closeLens();begin86('photo',0,0,savePicture86)}else savePicture86()
};
function savePicture86(){
 closeLens();scene.render();
 canvas.toBlob(blob=>{
  if(!blob)return;
  const a=document.createElement('a');a.download='Firstlight-'+Date.now()+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 });
 if(farm.region===2)capture9();farm.snapshotCount++;markLife(8);save();soundCue(850,.05)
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
 ['A basket at Lantern Row','The neighbours left two rolls for the new farmer.'],
 ['Travelling seed seller','A pair of wild seeds free today.'],
 ['Potluck supper','Bring one egg for the cook.'],
 ['Lost parcel','Return the parcel to the letter box beside Pip’s door.'],
 ['Starlight gathering','Visit the board at Lantern Row after sunset.'],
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
 const type=w===5?5:w===6?3:d.minute<480&&d.minute>=300?2:magic&&(d.minute>=1140||d.minute<300)?4:magic?0:score>=3&&Math.random()<(level9()===25?.56:.28)?1:-1;
 if(magic){farm.seedMagic--;if(farm.exotic9===1)farm.exotic9=2}
 if(type>=0)farm.mutations|=1<<type;
 const premium=(level9()>=15?8:0)+2*score+(type>=0?12:0);
 farm.coins+=premium;
 hintLife(quality+(type>=0?' · '+changes[type]:'')+' harvest · +'+premium+' quality coins');
 actionDust('crop');soundCue(522,.23);soundCue(782,.32,.03,.115)
}
function waterPlots(force=false){
 if(!force&&!rainy(weather())&&!bought(3))return;
 if(farm.readyAt>clock.elapsed&&!farm.tended){farm.tended=true;farm.readyAt=Math.max(clock.elapsed,farm.readyAt-FREE_CARE)}
 if(farm.rootDue>clock.elapsed&&!farm.rootWater){farm.rootWater=true;farm.rootDue=Math.max(clock.elapsed,farm.rootDue-roots[farm.rootKind].minutes*GAME_MINUTE*.25)}
 for(const suffix of plots83){
  if(farm['grainTime'+suffix]>clock.elapsed&&!farm['wateredGrain'+suffix]){farm['wateredGrain'+suffix]=true;farm['grainTime'+suffix]=Math.max(Math.ceil(clock.elapsed),farm['grainTime'+suffix]-75*GAME_MINUTE)}
 }
}
