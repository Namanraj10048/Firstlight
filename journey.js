// Each chapter keeps the original story flags and adds a four-stop thread.
// The first column is the earliest base goal at which the stop becomes active.
const stops=[
 [5,14,'Gather sweetcorn','At the east bed, look for a ripe cob to share with the animals.','I picked a golden ear for Clover.'],
 [5,2,'Feed Clover','Scatter a few kernels beside the little hen.','Clover ate from my hand.'],
 [5,1,'Brush Buttercup','Bring the husks to Buttercup and brush the straw from her coat.','Buttercup let me brush her.'],
 [5,15,'Mark your doorstep','Find the lamp just left of your cottage door. Choose a ribbon for your farm.','I marked my first home.'],

 [10,16,'Pick soup greens','Visit the west garden beside the berries. Gather soft greens for Elias.','I found sorrel by the berries.'],
 [10,8,'Sort the herbs','Use the hooks along the fence to the left of the cottage.','I tied up the tough stems.'],
 [10,15,'Make the stock','A little pot is waiting under your porch lamp. Follow Elias’s recipe.','My first stock simmered on the porch.'],
 [10,0,'Find a taster','Bring Pip a spoonful before deciding what to give Elias.','Pip tasted my soup.'],

 [16,17,'Test the market lamp','Look for the lamp between the wick basket and the lane.','The market lamp is ready.'],
 [16,18,'Trim the lane wick','Head west to the lamp at the narrow pass in the lane.','I trimmed the lane wick.'],
 [16,19,'Signal the farm','Check the last lamp opposite the wooden turnip bed.','Our lights reach the farm.'],
 [17,0,'Learn the meeting call','Pip has a pattern to teach you before the meeting begins.','I called the village together.'],

 [21,20,'Read the trail','Walk through the gate to the first lamp on the left. Read the marks beneath it.','I found the path of the falling leaves.'],
 [21,21,'Inspect the bark','Check the next lamp on the left for a strip of fallen bark.','I found the silver bark.'],
 [21,22,'Test a branch','Near the last bend, use the sample tied to the lamp on your right.','I tested the willow for spring.'],
 [22,20,'Leave a trail sign','On your way back, tie a guide ribbon at the first lamp beyond the gate.','I marked the way for the next walker.'],

 [26,14,'Gather marigolds','Cut a handful of blooms at the edge of the sweetcorn.','I gathered flowers for the arch.'],
 [26,17,'Wind a garland','Use the flowers at the market lamp near the wick basket.','I threaded a chain of marigolds.'],
 [26,10,'Rehearse with Rowan','Return to the workbench and practise the repair before the lift.','We rehearsed the lift.'],
 [26,23,'Dress the gate','Fasten the garland at the lamp on the right as you face the gate.','My farm colours fly at the gate.'],

 [29,15,'Collect the first flame','Walk home to the lamp left of the cottage door. Bring its light to supper.','I took a spark from the porch.'],
 [29,1,'Visit Buttercup','Give the animals their share of the Gathering before you set out.','Even Clover had a feast.'],
 [29,18,'Pass on the flame','Carry your lantern to the lamp at the narrow part of the market lane.','I passed the flame along the lane.'],
 [29,0,'Make a dedication','Pip is among the flowers west of the stall. Choose who the first light is for.','I made my first dedication.']
];
function installStops(){
 points.push(['Sweetcorn',4.02,4.88,1.65],['Porch lamp',-5.68,-8.89,1.55],['Greens',-4.02,4.88,1.65],
  ...[14,12,9,20,22,23,19].map((i,k)=>[['Market lamp','Lane lamp','Farm lamp','Trail sign','Silver bark','Willow switch','Gate lamp'][k],...lampSites[i],1.85]))
}
const storyDefaults=()=>({stops:0,inherited:0,opened:0,ribbon:'',dedication:''});
function upgradeStory(f){
 // Grandfather completed objectives, including saves between the paired errands.
 Object.assign(f,storyDefaults(),{opened:chapter(f),stops:stops.filter(([at])=>at<goalIndex(f)).length});
 f.inherited=f.stops
}
function validStory(f){
 return f.inherited<=f.stops&&f.opened<=chapter(f)&&f.stops<=stops.length&&
  f.stops>=stops.filter(([at])=>at<goalIndex(f)).length&&((f.ownWay&(1<<chapter(f)))&&f.stops===4*chapter(f)||!f.stops||stops[f.stops-1][0]<=goalIndex(f)||chapter(f)===2&&f.stops<=8&&f.sales)&&
  ['','gold','red'].includes(f.ribbon)&&['','home','road'].includes(f.dedication)
}
function activeStop(f=farm){
 const next=stops[f.stops];
 return next&&next[0]===goalIndex(f)?next:null
}
function objective(f=farm){
 const stop=activeStop(f);
 return stop?['stop'+f.stops,stop[2],stop[3],stop[1]]:f.gift?currentErrand(f):arrival[goalIndex(f)]
}
// Small, persistent changes mark the places the player has visited.
const keepsakes=[];
function buildKeepsakes(){
 function add(name,draw,visible){
  const w=workshop();draw(w);
  const mesh=w.finish(name);keepsakes.push([mesh,visible]);return mesh
 }
 // The ribbon and shared dish use the original save choices, even after reload.
 for(const gift of ['root','bread'])add('Serving platter · '+gift,w=>{
  const x=19.59,z=11.95;
  w.disc(x,.867,z,.61,.04,.42,w.blue);w.disc(x,.903,z,.565,.018,.385,w.cream);
  if(gift==='root'){
   for(const [u,v] of [[-.129,.013],[.079,-.05],[.025,.069]]){
    w.solid(x+u,.916,z+v,.182,.142,.17,'fff0c6',[[0,.38],[.44,1],[.8,.94],[1,.7]],true);
    w.disc(x+u,1.045,z+v,.134,.022,.12,'bf5974');
    for(let j=-1;j<=1;j++)w.blade(x+u,1.06,z+v,j*2.1,.081,.099,.046,'66a53e')
   }
  }else{
   w.ball(x,.923,z,.49,.217,.288,'bc5826');
   for(let j=-1;j<=1;j++)w.ball(x+.11*j,1.042-.016*Math.abs(j),z,.06,.104,.218,'ffd684');
   w.ball(x+.179,.935,z+.049,.132,.145,.241,'ffe29f')
  }
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
   const a=20+i*.9+(j-1)*.069,b=12.285-.023*(j%2);
   if(gift==='root')w.disc(a,1.025,b,.057,.024,.052,'ffeab7');
   else w.solid(a,1.024,b,.052,.038,.045,'eaa350',.1,false,.38*j)
  }
 },()=>atFestival(farm.stage)&&farm.gift===gift);
 for(const tone of ['red','gold'])add('Door ribbon at supper · '+tone,w=>{
  const c=w[tone];
  for(const side of [-1,1]){
   w.ball(20+side*.117,.747,12.555,.241,.143,.087,c);
   w.beam(20,.746,12.557,20+side*.115,.516,12.575,.056,c,.02)
  }
  w.ball(20,.719,12.591,.112,.11,.086,w.gold)
 },()=>atFestival(farm.stage)&&(farm.ribbon||'gold')===tone);
 for(const [id,when] of [[15,4],[17,9],[18,10],[19,11],[20,16],[23,20]]){
  const [,x,z]=points[id],y=x>25?1.07:.89;
  for(const colour of ['red','gold']){
   add('Ribbon at '+points[id][0],w=>{
    w.disc(x,y,z,.19,.13,.19,w[colour]);
    for(const d of [-1,1]){
     w.ball(x+d*.14,y-.04,z+.08,.25,.17,.11,w[colour]);
     w.box(x+d*.09,y-.24,z+.08,.08,.26,.05,w[colour])
    }
    w.ball(x,y,z+.14,.1,.1,.1,w.cream)
   },()=>farm.stops>=when&&(farm.ribbon||'gold')===colour)
  }
 }
 add('Porch stock pot',w=>{
  w.disc(-5.68,0,-8.89,.59,.14,.59,w.timber);
  w.ball(-5.68,.12,-8.89,.6,.4,.6,w.ink);
  w.disc(-5.68,.44,-8.89,.5,.05,.5,w.gold);
  w.disc(-5.68,.49,-8.89,.44,.01,.44,w.pine)
 },()=>farm.stops>=6&&farm.stops<8);
 const travel=add('Procession lantern',w=>{
  for(const y of [0,.25])w.disc(0,y,0,.22,.04,.22,w.timber);
  w.ball(0,.03,0,.19,.23,.19,'ffcf51');
  w.disc(0,.29,0,.032,.13,.032,w.gold)
 },()=>farm.stops>=21&&farm.stops<24);
 travel.parent=player;travel.position.set(.38,.31,0);
 add('Garland',w=>{
  for(let j=0;j<=28;j++){
   const t=Math.PI*j/28;
   w.ball(25.51,1.38+1.09*Math.sin(t),10.64+1.08*Math.cos(t),.14,.14,.15,j%5===2?w.red:w.gold)
  }
 },()=>farm.stage>=16&&farm.inherited<20);
 refreshKeepsakes()
}
function refreshKeepsakes(){
 for(const [mesh,visible] of keepsakes)mesh.setEnabled(visible())
}
const ribbonName=()=>farm.ribbon==='red'?'poppy red':'marigold gold';
function stopNotes(){
 if(farm.ownWay&(1<<chapter()))return ['I made my own way through this chapter.'];
 const start=Math.max(farm.inherited,(chapter()-1)*4);
 return stops.slice(start,farm.stops).map((s,i)=>start+i===3?'My doorstep ribbon is '+ribbonName()+'.':s[4]).reverse()
}
// Complete a pattern at your own pace. A wrong move gives a hint, never a cost.
function pattern(title,hint,labels,order,done,n=0,retry=false){
 const progress=order.map((i,j)=>j<n?labels[i]:'◇').join('  ·  ');
 panel(chapters[chapter()].toUpperCase()+'   /   '+(n+1)+' OF '+order.length,title,
  hint+'\n\n'+progress+(retry?'\nTry “'+labels[order[n]]+'” next.':''),
  labels.map((label,i)=>[label,()=>{
   const correct=i===order[n];
   sound.step(correct ? .46 : .18);
   if(correct&&n+1===order.length)done();
   else pattern(title,hint,labels,order,done,n+Number(correct),!correct)
  },'move'+i]))
}
function playStop(i){
 const s=activeStop();
 if(!s)return false;
 if(i!==s[1]){
  const base=farm.gift?currentErrand():arrival[step];
  if(i!==base[3])return false;
  say(points[i][0],s[3]);return true
 }
 const finish=(line,name=points[i][0])=>{
  farm.stops++;refreshKeepsakes();sound.step(.56);say(name,line)
 };
 const play=(hint,labels,order,line)=>pattern(s[2],hint,labels,order,()=>farm.stops===2?care84(0,true,()=>finish(line)):finish(line));
 const pick=(title,hint,choices)=>panel(chapters[chapter()].toUpperCase(),title,hint,
  choices.map(([label,action],k)=>[label,action,'pick'+k]));
 switch(farm.stops){
 case 0:play('The silks turn brown first. Peel the dry husk, then rub the kernels loose.',['Rub kernels','Check silks','Peel husk'],[1,2,0],'Milk beads on a broken kernel. A little beak taps your boot.');break;
 case 1:care84(1,false,()=>finish('Clover follows the trail of corn all the way to your palm. Buttercup noses the rustling husks in your pocket.'));break;
 case 2:play('She lowers her head for the brush. Start at the neck, sweep along the back and finish at the tail.',['Back','Tail','Neck'],[2,0,1],'A scrap of ribbon catches on the brush. There’s a tiny tag on it. “For the lamp outside your new home.”');break;
 case 3:pick('A colour for home','Every cottage has a ribbon. Which colour should people look for when they visit?',[
  ['Marigold gold',()=>{farm.ribbon='gold';finish('A golden bow catches the light. Pip has the other lantern ready for dusk.')}],
  ['Poppy red',()=>{farm.ribbon='red';finish('A red bow flutters against the blue door. Join Pip for the lantern lighting.')}]
 ]);break;
 case 4:finish('The lemony leaves of sorrel grow in the shade. Elias has left string and a scrap of paper on the herb hooks.');break;
 case 5:play('Pinch off the tender leaves. Tie the bare stems and hang them to dry for seed.',['Tie stems','Strip leaves','Hang bundle'],[1,0,2],'On the back of the recipe, Elias has drawn a pot beside your porch lamp.');break;
 case 6:play('“Water in first. Bring it to a simmer. Add the leaves and cover before they lose their colour.”',['Cover','Add leaves','Pour water','Simmer'],[2,3,1,0],'The sharp smell mellows. You ladle a spoonful into a cup for Pip.');break;
 case 7:finish('Ooh, that wakes you up! Something sweet would round it out. A turnip, maybe? Or a heel of bread to dip. Ask Elias.');break;
 case 8:play('Open the glass, thread a strip of cotton and close the glass against the wind.',['Thread wick','Shut glass','Open glass'],[2,0,1],'A thread of smoke curls out. There’s a second wick in the spool for the lane.');break;
 case 9:finish('The wick is black at the tip. One quick snip and the flame stops smoking. Look west for the answering light.');break;
 case 10:finish('You swing the little shutter twice. A straw hat bobs over the corn in reply. Take the spool back to Pip.');break;
 case 11:play('“Two short flashes, one long, then a short one. That’s how we call a meeting.”',['Short','Long'],[0,0,1,0],'There! I can hear them coming up the lane. Speak to me again when you’re ready to sit down.');break;
 case 12:finish('Rowan scratched a willow leaf into the post. The pointed end leads east. Look for a silver curl of bark on the next left-hand lamp.');break;
 case 13:finish('A broken twig snaps like chalk. Beside it a silver strip curls without a crack. Try a longer piece at the lamp across the path.');break;
 case 14:play('Hold both ends. Bend the switch slowly, let go and check that it springs back straight.',['Release','Hold ends','Check shape','Bend'],[1,3,0,2],'The switch flicks back, scattering drops of water. Look for the same bark on the fallen rods by the stream.');break;
 case 15:finish('A strip of '+ribbonName()+' points east. Nobody else will have to guess which way the leaf points. Rowan is back at the market.');break;
 case 16:finish('You leave a few open blooms for the bees. At the market lamp there is just enough spare cotton for a garland.');break;
 case 17:play('Thread two golden flowers, one red, then two more gold.',['Poppy','Marigold'],[1,1,0,1,1],'Your garland reaches from one gatepost to the other. Rowan waves you over for a practice run.');break;
 case 18:if(farm.route==='braid')play('“Left over centre, right over centre. Once more each, then pull tight.”',['Right','Tighten','Left'],[2,0,2,0,1],'That knot will hold. Dress the post beside the gate before we lift.');
  else play('“Take up the slack. One pull, hold, a second pull, then tie off.”',['Pull','Hold','Slack','Tie off'],[2,0,1,0,3],'Everyone found the rhythm. Tie your flowers by the gate before we lift.');break;
 case 19:finish('You knot the flowers with a length of '+ribbonName()+'. The frame is ready to rise.');break;
 case 20:finish('The ribbon has faded a little. You touch a taper to the wick, and the little travelling lantern fills with light. Buttercup calls from the yard.');break;
 case 21:care84(0,false,()=>finish('Buttercup takes a mouthful of sweetcorn. Clover dives after every kernel that falls. Behind you, the long lane waits.'));break;
 case 22:play('Shield the flame, touch the wicks together, then lift the glass back into place.',['Touch wicks','Lift glass','Shield'],[2,0,1],'One by one the neighbours pass the flame towards the arch. Pip is waiting near the flowers.');break;
 case 23:pick('Who is the light for?','“The first person to bring a flame gets to name it.” Pip hands you a pencil.',[
  ['Those who made me welcome',()=>{farm.dedication='home';finish('I’ll put their names beside yours. There’s one seat left at the table.')}],
  ['The next traveller',()=>{farm.dedication='road';finish('Then I’ll leave it facing the road. Your bowl is on the long table.')}]
 ]);break
 }
 return true
}

