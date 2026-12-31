// The original festival remains a completed memory. These keys track a new year.
function defaults11(){return {thread11:'',gift11:0,route11:0,vow11:0,requests11:0}}
const chapters11=[
 ['VII','The missing ray','At my first Gathering they saved me a seat. This morning Pip found a piece of blue glass under it. There’s a little sun scratched into one side, with one ray missing.','A brass rubbing, a photograph and the light from the coast revealed a map. It led back to our own gate.'],
 ['VIII','A table long enough','The map showed three roads ending at one long table. We decided to set it out on Lantern Row. Everyone has a different idea about what belongs on it.','The market sent a frame, the coast sent its colours and the woods gave us a place to hang the light.'],
 ['IX','The empty chair','There’s one chair too many. Pip wants to put it away before anyone notices. I remember my first night here.','Three roads brought us together. Now there is always a place for someone new.']
];
// Stable identifiers, destination region, interaction, label, speaker and journal directions.
const beats11=[
 ['glass',0,'pip','Meet Pip by Buttercup','Pip','Find Pip outside your cottage beside Buttercup, near the farm entrance.'],
 ['basin',1,'spring','Trace the market sun','Pip','Examine the Western Market fountain. Its stone rim matches the shard.'],
 ['portrait',2,'oliver','Bring Oliver a wildlife photo','Oliver','Meet Oliver near the woods entrance. Learn photography and frame a kingfisher or the stag using C. An earlier portrait counts.'],
 ['dial',2,'dial','Read the woodland dial','Fern','Restore the dial with the three runes. Read the Farm Almanac’s woodland notes for help.'],
 ['sea',3,'seam','Search the seaside cave','Finn','Help Pearl and take Finn’s cutter to the skerry. Recover the lens, then inspect the cave again.'],
 ['beam',3,'keeper','Read the light with Hugo','Hugo','Finish The First Horizon at Sunset Point. Visit Hugo inside the lighthouse.'],
 ['frame',1,'forge','Meet Arthur at the forge','Arthur','Take the glass to the forge entrance in Western Market.'],
 ['promise',0,'bench','Decide where the light belongs','Pip','Read Pip’s note on the rest bench beside the Lantern Row noticeboard.'],
 ['pantry',0,'board','Fill the pantry','Elias','Bring four turnips, three wheat or two eggs to the Lantern Row board.'],
 ['timber',2,'hazel','Repair Hazel’s steps','Hazel','Cross the rope bridge. Help Hazel repair the cabin with four wood. She’ll save you the offcuts.'],
 ['ribbon',1,'tailor','Choose a ribbon with Eleanor','Eleanor','Meet Eleanor at the tailor’s entrance in Western Market.'],
 ['bell',1,'forge','Tune the brass bell','Arthur','Visit the forge entrance. Listen for the rising notes.'],
 ['flowers',1,'flowers','Arrange the flowers','Lily','Meet Lily at the flower stall entrance.'],
 ['shell',3,'pearl','Bring Pearl a sun shell','Pearl','Collect one shell on the sand, then talk to Pearl by the tide pools. Shells wash up daily.'],
 ['supper',3,'coral','Cook for the crossing','Coral','Bring two fish to the café. Stir, then stop the heat in the green.'],
 ['guest',0,'board','Choose a procession','Pip','Return to Lantern Row. The first arrival will set the music for the evening.'],
 ['list',0,'board','Check the guest list','Pip','Find the note tucked under the guest list on Lantern Row.'],
 ['seat',0,'nell','Find Nell at the crossroads','Nell','Walk from the board toward the cottage to Pip’s crossroads. Look for a saffron coat beside the lamps.'],
 ['market',0,'merchant','Bring Nell to Rosie','Rosie','Go around the left edge of the plots, then lead Nell north to Rosie at the west end of the table. Stay close. If separated, follow her marker.'],
 ['forest',0,'ranger','Welcome the woods','Hazel','Find Hazel at the centre of the table.'],
 ['harbour',0,'sailor','Welcome the harbour','Finn','Meet Finn at the east end of the table.'],
 ['chime',0,'board','Ring the three bells','Pip','Return to the board and play the procession melody.'],
 ['name',0,'bench','Dedicate the empty chair','Elias','Choose a promise for the next traveller at the bench.'],
 ['light',0,'board','Light Lantern Row','Pip','Start the evening celebration at the board. The clock will advance to dusk.']
];
function valid11(f){
 if(!f||typeof f.thread11!=='string'||f.requests11>32767||f.gift11>2||f.route11>2||f.vow11>2)return false;
 const i=f.thread11==='complete'?24:beats11.findIndex(b=>b[0]===f.thread11);
 return (!f.thread11||f.finished&&i>=0)&&!!f.gift11===(i>=8)&&!!f.route11===(i>=16)&&!!f.vow11===(i>=23)
}
function progress11(){return farm.thread11==='complete'?24:beats11.findIndex(b=>b[0]===farm.thread11)}
function row11(){return beats11[progress11()]}
function destination11(){
 const b=row11();if(!b)return -1;
 return ({nell:castStart11+3,pip:0,board:townBase+4,bench:townBase+5,spring:first8+8,oliver:start9,dial:start9+4,hazel:start9+6,seam:start10+11,keeper:start10+13,pearl:start10+6,coral:start10+5,forge:first8+1,tailor:first8+2,flowers:first8+6,merchant:castStart11,ranger:castStart11+1,sailor:castStart11+2})[b[2]]
}
function ready11(){
 return ({portrait:farm.lesson9&&farm.photos9,dial:farm.ruin9,sea:farm.azure>=9,beam:farm.azure===11,timber:farm.steps9})[farm.thread11]??true
}
function storyTitle11(){
 const i=progress11();
 if(i<0)return 'New story · The missing ray';
 if(i===24)return 'Free play · Three roads';
 return chapters11[i>>3][0]+' · '+row11()[3]
}
const regionNames11=['Marigold Farm','Western Market','Whispering Woods','Azure Coast'];
function journal11(){
 const button=by('thread11');button.hidden=!farm.finished;
 if(!farm.finished)return;
 const i=progress11(),b=row11(),c=chapters11[clamp(i>>3,0,2)];
 button.textContent=i<0?'Open Pip’s letter · VII':i===24?'Memories & requests':'Story & requests · '+c[0];
 if(!farm.quiet)by('task').textContent=storyTitle11()+'   J';
 by('journal').querySelector('small').textContent='Farm Journal and Upgrades · '+(i<0?'VI':c[0])+' / IX';
 by('journal').querySelector('h2').textContent=i<0?'Your Own Story':c[1];
 const p=by('entries').querySelector('.current');
 p.textContent=b?b[3]:i<0?'A letter from Pip':'The three roads are lit';
 const line=document.createElement('small');line.textContent=b?regionNames11[b[1]]+' · '+b[5]:i<0?'Open the letter when you are ready. Free play stays available.':chapters11[2][3];p.append(line);
 const meter=by('entries').querySelector('.bookProgress');
 meter.nextElementSibling.textContent=i<0?'You can keep farming, or begin the new story at any time.':i===24?vow11()+' · Your lantern is beside the cottage.':c[2];
 meter.textContent=i===24?'All nine chapters complete':i<0?'Six guided chapters complete':c[0]+' · '+(i%8)+' of 8 complete'
}
function storyBook11(){
 const i=progress11(),b=row11(),c=chapters11[clamp(i>>3,0,2)];
 const buttons=[];
 if(i<0)buttons.push(['Begin VII · The missing ray',()=>{farm.thread11='glass';task();save();chapter11(0)},'start11']);
 if(b){
  if(!indoors&&b[1]===farm.region&&!b[1])buttons.push(route82(destination11()));
  else if(!indoors&&b[1]!==farm.region)buttons.push(['Open map · '+regionNames11[b[1]],map7,'map11']);
  if(b[1]===2)buttons.push(['Woodland field notes',notes9,'notes11']);
  if(b[1]===3)buttons.push(['Coastal guide',coastBook10,'coast11'])
 }
 buttons.push(['Community requests · '+count11()+'/15',()=>requests11(Math.max(1,farm.region)),'requests11']);
 if(i>=0)buttons.push(['Chapter memories',memories11,'memories11']);
 book82(i<0?'A letter from Pip':c[0]+' · '+c[1],i<0?'“I found a tiny sun under your chair. Meet me by Buttercup at the farm. Bring your good eyes.”\n\nContinue beyond Chapter VI whenever you’re ready. Your farm and past choices stay yours.':b?b[3]+' · '+(i%8+1)+'/8\n'+regionNames11[b[1]]+' · '+b[5]+'\nUse E at the destination. The ordinary interaction remains available.':chapters11[2][3],buttons,journal)
}
function memories11(){
 const i=progress11();
 book82('The three roads',chapters11.map(([n,title,intro,end],j)=>i>=j*8?n+' · '+title+'\n'+(i>=(j+1)*8?end:intro):n+' · Still to come').join('\n\n')+
 (farm.gift11?'\n\n'+(farm.gift11===1?'Road lanterns · +15% chance of an extra woodland find.':'Table lanterns · +10 stamina per fish cooked.'):'')+(farm.route11?' '+(farm.route11===1?'Woodland call · +1 wild seed per woodland search.':'Harbour call · +2 coins per fish sold.'):'')+(farm.vow11?' '+vow11()+(farm.vow11===1?' +10 maximum stamina (cap 250).':' +3 friendship when petting.'):''),[],storyBook11)
}
function chapter11(j){
 const [n,title,intro]=chapters11[j];
 panel('THE THREE ROADS   /   '+n+'   /   IX',title,(j?chapters11[j-1][3]+'\n\n':'')+intro,[['Continue · '+row11()[3],()=>{task();prompt()},'continue11'],['Read the journal',storyBook11,'read11']]);
 by('counter').classList.add('chapter11');by('counter').lastElementChild.textContent='Return to free play';
 soundCue([392,494,587][j],.64,.055);soundCue(784,.57,.04,.27)
}
function advance11(line){
 const i=progress11();if(i<0||i>=23)return;
 const [,,,title,who]=beats11[i];farm.thread11=beats11[i+1][0];focusRoad=-1;
 task();prompt();save();soundCue(660,.18,.035);
 if(i%8===7){chapter11((i+1)>>3);return}
 say(who,line+'\nNext · '+row11()[3])
}
function verse11(title,hint,words,order,line,n=0,miss=false){
 const seq=order.map((k,j)=>j<n?words[k]:'◇').join('   ');
 panel('THE THREE ROADS   /   '+chapters11[progress11()>>3][0],title,hint+'\n\n'+seq+(miss?'\nTry '+words[order[n]]+' next.':''),words.map((word,k)=>[word,()=>{
  soundCue([392,494,587][k],.36,.05);
  if(k!==order[n])return verse11(title,hint,words,order,line,n,true);
  if(n+1===order.length)return advance11(line);
  verse11(title,hint,words,order,line,n+1)
 },'verse11'+k]))
}
function vow11(){return farm.vow11===1?'For whoever arrives hungry.':'For whoever arrives alone.'}
function align11(label,line){
 begin86('photo',0,0,()=>advance11(line));
 const a=activityNow83;if(!a)return;
 by('jobLabel83').textContent=label;a.hint='Press Space or tap when the pointer reaches the centre';a.buttons=['Align'];render86(a)
}
function interact11(normal){
 const [key,r,site,title,who,hint]=row11(),buttons=[];
 let text=hint;
 const act=(label,cb,ok=true)=>buttons.push([label,ok?cb:null,'storyAct'+buttons.length]);
 const next=(label,line)=>act(label,()=>advance11(line));
 const puzzle=(label,clue,words,order,line)=>act(label,()=>verse11(title,clue,words,order,line));
 switch(key){
 case 'glass':
  text='“Do you remember the seat we kept for you? I found this underneath. Hold it up to the sun.”';
  next('Hold up the glass','“See the scallops along the edge? Just like the rim of the fountain!”');break;
 case 'basin':
  puzzle('Take a rubbing','Start where the water falls. Follow the leaf. Finish at the sun.',['Sun','Leaf','Water'],[2,1,0],'A wing appears in the rubbing. Oliver might know the bird.');break;
 case 'portrait':
  if(ready11())next('Compare the portrait','“That curve is a feather mark. The builders carved it under the dial, too.”');break;
 case 'dial':
  if(ready11())puzzle('Turn the restored dial','A wing over water, then the morning light.',['Light','Wing','Water'],[1,2,0],'The shadow points out to sea. A second piece lies in the skerry.');break;
 case 'sea':
  if(ready11())act('Search beneath the lens cradle',()=>search91(11,()=>advance11('A shard of amber fits the blue glass. Only a working beacon can read it.'),sites10));break;
 case 'beam':
  if(ready11())act('Hold both pieces to the beam',()=>align11('Find the missing ray','“Three roads. One table. See that empty space? Someone left the last ray for us.”'));break;
 case 'frame':
  act('Rebuild the light path',()=>mirror12(farm.route==='braid'?'“Your willow braid still holds. Bind the glass the same way.”':'“Remember the ropes you raised the arch with? We can hang the glass from one.”'));break;
 case 'promise':
  text='“Shall we guide people down the road, or keep the table bright for anyone who comes?” Road lights improve woodland finds. Table lights make cooked meals restore more stamina.';
  for(const [j,label] of ['Blue road · +15% extra find chance','Amber table · +10 stamina per fish cooked'].entries())act(label,()=>{farm.gift11=j+1;advance11()});break;
 case 'pantry':
  for(const [k,n] of [['turnips',4],['wheat',3],['eggs',2]])act('Pack '+n+' '+k+' · '+farm[k]+' stored',()=>{farm[k]-=n;advance11('“I’ll do the chopping. Ask Hazel about timber for a longer table.”')},farm[k]>=n);break;
 case 'timber':
  if(ready11())next('Collect the cedar offcuts','“No fresh cuts needed. Take these to the market and ask for a strip of cloth.”');break;
 case 'ribbon':
  act('Weave the festival ribbon',()=>weave12(farm.ribbon==='gold'?'“Gold again. The whole lane will glow.”':'“Red against the cedar. They’ll see it all the way from the gate.”'));break;
 case 'bell':
  puzzle('Test the three bells','Play from lowest to highest.',['Low','Middle','High'],[0,1,2],'“That will carry over the surf. Lily has something for the empty chair.”');break;
 case 'flowers':
  puzzle('Weave a garland','Green at both ends. Put a daisy before the rose.',['Rose','Fern','Daisy'],[1,2,0,1],'“A shell in the middle will make it sing in the wind. Pearl knows where to look.”');break;
 case 'shell':
  act('Thread one shell · '+farm.shells10+' stored',()=>{farm.shells10--;advance11('“Hear that? A piece of the sea for every guest. Coral is waiting for your catch.”')},farm.shells10>0);break;
 case 'supper':
  act('Cook the crossing stew · '+farm.fish10+'/2 fish',()=>begin86('cook',0,0,()=>{if(!takeFish57(2))return;advance11('“The boat is loaded. Tell Pip we’ll be there before the lamps come on.”')}),farm.fish10>=2);break;
 case 'guest':
  text='“Who leads the procession? I’ll teach everyone their tune.”';
  for(const [j,label] of ['Hazel · +1 wild seed per woodland search','Finn · +2 coins per fish sold'].entries())act(label,()=>{farm.route11=j+1;advance11()});break;
 case 'list':
  text='A name has been added in unfamiliar handwriting. Underneath is a charcoal sketch of the crossroads.';
  next('Read the message','“I’m Nell. I followed your light from the coast but the road splits in three. Could someone meet me by the lamps?”');break;
 case 'seat':
  text='“I carried your lantern all the way from the harbour. The little glass sun kept the rain out. Am I too late?”';
  next('Walk with me','“Thank you. Slow down if I fall behind. I’ve been walking all day.”');break;
 case 'market':
  if(!arrived12()){text='“Nell is still on the lane. She’ll follow you when you’re close.”';act('Call Nell back to the lamps',()=>{resetNell12();hintLife('Meet Nell at the crossroads')});break}
  text='Rosie breaks her loaf in half. Nell sets a tiny brass bell beside the empty plate. “You’ll hear the next person coming, even in the dark.”';
  next('Share the first loaf','“I saved you a seat once, too. Go help Hazel fasten the rail.”');break;
 case 'forest':
  act('Fasten the cedar rail',()=>align11('Set the cedar pin','“See those rings? That tree was here before any of the roads.”'));break;
 case 'harbour':
  next('Hang the shell chime','“When the wind comes in from the sea, the whole valley will hear us.”');break;
 case 'chime':
  puzzle('Ring the bells',farm.route11===1?'Hazel’s call rises, then echoes the middle note.':'Finn’s call falls, then echoes the middle note.',['Low','Middle','High'],farm.route11===1?[0,1,2,1]:[2,1,0,1],'“They’re all here. Who shall we keep that seat for?”');break;
 case 'name':
  for(const [j,label] of ['For the hungry · +10 max stamina','For the lonely · +3 friendship per pet'].entries())act(label,()=>{farm.vow11=j+1;advance11('“I’ll carve those words beneath yours.”')});break;
 case 'light':act('Begin the procession',()=>startFinal11());break
 }
 act('Usual visit · '+(points[normal][4]||'Look around'),()=>talk(true));
 panel('THE THREE ROADS   /   '+chapters11[progress11()>>3][0],who+' · '+title,text,buttons);
 if(!['Hazel','Oliver','Fern','Hugo','Coral','Finn','Marina'].includes(who)&&!castIds.includes(speakerId))murmur(who==='Pip'?0:who==='Arthur'?5:6,text)
}

