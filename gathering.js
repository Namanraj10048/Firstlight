// The market keeps its everyday services through the final two chapters.
const finaleDefaults=()=>({route:'',guests:0,finished:false});
const festivalCast=[0,5,6,10];
const marketVisits=[
 ['Pip','by the flowers west of the stall'],
 ['Elias','east of the stall, near the gate'],
 ['Martha','under the striped awning'],
 ['Rowan','at the workbench opposite Martha']
];
const visiting={0:[16.46,8.41,.54],5:[23.55,8.41,-.54]};
const atFestival=stage=>stage===17||stage===18;
const routes={
 braid:[
  ['Ask Elias for help','Go to the berry patch. Elias knows how to bind a joint without splitting the wood.',5],
  ['Braid the binding','Use the drying rack by the cottage fence. Twist the strips while they’re damp.',8]
 ],
 crew:[
  ['Arrange the ropes','Meet Martha at the stall. Ask her to lend the market’s cart ropes.',6],
  ['Gather the crew','Bring the ropes to Pip by Buttercup. Pip can get everyone pulling together.',0]
 ]
};

errands.push(
 ['support','Find support','',5],['binding','Prepare the lift','',8],
 ['raise','Raise the arch','Use the blue gate between the market and Willow Bend to lift the arch.',11],
 ['invite','Collect your invitation','Speak to Rowan by the market workbench when you’re ready for Gathering day.',10],
 ['greetings','Meet the village','',0],
 ['supper','Take your place','Use the long table in the market square to begin the Firstlight Gathering.',13],
 ['homecoming','Story complete','Marigold Farm is home. Grow another crop, trade, visit your neighbours or walk to Willow Bend. Your story continues.',0]
);
villagePoints.push(['Long table',10,6,2.75,'Join the Gathering']);
function currentErrand(f=farm){
 const n=f.stage,base=errands[n];
 if(n===13||n===14)return [base[0],...routes[f.route][n-13]];
 if(n===17){
  const pending=festivalCast.filter((id,i)=>!(f.guests&(1<<i)));
  const [name,where]=marketVisits[festivalCast.indexOf(pending[0])];
  return [base[0],'Greet the village  ·  '+(4-pending.length)+'/4','Talk to everyone in any order. Find '+name+' '+where+'.',pending[0]]
 }
 return base
}
function validFinale(f){
 return (f.stage<13?f.route==='':['braid','crew'].includes(f.route))&&
  (f.stage<17?f.guests===0:f.stage===17?f.guests<15:f.guests===15)&&f.finished===(f.stage===19)
}
function legacyNotes(){
 const n=farm.stage,braid=farm.route==='braid';
 return [
  farm.finished&&'My first Gathering • They kept a place for me. Next spring, I’ll set a place for someone new.',
  farm.finished&&'The Firstlight lantern now hangs by my blue door.',
  ...marketVisits.map(([name],i)=>farm.guests&(1<<i)?'Shared Gathering day with '+name+'.':''),
  n>=17&&'Rowan invited me to the Firstlight Gathering.',
  n>=16&&(braid?'My willow braid held the arch together.':'Our crew raised the arch in one lift.'),
  n>=13&&(braid?'I chose to mend the joint by hand.':'I chose to bring the village together for the lift.')
 ].filter(Boolean)
}
function welcomeLine(i){
 const hand=farm.route==='braid',shared=farm.deal==='share',soup=farm.gift==='root';
 if(i===0)return hand?'I’ve been telling everyone to look up. See those three strands? I knew whose hands made them before Rowan told me.':'I lost my voice shouting “Pull!” Then I heard you counting and the whole row found the rhythm. Even Clover joined in.';
 if(i===5)return soup?'That first turnip was no bigger than my fist. I kept its greens for seed. Now every bowl on that table has a little of your garden in it.':'You bought the loaf we shared with our first pot of soup. I’ve baked one for tonight and saved you the warm end.';
 if(i===6)return shared?'You left the price at four. That meant I could put a packet of seed at every place. Look at the little paper bags!':'You asked for five coins, and you kept the stall supplied. I told everyone at the stall who grew their supper. They’re all asking for Marigold Farm turnips.';
 return hand?'My father taught me to hide a repair. I left yours in plain sight. It’s the strongest part of the whole arch.':'I can still hear the mallets going quiet when the frame stood up. I’ve never built anything with quite so many hands.'
}
function festivalTime(hour){
 const time=clock.read().fraction*24;
 clock.skipHours((hour-time+24)%24);refreshDay();showCrop()
}
function finaleTalk(i){
 const n=farm.stage,hand=farm.route==='braid';
 if(n===12&&i===10){
  const choose=route=>{
   farm.route=route;
   advance('Rowan  ·  The split joint',route==='braid'?'Good. Ask Elias how he ties the fruit trees in a gale. We need a binding that gives a little.':'Then we lift both ends together. Ask Martha for her long cart ropes. Pip will know who can lend a hand.')
  };
  panel('A PLACE AMONG THEM   /   THE EAST GATE','One more pair of hands','Rowan turns the willow over. “The wood bends beautifully, but the joint split when I lifted it. We can bind the crack or raise both sides together. What do you think?”',[
   ['Make a willow braid',()=>choose('braid'),'braid'],['Organise a lifting crew',()=>choose('crew'),'crew']]);return true
 }
 if(n===13&&i===currentErrand()[3]){
  if(hand)advance('Elias  ·  A gardener’s knot',(farm.gift==='root'?'Remember the turnip you gave me?':'Remember the loaf you brought?')+' I saved the tying string. Use it to start three strips of willow. Cross the outside strips over the middle at your drying rack.');
  else advance('Martha  ·  Two coils',(farm.deal==='share'?'You kept the soup affordable. I can spare both ropes.':'Your deliveries filled the cart. It’s empty now, so the ropes are yours.')+' Take them to Pip. I’ll close up early and help.');
  return true
 }
 if(n===14&&i===currentErrand()[3]){
  if(hand)advance('Marigold Farm  ·  A three-strand braid','Left over centre. Right over centre. The rack holds the wet strips steady as you pull. The braid springs back when you bend it. Gather marigolds by the sweetcorn before the lift.');
  else advance('Pip  ·  All together','Martha and I will take one rope. Elias and Rowan can take the other. You call the lift at the blue gate. Bring marigolds from the corn bed for the gate.');
  return true
 }
 if(n===15&&i===11){
  panel('THE EAST GATE   /   FINAL PREPARATIONS',hand?'Bind the joint':'On the count of three',hand?'The split opens as the frame tilts. Thread the braid around both ends and pull the knot snug.':'Pip passes the ropes along the two lines. Martha digs in her heels. The whole lane waits for your signal.',[
   [hand?'Fasten the braid and lift':'Call the lift',startLift,'lift']]);return true
 }
 if(n===16&&i===10){
  panel('A LETTER FROM THE VILLAGE','A place at our table',(hand?'“To the hands that bound our willow,”':'“To the neighbour who brought us together,”')+' Rowan reads. “Will you join us at the Firstlight Gathering?” The invitation bears four signatures and a muddy hoofprint.',[
   ['Go to Gathering day',()=>{festivalTime(16.5);advance('Rowan  ·  Your Own Story','You’re just in time. Pip and Elias have joined us by the stall. Say hello to everyone, then find your place at the long table.')},'acceptInvite']]);return true
 }
 const guest=festivalCast.indexOf(i);
 if(atFestival(n)&&guest>=0&&!(farm.guests&(1<<guest))){
  farm.guests|=1<<guest;
  if(farm.guests===15)farm.stage=18;
  say(points[i][0]+'  ·  Firstlight',welcomeLine(i)+(farm.guests===15?' Everyone’s here. Bring a flame from your porch to light our table.':''));return true
 }
 if(n===18&&i===13){
  panel('FIRSTLIGHT   /   THE LONG TABLE','The last empty chair','A place card reads “Marigold Farm”. At sunset the village will light the arch together.',[
   ['Sit down for supper',startFeast,'sit']]);return true
 }
 if(i===6||guest<0)return false;
 if(farm.finished){
  say(points[i][0],i===0?'Keep that lantern by your door. The next person to arrive will know where to knock.':i===5?'Shall we try a second pot of soup? I’ll bring the thyme this time.':'I checked the arch this morning. Still standing. I think it’ll see us through a good many Gatherings.','idle');return true
 }
 say(points[i][0],atFestival(n)?welcomeLine(i):currentErrand()[2]);return true
}

