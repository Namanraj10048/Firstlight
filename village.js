// Each completed interaction moves exactly one step. Save before starting the tour.
const errands=[
 ['village','Read Pip’s notices','Meet Pip beside Buttercup to hear what the village needs.',0],
 ['terms','Set a fair price','Ask Martha under the market awning about a standing order.',6],
 ['herbs','Visit Elias','Find Elias by the berries. He needs a hand with the soup herbs.',5],
 ['hang','Hang the thyme','Use the hooks left of the blue cottage door to keep the thyme dry.',8],
 ['wick','Collect the wicks','Pick up Pip’s spool at the golden reel opposite Martha’s stall.',9],
 ['lamps','Bring the spool to Pip','Return to Pip by the cow to mend the lanterns together.',0],
 ['meeting','Attend the meeting','Talk to Pip again to join the village meeting at the farm.',0],
 ['builder','Meet Rowan','Find the carpenter in a red cap across the lane from Martha.',10],
 ['rack','Build the drying rack','Fit Rowan’s kit to the hooks left of the cottage door.',8],
 ['trail','Open the east gate','Follow the market lane past Martha. Use the blue gate to see the outskirts.',11],
 ['willow','Gather willow','Go east through the gate to the golden bundle by the stream.',12],
 ['deliver','Take the rods to Rowan','Return west to the carpenter opposite the market stall.',10],
 ['preparations','Check the arch','Talk to Rowan at the workbench across from Martha. The first joint has split.',10]
];
const villagePoints=[
 ['Herb hooks',-3.65,-3.14,1.48,'Inspect herb hooks'],
 ['Wick basket',7.94,7.52,1.55,'Collect lamp wicks'],
 ['Rowan',10,7.88,1.95,'Talk to Rowan'],
 ['East gate',12.78,5.32,1.45,'Open east gate'],
 ['Willow',19.1,5.32,1.58,'Gather willow']
];
function validVillage(f){
 return Number.isInteger(f.stage)&&f.stage>=0&&f.stage<errands.length&&
 (!f.stage||!!f.gift)&&(f.stage<2?f.deal==='':['share','premium'].includes(f.deal))
}
function villageNotes(){
 const n=farm.stage;
 return [n>=12&&'Rowan has the willow for our Firstlight arches.',
 n>=11&&'I collected fallen rods at Willow Bend.',
 n>=10&&'The path to Willow Bend is open.',
 n>=9&&'My drying rack saves a packet of seed at every harvest.',
 n>=8&&'Rowan gave me a rack kit and the gate key.',
 n>=7&&'At the meeting I promised to find flexible wood for the arches.',
 n>=6&&'Pip and I rewicked the lamps.',n===5&&'I have Pip’s spool.',
 n>=4&&'I hung the thyme out of the rain.',
 n>=2&&(farm.deal==='share'?'I kept roots affordable. Martha sells me seed for one coin.':'I negotiated five coins per root. Martha reserved my harvest.'),
 n>=1&&'I took two notices from Pip.'].filter(Boolean)
}
function advance(name,line){
 farm.stage++;refreshVillage();task();
 sound.step(.55);say(name,line)
}
function villageTalk(i){
 if(farm.stage>=12)return finaleTalk(i);
 const n=farm.stage;
 if(i===10&&n!==7&&n!==11){
  say('Rowan',n===12?'Those rods bent without a single split. Come back when it’s time to raise the arches.':n>7?'Use the kit at your cottage, then take the blue gate east. Look for the cut rods under the willow.':'I’m Rowan. I make the things that keep a village standing. Today it’s a stool with one very short leg.');return true
 }
 if(i===5&&n>=4){
  say('Elias',n>=9?'That rack of yours dries seed as well as thyme. Save a packet each time you lift a crop.':'The thyme is dry already. I could smell it all the way down the lane. Thank you.');return true
 }
 if(i===0&&n>0&&errands[n][3]!==0){
  say('Pip',(n>=6?'All our lamps are burning bright. ':'')+errands[n][2]);return true
 }
 if(i!==errands[n][3])return false;
 switch(n){
 case 0:advance('Pip  ·  Two notices',(farm.gift==='root'?'Your turnip made the soup sweet.':'Elias saved me the heel of your loaf!')+' He needs a dry spot for thyme, and my lamps need fresh wicks. First, Martha wants to agree a price for the Gathering.');break;
 case 1:{
  const agree=deal=>{
   farm.deal=deal;hintLife('Martha’s letter · Western Market is ready on your map (G).')
   if(deal==='share')farm.trust++;
   advance('Martha',deal==='share'?'Four coins keeps soup on every table. I’ll save you seed at one coin a packet. Elias is waiting by the berries.':'Five coins for a steady supply. You’ve earned it. I’ll keep the best roots for the Gathering. Go see Elias.')
  };
  panel('EAST MARKET   /   STANDING ORDER','What’s fair?',(farm.trust>1?'You’ve brought me good harvests before. ':'I remember your first sale. ')+'Choose our terms for future trades.',[
   ['Keep roots at 4 · Seed costs 1',()=>agree('share'),'share'],
   ['Ask 5 per root · Seed costs 2',()=>agree('premium'),'premium'],
   ['Trade without deciding',trade,'later']]);break
 }
 case 2:advance('Elias  ·  A little thyme','Rain’s coming and the kitchen’s full of steam. Here, hang this bunch on the hooks left of your cottage door. Then fetch Pip’s wick spool across from the market.');break;
 case 3:advance('Under the eaves','You tie the thyme stems with kitchen string. The leaves rustle under the dry eaves. Pip’s spool is in the basket across from Martha.');break;
 case 4:advance('The wick basket','You wind the loose cotton onto the reel. Try the market lamp first. Test the rest along the lane on the way to Pip.');break;
 case 5:advance('Pip  ·  A steady flame','Hold that end! There. Now we need to call the meeting. Come learn the shutter signal with me.');break;
 case 6:panel('MARIGOLD FARM   /   VILLAGE MEETING','A crack in the arch','Elias lays a split timber across the table. “Too stiff for a bend.” Martha nods. “'+(farm.deal==='share'?'We’ve enough in the soup fund for cord.':'I’ll trade a basket of your roots for cord.')+' But we need flexible wood.” Pip looks at you.',[
  ['I’ll find wood for the arches',()=>advance('Pip  ·  Growing Roots','Rowan knows the old willow path. Look for a red cap across the lane from Martha. Tell Rowan about the thyme, too!'),'pledge']]);break;
 case 7:advance('Rowan  ·  The carpenter','Willow bends even when it’s green. Here’s my gate key and a rack kit. Fit it to your herb hooks first. You’ll need a place to season the rods.');break;
 case 8:advance('Marigold Farm  ·  Drying rack','The pegs slide home. From now on you can dry an extra seed packet with every harvest if there’s room. Take Rowan’s key to the blue gate east of Martha.');break;
 case 9:startTour();break;
 case 10:advance('Willow Bend  ·  Willow rods','You gather the fallen rods, leaving the new shoots to grow. On your way to Rowan, mark the trail just beyond the gate.');break;
 case 11:advance('Rowan  ·  A Place Among Them','See how the tips meet? That’s our first arch. I’ll soak the rods tonight. Tomorrow we’ll need the whole village to lift it.');break;
 default:return false
 }
 return true
}
let tourTime=0,tourLast=0;
function startTour(){
 save();
 openMenu('tour');by('hud').hidden=true;by('tour').hidden=false;tourTime=0;tourLast=performance.now();pad.clear();ptr.clear()
}
function endTour(){
 if(screen!=='tour')return;
 by('tour').hidden=true;openMenu('play');advance('Willow Bend','The gate swings open. Look for Rowan’s leaf mark at the first lamp on the left beyond the gate.')
}
by('skipTour').onclick=endTour;
window.addEventListener('keydown',e=>{
 if(screen!=='tour')return;
 e.stopImmediatePropagation();
 if(['Escape','Space','KeyE','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)endTour()}
},true);
function flyover(){
 const now=performance.now();if(!suspended)tourTime+=Math.min(.5,(now-tourLast)/1000);tourLast=now;
 const t=smoothWeight(tourTime/12);
 camera.position.set(22.6+14*t,3.15+3.2*Math.sin(Math.PI*t),15.8+1.5*t);
 camera.setTarget(new V(26+12*t,.84,10.64));
 if(tourTime>=12)endTour()
}

// Keep the old meadow canopy off the new lane.
for(const t of planting.DistantTree)if(t[0]>8&&t[0]<23&&t[2]>2&&t[2]<14)t[2]=t[2]>6?15:.2;
let villageMeshes;
function refreshVillage(){
 const n=farm.stage;
 arrangeMarket();refreshKeepsakes();
 for(const [mesh,from,to] of villageMeshes)mesh.setEnabled(n>=from&&n<to)
}
function buildVillage(){
 // Move whole connected pieces of the original distant hedges beyond the new map.
 const vale=lib.Vale.meshes[0],vertices=vale.getVerticesData("position").slice();
 const indices=vale.getIndices(),parent=Array.from({length:vertices.length/3},(_,i)=>i);
 function group(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 for(let j=0;j<indices.length;j+=3){
  const a=group(indices[j]);parent[group(indices[j+1])]=a;parent[group(indices[j+2])]=a
 }
 const offsets=new Map(),original=vertices.slice();
 for(let i=0;i<parent.length;i++){
  const k=group(i),x=vertices[i*3],z=vertices[i*3+2];
  if(x>6&&x<28&&z>-6&&z<17){
   if(z>7&&x<15)offsets.set(k,[0,10]);
   else if(x>11&&z<13)offsets.set(k,[13,0])
  }
 }
 for(let i=0;i<parent.length;i++){
  const k=group(i),off=offsets.get(k)||[0,0];
  vertices[i*3]+=off[0]*2+original[k*3];
  vertices[i*3+2]+=off[1]*2+original[k*3+2]
 }
 vale.setVerticesData("position",vertices);vale.refreshBoundingInfo();
 villageMeshes=[];
 function prop(name,from,to,draw){
  const w=placedWorkshop();
  if(name==='Thyme'||name==='Seed dryer')w.anchor(-3.65,-2.64);
  if(name==='Blue gate')w.anchor(12.85,5.32);
  if(name==='Cotton reel')w.anchor(7.94,7.52);
  if(name==='Willow cuttings')w.anchor(19.1,5.32);
  draw(w);const mesh=w.finish(name);
  villageMeshes.push([mesh,from,to]);return mesh
 }
 prop('East path',0,99,({anchor,box,disc,ball,flowers,oak,edge,pine,blue,gold,cream,timber})=>{
  anchor(12.85,5.32);
  for(const z of [4.12,6.52]){
   box(12.85,0,z,.2,1.54,.2,blue);ball(12.85,1.51,z,.25,.25,.25,gold);
   flowers(13.18,0,z);
   for(let i=0;i<4;i++){
    box(13.5+i*.87,0,z,.11,.72,.11,oak);
    box(13.1+i*.87,.47,z,.88,.12,.09,edge)
   }
  }
  for(let i=4;i<8;i++)for(const z of [4.12,6.52]){
   box(13.5+i*.87,0,z,.11,.72,.11,oak);
   box(13.1+i*.87,.47,z,.88,.12,.09,edge)
  }
  anchor(19.1,5.32);
  // Water, bank stones, reeds and a coppiced willow.
  for(let i=0;i<26;i++){
   const z=-2+i*.59,x=21.9+.45*Math.sin(i*.43);
   box(x,.01,z,2.78,.024,.64,i%2?'54aca4':'56aea8');
   box(x+.76*Math.sin(i),.042,z,.38,.008,.037,'b0e6cb');
   ball(x-1.46,0,z,.45,.22+.14*Math.cos(i),.59,i%2?'ad9273':'938c71');
   for(let j=0;j<4;j++)disc(x-1.5+.09*j,0,z+.08*j,.04,.32+.24*Math.sin(i+j),.04,pine)
  }
  disc(18.8,0,2.58,.68,3.5,.62,timber);
  for(let i=0;i<13;i++){
   const a=i*2.4,x=18.8+1.05*Math.sin(a),z=2.58+1.04*Math.cos(a);
   ball(x,2.84+.35*Math.sin(i),z,2.27,1.94,2.16,['699738','87aa38','487b42'][i%3]);
   for(let j=0;j<4;j++){
    const h=1.33+1.15*Math.sin(i+j)**2;
    ball(x+.84*Math.sin(a+j*.12),3.56-h,z+.84*Math.cos(a+j*.12),.22,h,.24,j%2?'80a947':'659743')
   }
  }
  for(let i=0;i<26;i++){
   const x=7.45+i*.48,z=(i%2?7.85:2.83)+.27*Math.sin(3*i);
   ball(x,0,z,.83,.36+.35*Math.cos(i)**2,.82,i%2?'57813a':'7fa23f');
   for(let j=0;j<3;j++)ball(x+.14*j,.4+.16*Math.sin(i+j),z-.23,.12,.13,.13,j?cream:gold)
  }
  anchor(10,7.88);
  for(let i=0;i<3;i++)box(11.58,.12+i*.14,7.9,1.5,.13,.61,oak);
  for(let x of [9.31,10.69])box(x,0,7.48,.12,.7,.42,timber);
  box(10,.64,7.48,1.76,.12,.49,edge);
  box(10.42,.76,7.46,.48,.044,.08,timber);box(10.6,.76,7.46,.14,.13,.31,'555561');
  anchor(-3.65,-2.64);
  box(-3.65,.92,-3.14,1.33,.11,.1,oak);
  for(let x of [-4.2,-3.1])box(x,0,-3.14,.09,1.11,.11,timber)
 });
 prop('Blue gate',0,10,({box,blue,gold})=>{
  for(let i=0;i<9;i++)box(12.86,.1,4.32+i*.25,.095,.92,.2,blue);
  for(let y of [.27,.8])box(12.8,y,5.32,.08,.1,2.18,gold)
 });
 prop('Thyme',4,99,({ball,box,pine,gold})=>{
  for(let i=0;i<4;i++){
   ball(-4+i*.23,.57,-3.04,.15,.43,.16,pine);box(-4+i*.23,.92,-3.04,.09,.12,.11,gold)
  }
 });
 prop('Seed dryer',9,99,({box,disc,red,edge,gold})=>{
  for(let x of [-4.28,-3.02])box(x,0,-3.18,.11,1.45,.11,edge);
  for(let i=0;i<7;i++)box(-4.31+i*.22,1.43,-3.14,.22,.09,.71,i%2?red:'ffe2a5');
  box(-3.65,.5,-3,1.45,.09,.48,edge);
  for(let i=0;i<8;i++)disc(-4.21+i*.16,.59,-2.86,.11,.1,.11,gold)
 });
 prop('Cotton reel',1,5,({box,disc,oak,gold,cream})=>{
  box(7.94,0,7.62,.78,.58,.63,oak);
  disc(7.94,.58,7.62,.4,.52,.4,cream);
  for(let y of [.58,1.06])disc(7.94,y,7.62,.54,.08,.54,gold)
 });
 prop('Willow cuttings',0,11,({box,disc,blue,gold})=>{
  for(let i=0;i<10;i++)box(19.1+.15*Math.cos(i*2.4),0,5.32+.15*Math.sin(i*2.4),.056,1.05+.3*Math.sin(i),.06,gold);
  for(let y of [.21,.64])disc(19.1,y,5.32,.42,.1,.42,blue)
 });
 makeRowan();makeMeeting();buildGathering(prop);refreshVillage()
}
function makeRowan(){
 const root=new B.TransformNode('Rowan',scene);setPose(root,[20,0,15.76,Math.PI,1]);
 villageMeshes.push([root,7,99]);
 const skin='bd704c',hair='572e2b';
 function part(name,x,y,z,draw){
  const w=workshop();draw(w);const m=w.finish(name);m.parent=root;m.position.set(x,y,z);return m
 }
 part('Joiner',0,0,0,({ball,disc,box,pine,cream,oak,dark,gold})=>{
  for(const s of [-1,1]){
   disc(.13*s,.12,0,.22,.52,.24,dark);ball(.13*s,0,.045,.25,.21,.38,hair);
   ball(.28*s,.77,0,.224,.38,.24,cream);ball(.31*s,.65,.035,.17,.23,.2,skin);
   box(.14*s,.84,.174,.055,.28,.047,oak);ball(.14*s,.94,.21,.04,.04,.03,gold)
  }
  ball(0,.48,0,.62,.7,.45,pine);box(0,.52,.193,.42,.41,.079,oak);
  box(0,.65,.24,.27,.12,.032,hair);box(.08,.75,.24,.035,.11,.03,gold);
  ball(-.3,.64,.14,.16,.17,.2,skin);disc(0,1,0,.25,.24,.25,skin)
 });
 const head=part('Rowan head',0,1.15,0,({ball,disc,cream,red,dark,gold})=>{
  ball(0,.02,-.05,.68,.68,.62,hair);ball(0,0,.04,.63,.59,.61,skin);
  for(let s of [-1,1]){
   ball(.31*s,.18,.02,.12,.15,.11,skin);
   ball(.125*s,.245,.313,.103,.114,.056,cream);ball(.125*s,.25,.339,.063,.095,.035,dark);
   ball(.125*s-.01,.31,.356,.018,.02,.012,cream);ball(.128*s,.378,.312,.13,.034,.032,hair);
   ball(.058*s,.15,.352,.153,.064,.062,hair)
  }
  ball(0,.191,.337,.12,.088,.099,skin);ball(0,.112,.315,.09,.026,.026,dark);
  ball(0,.402,-.014,.74,.36,.71,red);disc(0,.444,.115,.74,.062,.69,'9a3228');
  ball(0,.736,0,.1,.057,.1,gold)
 });
 const arm=part('Rowan forearm',.31,.785,.041,({disc,ball})=>{
  disc(0,-.245,0,.15,.27,.16,skin);ball(0,-.32,0,.19,.18,.2,skin)
 });
 speakers.set(10,{root,neck:head,pace:1.03,home:Math.PI,time:0,blend:0,
  gesture:(w,beat)=>{arm.rotation.x=-w*(1.54+.38*beat);arm.rotation.z=.18*w}})
}

let meetingActive=false,meetingTable;
const seats=[[0,0,3.81,0],[5,-1.17,4.02,.62],[6,1.17,4.02,-.62]];
function makeMeeting(){
 const w=workshop();
 w.box(0,.73,4.59,2.12,.1,.75,w.oak);
 for(const x of [-.88,.88]){
  w.box(x,0,4.59,.13,.74,.58,w.timber);
  w.disc(x,.83,4.6,.17,.29,.17,w.gold);
  for(const y of [.83,1.11])w.disc(x,y,4.6,.22,.045,.22,w.pine)
 }
 for(const side of [-1,1])w.solid(.34*side,.84,4.61,.62,.085,.15,w.edge,.05,false,side*.24);
 meetingTable=w.finish('Meeting table');meetingTable.position.z=4;meetingTable.setEnabled(false)
}
// Borrow the cast only while the meeting is open. Their map positions never enter saves.
function stageMeeting(){
 const on=screen==='counter'&&!!by('pledge');
 if(!meetingActive&&!on)return;
 if(meetingActive!==on){
  meetingTable.setEnabled(on);player.setEnabled(!on);meetingActive=on
 }
 for(const [id,x,z,a] of seats){
  const s=speakers.get(id),r=s.root;
  if(on){
   r.position.set(x,0,z+4);r.rotation.y=a
  }else{
   r.position.set(points[id][1],0,points[id][2]);
   r.rotation.y=id===speakerId?Math.atan2(player.position.x-r.position.x,player.position.z-r.position.z):s.home
  }
 }
}