// Five optional deliveries per community. Completion belongs to the save.
const orders11=[
 ['Rosie','wheat',3,26,'Bread for the morning queue'],['Eleanor','wool',1,30,'A cap for the apprentice'],['Arthur','wood',4,24,'Handles for the repair shop'],['Lily','turnips',3,26,'Soup for the flower sellers'],['Theo','eggs',2,21,'Biscuits for the dogs'],
 ['Hazel','rolls',2,19,'Lunch on the rope bridge'],['Fern','carrot',3,32,'Food for the rescued hare'],['Oliver','milk',2,29,'Tea on the night watch'],['Hazel','wood',3,22,'Mend the bird hide'],['Fern','wool',2,46,'Wrap the seed jars'],
 ['Marina','wood',4,25,'A spare oar'],['Coral','fish10',3,30,'Supper for the crew'],['Pearl','shells10',2,26,'A classroom collection'],['Hugo','wheat',3,28,'Bread for the light station'],['Finn','wool',1,29,'A scarf for the crossing']
];
const count11=()=>orders11.reduce((v,_,i)=>v+((farm.requests11>>i)&1),0);
function requests11(r,note=''){
 const here=!indoors&&farm.region===r;
 book82(regionNames11[r]+' · Requests',note||(here?'Choose a parcel to hand it over. The final request in each region also earns two relics.':'Travel here and open this page outdoors to deliver. Each request pays once.'),[
  ...orders11.slice(5*r-5,5*r).map(([name,k,n,pay,why],j)=>{
   const bit=1<<(5*r-5+j),done=!!(farm.requests11&bit);
   return [(done?'✓ ':'')+name+' · '+why+'\n'+(done?'Delivered':n+' '+k.replace('10','')+' · '+farm[k]+' held · +'+pay+' coins'),here&&!done&&farm[k]>=n?()=>{
    if(farm.requests11&bit||farm[k]<n)return;
    farm.requests11|=bit;farm[k]-=n;farm.coins+=pay;
    const all=((farm.requests11>>(5*r-5))&31)===31;if(all)farm.relic9+=2;
    task();save();soundCue(880,.2);requests11(r,name+' received the parcel. +'+pay+' coins'+(all?' · +2 relics':''))
   }:null,'request11'+j]
  }),
  ['Next · '+regionNames11[r%3+1],()=>requests11(r%3+1),'nextArea11']
 ],storyBook11);
 by('counter').querySelector('small').textContent=regionNames11[farm.region]+'   /   '+farm.coins+' COINS';
 for(const button of by('counter').querySelectorAll('[id^=request11]'))button.style.whiteSpace='pre-line'
}
let castStart11,festival11;
const party11=[['Rosie',.25,25.68,1.55,'Talk to Rosie'],['Hazel',2.93,25.68,1.55,'Talk to Hazel'],['Finn',5.53,25.68,1.55,'Talk to Finn']];
function guest11(i){say(party11[i][0],['“Take some bread home. It keeps well.”','“The seed jars will be safe here.”','“I can see the light from the end of the pier.”'][i])}
function partyNear11(){
 if(progress11()<16||progress11()>=24)return -1;
 let id=-1,min=1.55;
 party11.forEach(([,x,z],i)=>{const d=Math.hypot(player.position.x-x,player.position.z-z);if(d<min){id=castStart11+i;min=d}});
 return id
}
function buildParty11(){
 const w=workshop(),mask=0x0fffffff;
 const guests=party11.map(([name,x,z],i)=>{
  const m=resident8(name,[0,9,5][i],['c45338','658942','3868a5'][i],mask);
  m.position.set(x,0,z);m.rotation.y=Math.PI;return m
 });
 for(const x of [-.55,1.48,4.61,6.18])for(const z of [26.5,27.29])w.box(x,0,z,.14,.9,.14,w.timber);
 w.box(2.86,.86,26.9,7.8,.15,1.36,w.oak);
 w.box(2.86,1.016,26.9,7.76,.028,.48,'ad4730');
 for(let i=0;i<9;i++){
  const x=-.49+i*.83;
  w.disc(x,1.05,26.82,.48,.05,.48,'ffefcc');
  if(i!==4)w.ball(x,1.11,26.82,.34,.16,.25,i%2?'e9a640':'c55036');
  w.disc(x+.21,1.05,27.28,.15,.19,.15,'e9d29b')
 }
 for(const x of [-1.33,7.26]){
  w.disc(x,0,27.39,.16,3.82,.16,w.timber);
  w.ball(x,3.78,27.39,.24,.31,.24,w.gold)
 }
 for(let j=0;j<40;j++){
  const x=-1.33+j*.217,y=3.1+.032*(x-3)**2;
  w.box(x,y,27.39,.23,.036,.042,w.timber);
  if(j%3===0)w.box(x,y-.23,27.39,.27,.24,.054,j%2?'c85736':'47879c')
 }
 const chair=workshop();
 for(const s of [-1,1]){
  chair.box(.31*s,0,.28,.09,1.37,.092,chair.timber);
  chair.box(.31*s,0,-.28,.09,.62,.092,chair.timber)
 }
 chair.box(0,.52,0,.79,.11,.73,chair.oak);chair.box(0,1.06,.28,.73,.26,.083,chair.oak);
 chair.ball(0,1.08,.216,.18,.18,.051,chair.gold);
 const m=chair.finish('A place for the traveller');m.position.set(2.85,0,27.94);
 const lamps=Array.from({length:18},(_,j)=>{
  const a=workshop(),c=farm.gift11===1?'70e5f3':'ffb64d';
  a.ball(0,0,0,.32,.46,.31,c);a.disc(0,-.034,0,.336,.084,.336,'fff6c2');
  for(const y of [-.23,.21])a.disc(0,y,0,.19,.048,.19,w.red);
  const lamp=a.finish('Welcome lamp');lamp.material=mats[11];return lamp
 });
 const strand=workshop();
 for(const side of [-1,1]){
  const x=side*1.48;
  for(const z of [16.76,27.12])strand.disc(x,0,z,.075,2.85,.075,w.timber);
  strand.box(x,2.76,21.94,.033,.033,10.38,w.oak)
 }
 const posts=strand.finish('Lantern lines');
 const piece=workshop();piece.disc(0,.15,0,.1,2.23,.1,w.timber);
 piece.ball(0,2.3,0,.49,.67,.49,'ffcd58');piece.disc(0,2.19,0,.51,.11,.51,w.cream);
 for(const y of [2.24,2.41])piece.disc(0,y,0,.51,.026,.51,w.gold);
 const token=piece.finish('Three roads lantern');token.position.set(-2.6,0,-8.12);
 const nell=resident8('Nell',4,'e59921',mask);nell.position.set(-1.85,0,12.2);
 festival11={nell,guests,posts,table:w.finish('Three roads supper'),chair:m,lamps,token,choice:farm.gift11}
}
function tick11(){
 const i=progress11(),home=playing&&!indoors&&!farm.region,on=home&&i>=16,film=trip7?.party;
 if(on&&!festival11)buildParty11();
 if(festival11){
  const g=festival11;
  if(home&&i>=16&&g.choice!==farm.gift11){
   for(const m of [g.nell,...g.guests,...g.lamps,g.chair,g.table,g.token,g.posts])m.dispose();
   festival11=null;return tick11()
  }
  nellTick12(g,on,i);
  g.posts.setEnabled(on&&farm.gift11===1);g.token.setEnabled(home&&i===24);
  g.table.setEnabled(on&&i<24);g.chair.setEnabled(on);
  g.guests.forEach((m,j)=>{
   m.setEnabled(on&&i<24);
   if(!on||i===24)return;
   const p=player.position,who=whoFirst11(j),t=film?smoothWeight(clamp((trip7.time-who*.62)/3.38,0,1)):1;
   m.position.z=25.68-(1-t)*4.2;
   m.position.x=party11[j][1]+(j===1?-.94:j===2?.41:-.21)*(1-t);
   const dx=p.x-m.position.x,dz=p.z-m.position.z;
   m.rotation.y=t<1?0:Math.hypot(dx,dz)<2?Math.atan2(dx,dz):Math.PI;
   talkPose8(m,t===1&&(!by('bubble').hidden||!!film),t<1)
  });
  g.lamps.forEach((m,j)=>{
   m.setEnabled(on&&(i===24?j<9:film||j<6));if(!on)return;
   const road=farm.gift11===1,flight=film&&j>=6?smoothWeight(clamp((trip7.time-6-j*.16)/7,0,1)):0;
   const x=road?1.48*(j%2?1:-1)+(j>=9?.4:0):-.85+(j%9)*.92;
   const z=road?17+(j%9)*1.23:27.37-(j>=9?2:0);
   m.position.set(x+flight*Math.sin(j*4)*2.8,(road?2.4:2.86+.03*(x-3)**2)+flight*6+.087*Math.sin(j+gameTime*2),z+flight*1.5);
   m.rotation.z=.11*Math.sin(j+gameTime)
  })
 }
 const pin=by('trail11'),b=row11();
 pin.hidden=true;
 if(farm.region===3&&beachRoute12||!b||!playing||screen!=='play'||farm.quiet||indoors||!by('bubble').hidden||!by('lens').hidden||!by('prompt').hidden)return;
 if(b[1]!==farm.region){
  pin.hidden=false;const r=b[1],gate=atlas[r+2];
  pin.textContent=binding85('KeyG')+' · '+regionNames11[r]+(r&&!(farm.travel&1<<(r+2))?' · '+gate[4]+' coins · '+['','Left at the lamps','Beyond Willow Bend','Northeast of Martha'][r]:'');
  return
 }
 if(farm.region===3&&(!ready11()||b[2]==='seam'&&player.position.z<170||b[2]!=='seam'&&player.position.z>170)){
  if(ready11()){pin.hidden=false;pin.textContent=player.position.z<170?'Finn’s pier · Sail to the skerry':'Return to the mainland by boat'}
  return
 }
 const id=destination11(),p=player.position,lost=b[0]==='market'&&festival11&&V.Distance(p,festival11.nell.position)>4&&!arrived12();
 const [name,x,z]=lost?['Find Nell',festival11.nell.position.x,festival11.nell.position.z]:points[id],dx=x-p.x,dz=z-p.z;
 const a=shortArc(Math.atan2(dx,dz)-goal[3]-Math.PI);
 pin.textContent=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(a*4/Math.PI)+8)%8]+'  '+name+' · '+Math.ceil(Math.hypot(dx,dz))+' m';pin.hidden=false
}
function whoFirst11(j){return farm.route11===1?[1,0,2][j]:[1,2,0][j]}
function startFinal11(){
 if(farm.thread11!=='light'||trip7||screen!=='play'||farm.region||indoors)return;
 stopGame();walk(0);ride='';jumping=0;
 const d=clock.read().minute;clock.advance(((1110-d+1440)%1440)*GAME_MINUTE);refreshDay();
 settle(3.05,21.48,0);save();
 trip7={time:0,first:true,party:true,duration:23,note:-1};
 openMenu('travel');by('hud').hidden=true;by('roadScene').hidden=false;by('skip7').hidden=false;
 by('roadTitle').textContent='The empty chair';by('roadSub').textContent='Chapter IX'
}
function partyFilm11(t){
 const shots=[
  [1.9,1.64,17.5,2.93,1.16,24.4,'Three roads',farm.route11===1?'Hazel leads the woodland call.':'Finn sings the harbour call.'],
  [5.06,1.67,24.65,2.84,1.26,27.83,'Nell’s first evening',vow11()],
  [-1.1,2.8,18.9,2.87,3.65,26.5,'Welcome',farm.gift11===1?'A light for the road.':'A light for the table.'],
  [1.48,4.65,18,2.82,5,26.87,'The three roads','A place at the table, whenever you arrive.']
 ];
 const f=4*t/23,i=Math.min(3,Math.floor(f)),u=f-i,[x,y,z,a,b,c,title,caption]=shots[i];
 camera.position.set(x+u*.89,y+.46*u,z+u*.61);camera.setTarget(new V(a,b,c));
 by('roadTitle').textContent=title;by('roadSub').textContent=caption;
 by('shade7').style.opacity=clamp(1-Math.min(u,1-u)*9,0,1);
 const beat=Math.floor(t/.68);
 if(trip7.note!==beat){
  trip7.note=beat;
  const tune=farm.route11===1?[392,494,587,494]:[587,494,392,494];
  soundCue(tune[beat%4]*(i>1?1.5:1),.61,.053);soundCue(196,.74,.027,.09,'triangle')
 }
}
function finishParty11(){
 if(farm.thread11!=='light')return;
 farm.thread11='complete';farm.coins+=120;farm.relic9+=3;
 settle(-4,-7.74,0);lastPaw=null;focusRoad=-1;
 hintLife('Three roads complete · +120 coins · +3 relics');soundCue(784,.63,.05)
}