// Market set dressing is batched by visibility so free play never duplicates props.
let willowArch,festoonGlow,homeGlow;
function buildGathering(prop){
 willowArch=prop('Willow crown',16,99,({ball,disc,oak,pine,edge,red,gold})=>{
  for(let j=0;j<=56;j++){
   const t=Math.PI*j/56,y=1.27*Math.sin(t),z=1.19*Math.cos(t);
   ball(0,y-.064,z,.14,.14,.15,j%3?oak:edge);
   ball(.068,y+.025,z,.1,.12,.1,pine);
   if(j%4===0){
    ball(-.075,y+.013,z,.13,.13,.14,j%8?red:gold);
    ball(-.14,y+.054,z,.056,.056,.057,gold)
   }
  }
  for(const z of [-1.18,1.18])for(let j=0;j<3;j++)disc(0,j*.07-.06,z,.28,.055,.28,gold)
 });
 willowArch.position.set(25.7,1.44,10.64);
 prop('Harvest tables',17,19,({box,disc,ball,solid,flowers,pot,oak,edge,pine,cream,red,gold,blue,timber})=>{
  for(const x of [17.95,22.05])for(const z of [11.72,12.28])box(x,0,z,.13,.76,.13,timber);
  // Bench and individual curved-back place settings behind the harvest table.
  for(const x of [17.98,19.04,20,21.03,22.16]){
   box(x,.402,11.17,.72,.08,.52,timber);
   for(const side of [-1,1]){
    box(x+.265*side,0,11.34,.06,.43,.06,timber);
    box(x+.265*side,0,10.96,.06,1.07,.06,timber)
   }
   box(x,.84,10.96,.61,.17,.057,oak);
   box(x,.482,11.17,.64,.042,.45,pine)
  }
  box(20,.7,12,4.64,.12,1.06,oak);
  box(20,.82,12,4.7,.035,.99,cream);
  box(20,.85,12,4.75,.02,.39,red);
  for(let i=0;i<21;i++){
   const x=17.8+i*.22;
   box(x,.65,12.49,.222,.21,.025,cream);
   box(x,.66,12.51,.222,.04,.023,red);
   ball(x,.6,12.515,.061,.07,.06,gold)
  }
  for(let i=-2;i<=2;i++){
   const x=20+i*.9;
   disc(x,.857,12.23,.39,.027,.39,pine);
   solid(x,.88,12.23,.34,.14,.34,i%2?gold:blue,[[0,.52],[.85,1],[1,.98]],true);
   disc(x,1.014,12.23,.3,.01,.3,'db7130');
   for(let j=0;j<3;j++)ball(x-.07+j*.065,1.018,12.21+(j%2)*.05,.047,.024,.041,pine);
   ball(x-.25,.869,12.03,.22,.14,.14,'dc8734');
   box(x+.28,.86,12.21,.16,.03,.2,cream);
   // Keep the centre of each place clear for faces and gesturing hands.
   solid(x+.27,.86,11.87,.137,.14,.137,i%2?pine:blue,[[0,.81],[.82,1],[1,.98]],true);
   disc(x+.27,1.001,11.87,.127,.006,.127,'8f4925')
  }
  for(const x of [18.48,21.57])flowers(x,.85,11.78);
  for(const x of [15.05,24.61])for(const z of [5.18,15.94]){
   box(x,0,z,.9,.55,.66,oak);flowers(x,.55,z);
   for(let i=0;i<3;i++)ball(x-.26+i*.23,.56,z+.21,.19,.2,.2,i%2?gold:red)
  }
 });
 prop('Ribbon lanes',17,19,({box,solid,disc,timber,red,cream,gold,pine})=>{
  for(let z of [7.64,13.77]){
   for(let x of [15.12,24.74])disc(x,0,z,.105,3.8,.105,timber);
   for(let i=0;i<31;i++){
    const x=15.27+i*.31,y=3.78-.63*Math.sin(i*Math.PI/30);
    box(x,y,z,.32,.032,.03,timber);
    if(i%3!==1)solid(x,y-.34,z,.27,.35,.025,[red,pine,gold,cream][i%4],[[0,.015],[1,1]])
   }
  }
 });
 festoonGlow=prop('Market lanterns',17,19,({ball,disc})=>{
  for(const z of [7.64,13.77])for(let i=1;i<31;i+=3){
   const x=15.27+i*.31,y=3.78-.63*Math.sin(i*Math.PI/30);
   disc(x,y-.22,z,.014,.22,.014,'f9be63');
   ball(x,y-.47,z,.26,.33,.26,i%2?'ffd374':'ff9161')
  }
 });
 prop('Keepsake bracket',19,99,({box,disc,timber})=>{
  box(-3.06,2.24,-9.45,.09,.11,.67,timber);
  for(const y of [1.71,2.12])disc(-3.06,y,-9.15,.36,.078,.36,timber)
 });
 homeGlow=prop('Firstlight lantern',19,99,({ball})=>ball(-3.06,1.76,-9.15,.31,.4,.31,'ffbd55'));
 for(const mesh of [festoonGlow,homeGlow]){
  const mat=new B.StandardMaterial(mesh.name,scene);
  mat.disableLighting=true;mat.emissiveColor=new B.Color3(1,.94,.83);mesh.material=mat
 }
}
function arrangeMarket(){
 const on=atFestival(farm.stage);
 for(const id of [0,5]){
  if(visitingHost?.root===lib[points[id][0]].root)continue;
  const resident=towns.find(n=>n.id===id);
  if(!on&&resident?.last36&&!atFestival(resident.stage36))continue;
  const [x,z,a]=on?visiting[id]:planting[points[id][0]][0].filter((_,i)=>i!==1);
  const root=lib[points[id][0]].root;
  points[id][1]=root.position.x=x;points[id][2]=root.position.z=z;
  const actor=speakers.get(id);
  if(actor){actor.home=a;root.rotation.y=a}
 }
 if(willowArch)willowArch.rotation.z=0;
 if(homeGlow)homeGlow.position.setAll(0)
}
function marketBlock(x,z){
 if(Math.abs(x-20)<2.67&&Math.abs(z-12)<.87)return true;
 for(const [u,v] of Object.values(visiting))if(Math.hypot(x-u,z-v)<.8)return true;
 for(const u of [15.12,24.74])for(const v of [7.64,13.77])if(Math.hypot(x-u,z-v)<.38)return true;
 for(const u of [15.05,24.61])for(const v of [5.18,15.94])if(Math.abs(x-u)<.76&&Math.abs(z-v)<.64)return true;
 return false
}

let sceneStart=0,supperPage=0,returnPose;
function showEvent(title,body,label){
 by('eventTitle').textContent=title;by('eventLine').textContent=body;
 by('eventNext').textContent=label;by('eventNext').disabled=true;
 by('eventCard').hidden=false;sceneStart=performance.now()
}
function beginEvent(name){
 save();speakerId=-1;walk(0);openMenu(name);by('hud').hidden=true;
 returnPose=[player.position.clone(),player.rotation.y];
 lastShot=transition=null;shotKey=''
}
function startLift(){
 if(farm.stage!==15)return;
 beginEvent('raising');
 willowArch.setEnabled(true);willowArch.rotation.z=Math.PI/2;
 player.position.set(23.82,0,10.55);player.rotation.y=1.52;
 for(const [id,x,z] of [[0,24.36,9.1],[6,25.45,8.56],[5,25.54,12.78],[10,24.58,12.06]]){
  const r=speakers.get(id).root;
  r.position.set(x,0,z);r.rotation.y=Math.atan2(25.7-x,10.64-z)
 }
 showEvent('The last arch',farm.route==='braid'?'The braid stretches. The split closes. Together you lift the crown.':'“One, two, three!” The ropes draw tight and the two ends rise together.','Finish the lift')
}
function leaveEvent(){
 if(screen==='supper')seat52(false);
 by('eventCard').hidden=true;
 player.position.copyFrom(returnPose[0]);player.rotation.y=returnPose[1];returnPose=null;
 for(const id of festivalCast){
  const actor=speakers.get(id);
  actor.root.rotation.x=0;actor.gesture(0,0);actor.neck.rotation.setAll(0);actor.blend=actor.time=0;actor.root.position.set(points[id][1],0,points[id][2]);actor.root.rotation.y=actor.home
 }
 speakerId=-1;openMenu('play');look=goal.slice()
}
function finishLift(){
 if(screen!=='raising')return;
 leaveEvent();
 advance('East gate  ·  Ready for Firstlight',farm.route==='braid'?'The repair holds. Rowan ties the last marigold over your knot. There’s an envelope for you at the workbench.':'The village cheers as the crown settles on both posts. Rowan waves you over to the workbench with an envelope.')
}
const supperSeats=[[5,17.98,11.26,.43],[0,19.04,11.16,.25],[6,21.03,11.17,-.24],[10,22.16,11.24,-.44]];
let pan44=0,last44=0;
function startFeast(){
 if(farm.stage!==18)return;
 // Returning to the table after a reload must not advance another day.
 if(clock.read().fraction*24<18.4)festivalTime(18.4);
 beginEvent('supper');supperPage=0;pan44=0;last44=performance.now();
 player.position.set(20,0,11.21);player.rotation.y=0;seat52(true);
 for(const [id,x,z,a] of supperSeats){
  const actor=speakers.get(id),r=actor.root;actor.blend=actor.time=0;actor.gesture(0,0);r.position.set(x,0,z);r.rotation.y=a
 }
 nextToast()
}
function nextToast(){
 const hand=farm.route==='braid';
 const lines=[
  [0,'Pip  ·  The first light',(farm.dedication==='home'?'“To the people who made you welcome.” ':farm.dedication==='road'?'“To the next traveller.” ':'')+'Pip ties a '+ribbonName()+' bow beneath your bowl. “Same as your blue door. I kept this chair for whoever came down the lane. I hoped it’d be you.”','Pass the bowl'],
  [5,'Elias  ·  A second helping',farm.gift==='root'?'“You put the first root in our pot. Tonight we’ve got enough to feed the whole lane.” Elias fills your bowl to the brim.':'“The first time we ate together you bought the bread.” Elias breaks a warm loaf and gives you half. “Tonight it’s my turn.”','Raise a cup'],
  [6,'Martha  ·  Marigold Farm',farm.deal==='share'?'“To the grower who kept supper within reach of every family.” Martha taps her cup against yours.':'“To the grower who named a fair price and kept a promise.” Martha raises her cup. “To Marigold Farm!”','Light the lantern'],
  [10,'Rowan  ·  A light for home',(hand?'“Three strands, one strong binding.”':'“Two ropes, a dozen hands.”')+' Rowan passes you a small lantern. “Take this home. When the next traveller comes, they’ll know which door to try.”','Carry it home'],
  [-1,'Your Own Story  ·  Story complete',(farm.gift==='root'?'On your step, a twist of paper holds turnip seeds.':'On your step, the heel of a loaf is still warm.')+' A lantern glows at your blue door.'+(farm.dedication==='road'?' You turn it towards the road.':farm.dedication==='home'?' Four familiar names circle its base.':'')+' In the journal, beneath the names of your neighbours, you write one more line. “Next year, I’ll set the extra place.”','Continue in free play']
 ];
 const [id,title,line,label]=lines[supperPage];speakerId=id;
 if(supperPage===3){homeGlow.position.set(23.48,-.7,21.08);homeGlow.setEnabled(true)}
 showEvent(title,line,label)
}
function completeStory(){
 leaveEvent();farm.finished=true;farm.stage=19;
 refreshVillage();settle(-4,-8.37,0);task();prompt();save();
 openMenu('homecoming');by('hud').hidden=true
}
by('eventNext').onclick=()=>{
 if(screen==='raising')return finishLift();
 if(screen==='homecoming'){
  by('eventCard').hidden=true;openMenu('play');task();prompt();save();return
 }
 if(screen!=='supper')return;
 supperPage++;
 if(supperPage===4)completeStory();
 nextToast()
};
function eventCamera(){
 if(suspended)return;
 const t=(performance.now()-sceneStart)/1000;
 by('eventNext').disabled=t<.68;
 if(screen==='raising'){
  const a=smoothWeight(t/4.2);
  willowArch.rotation.z=(1-a)*Math.PI/2;
  camera.position.set(19.83+a,2.97,13.53+.66*a);
  camera.setTarget(new V(25.55,1.03,10.63));
  if(t>=5.4)finishLift()
 }else if(screen==='supper'){
  const now=performance.now(),dt=clamp((now-last44)/1000,0,.08);last44=now;
  const quiet=reduced.matches||ui34.quiet;
  const focus=speakers.get(speakerId)?.root.position.x??20;
  pan44+=((quiet?0:(focus-20)*.19)-pan44)*(1-Math.exp(-dt*5));
  const depth=Math.max(4.28,6.16*innerHeight/innerWidth);
  const lift52=clamp(by('eventCard').offsetHeight/innerHeight-.27,0,.24);
  camera.position.set(20+pan44,2.46,11.36+depth);
  camera.setTarget(new V(20+pan44,.86-lift52*depth*.72,11.36));
  for(const [id] of supperSeats){
   const actor=speakers.get(id),speaking=id===speakerId;
   actor.blend+=(Number(speaking)-actor.blend)*(1-Math.exp(-dt*6));
   const w=actor.blend,beat=Math.sin(t*4.5*actor.pace+id*.41);
   const watch=clamp((focus-actor.root.position.x)*.19,-.38,.38);
   const neck=actor.neck.rotation;
   neck.y+=((quiet?0:watch)-neck.y)*(1-Math.exp(-dt*5));
   neck.x=quiet?0:.045+.088*w*beat+.028*(1-w)*Math.sin(now*.002+id);
   neck.z=quiet?0:.026*Math.sin(now*.0026+id);
   // Keep props and folded sleeves on the speaker's side of the place setting.
   table52(id,actor,now);
   const wait=quiet?0:.06*(1-w)*(.5+.5*Math.sin(now*.002+id));
   actor.gesture(quiet?0:wait+w*(id===5?.39:id===10?.41:.54),beat*.72)
  }
 }else{
  camera.position.set(-3.1,1.89,-3.95-.43*smoothWeight(t/4));
  camera.setTarget(new V(-4,1,-9))
 }
}