function board12(title,hint,n,draw){
 panel('THE THREE ROADS   /   WORKSHOP',title,hint,[]);
 const el=by('counter'),grid=document.createElement('div');
 grid.style.cssText='display:grid;grid-template-columns:repeat('+n+',1fr);gap:5px;margin:10px auto;width:min(100%,40vh,310px)';
 el.insertBefore(grid,el.lastElementChild);
 for(let i=0;i<n*n;i++){
  const [label,on,click,name]=draw(i),b=document.createElement('button');
  b.textContent=label;b.id='tile12_'+i;b.setAttribute('aria-label',name+' '+(i+1));
  b.style.cssText='aspect-ratio:1;margin:0;border-radius:12px;padding:0;font-size:clamp(19px,4vh,32px);background:'+(on?'#ffdb78':'#164e47')+'!important;color:'+(on?'#143d36':'#fff7cf')+'!important;opacity:1';
  b.disabled=!click;b.onclick=()=>{if(!b.isConnected)return;soundCue(392+i*21,.21,.05);click()};grid.append(b)
 }
}
function mirror12(line,state=0){
 const mirrors=[1,9,10,6,7,15],path=new Map();
 let j=0,dir=0;
 while(j>=0&&j<16&&!path.has(j)){
  const k=mirrors.indexOf(j);
  if(k>=0)dir^=state&(1<<k)?1:3;
  path.set(j,dir);
  if(j===15&&dir===0){openMenu('play');return advance11(line)}
  if(dir===0&&j%4===3||dir===2&&j%4===0)break;
  j+=[1,4,-1,-4][dir]
 }
 board12('The missing ray','Turn the mirrors to carry sunlight from the top left through the bottom right and out to the right. Gold shows the live beam.',4,i=>{
  const k=mirrors.indexOf(i);
  return [k>=0?(state&(1<<k)?'╲':'╱'):path.has(i)?'→↓←↑'[path.get(i)]:'·',path.has(i),k>=0?()=>mirror12(line,state^(1<<k)):null,k>=0?'Rotate mirror':'Beam']
 })
}
function weave12(line,state,turn=0){
 const mask=i=>1<<i|(i%3?1<<(i-1):0)|(i%3<2?1<<(i+1):0)|(i>2?1<<(i-3):0)|(i<6?1<<(i+3):0);
 if(state===undefined)state=511^mask(0)^mask(4)^mask(7);
 if(state===511){openMenu('play');return advance11(line)}
 board12('The sun cloth','Make every stitch gold. Pressing a stitch flips it and its neighbours above, below and beside it.'+(turn>=6?' Reopen to reset. Try the top left, centre and bottom middle.':''),3,i=>[state&(1<<i)?'✦':'◇',state&(1<<i),()=>weave12(line,state^mask(i),turn+1),'Flip stitch'])
}
function resetNell12(){
 festival11.nell.position.set(-1.85,0,12.2);festival11.trail=[];festival11.last=gameTime
}
function arrived12(){return festival11&&Math.hypot(festival11.nell.position.x-.25,festival11.nell.position.z-25.68)<3.45}
function nellTick12(g,on,i){
 const m=g.nell,q=m.position,p=player.position;
 m.setEnabled(on&&i>=17&&i<=24);if(!m.isEnabled())return;
 const dt=clamp(gameTime-(g.last??gameTime),0,.08);g.last=gameTime;
 if(i===17){if(!g.trail||g.trail.length)resetNell12();m.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);return}
 if(i>18){
  q.set(1.64,0,25.49);m.rotation.y=Math.PI;
  talkPose8(m,!!trip7?.party,false);return
 }
 const trail=g.trail??=[];let moving=false;
 if(screen==='play'&&!suspended&&!inWater()){
  const last=trail.at(-1)||q;
  if(trail.length<120&&V.Distance(last,p)>.23&&V.Distance(last,p)<4.5&&clearPath(last,p))trail.push(new V(p.x,0,p.z));
  if(trail.length&&(V.Distance(q,p)>.94||trail.length>6)){
   const v=trail[0].subtract(q),len=v.length();
   if(len<.12)trail.shift();
   else{
    q.addInPlace(v.scale(Math.min(1,dt*3.64/len)));
    m.rotation.y+=shortArc(Math.atan2(v.x,v.z)-m.rotation.y)*Math.min(1,dt*10);moving=true
   }
  }
 }
 talkPose8(m,false,moving)
}
