// Story gates derive from saved facts, so arrival order is flexible.
const GAME_MINUTE=calendarConfig.dayMs/1440;
const GROW=200*GAME_MINUTE,FREE_CARE=50*GAME_MINUTE,CARE_COST=30;
const newFarm=()=>({pip:false,letter:false,berries:false,elias:false,martha:false,welcome:false,
 lesson:false,tended:false,readyAt:0,harvests:0,sales:0,seeds:0,turnips:0,coins:0,gift:'',trust:0,stage:0,deal:'',...finaleDefaults()});
let farm=newFarm(),step=0;
let chapterTimer;
function announce(){
 const card=by('chapterCard');
 clearTimeout(chapterTimer);
 card.textContent='Chapter '+chapter()+'   ·   '+chapters[chapter()];
 card.hidden=false;chapterTimer=setTimeout(()=>card.hidden=true,3600)
}
const chapters=['','A New Beginning','Finding Your Feet','Becoming Familiar','Growing Roots','A Place Among Them','Your Own Story'];
const arrival=[
 ['pip','Meet Pip','Find the straw hat beside the cow. Pip keeps the village noticeboard.',0],
 ['letter','Read the cottage letter','Follow the stones through the fence to the blue door.',3],
 ['elias','Meet Elias','Your neighbour is between the berry patch and the cottage fence.',5],
 ['berries','Pick welcome berries','Inspect the rope at the kitchen garden. The left bed holds the berries.',4],
 ['martha','Visit Martha','Take the east lane past the corn. Give your basket to the merchant under the striped awning.',6],
 ['welcome','Light the lanterns','Return to Pip by the animals. You can wait together until evening.',0],
 ['lesson','Ask Elias about seeds','Visit Elias by the berry patch. He saved you some quick-growing turnips.',5],
 ['plant','Sow the first row','Walk to the small wooden bed just beyond the berries, away from the cottage.',7],
 ['harvest','Harvest the turnips','Use the wooden bed to tend the row, or rest in the cottage. Pick when ready.',7],
 ['sale','Sell at the market','Meet Martha under the striped awning east of the corn. Choose how many turnips to sell.',6],
 ['request','Help with the soup','See Elias near the berries. Offer a root for the pot or pay for a loaf.',5],
 ...errands
];
function goalIndex(f=farm){
 for(let i=0;i<=6;i++)if(!f[arrival[i][0]])return i;
 if(!f.harvests)return f.readyAt?8:7;
 if(!f.sales)return 9;
 if(!f.gift&&!f.turnips&&f.coins<2&&(f.seeds||f.readyAt))return f.readyAt?8:7;
 return f.gift?11+f.stage:10
}
function chapter(f=farm){return f.stage>=17?6:f.stage>=12?5:f.stage>=7?4:f.gift?3:f.welcome?2:1}
function validFarm(f,elapsed){
 if(!f||typeof f!=='object'||Array.isArray(f))return false;
 for(let [k,v] of Object.entries(newFarm())){
  if(typeof f[k]!==typeof v)return false;
  if(typeof v==='number'&&(!Number.isFinite(f[k])||f[k]<0||k!=='readyAt'&&!Number.isSafeInteger(f[k])))return false
 }
 return ['','root','bread'].includes(f.gift)&&f.turnips<=24&&f.seeds<=24&&f.readyAt<=elapsed+GROW+1&&
 (!f.welcome||f.pip&&f.letter&&f.elias&&f.berries&&f.martha)&&(!f.lesson||f.welcome)&&
 (!(f.readyAt||f.harvests)||f.lesson)&&(!f.sales||f.harvests>0)&&(!f.gift||f.sales>0)&&validVillage(f)&&validFinale(f)
}
function resumeFarm(s){
 if(s?.farm)farm={...s.farm};
 else{
  farm=newFarm();farm.pip=!!(visited&1);farm.letter=!!(visited&8);
  // Old garden visits only inspected the fruit. Pick a fresh basket for Martha.
 }
 step=goalIndex()
}
function task(){
 step=goalIndex();
 const c=chapter(),entry=farm.gift?currentErrand():arrival[step];
 by('task').textContent=farm.finished?'Free play  ·  Journal   J':'Ch. '+c+'  ·  '+entry[1]+'   J';
 document.querySelector('.coin').textContent=farm.coins;
 by('bag').hidden=!farm.lesson||screen!=='play';
 by('bag').textContent='Seeds  '+farm.seeds+'    ·    Turnips  '+farm.turnips+'    I';
 by('journal').querySelector('small').textContent='CHAPTER '+c+'   /   FARM JOURNAL';
 by('journal').querySelector('h2').textContent=chapters[c];
 const past=c===1?['Pip welcomed me.','Elias left the key under the pot.','I met my neighbour Elias.','I picked a basket of berries.','I met Martha at the market.'].filter((_,i)=>farm[arrival[i][0]]):
 ['We lit the lanterns for the Firstlight Gathering.',farm.lesson?'Elias shared his turnip seeds.':'',farm.harvests?'My first crop went into storage.':'',farm.sales?'Martha bought my first harvest.':'',farm.gift==='root'?'I gave Elias a turnip for the village soup.':farm.gift==='bread'?'I paid for bread to go with the village soup.':''].filter(Boolean);
 past.unshift(...legacyNotes(),...villageNotes());by('entries').innerHTML='<p class="current">'+entry[1]+'<small>'+(indoors?'Step outside at the green mat. ':'')+entry[2]+'</small></p>'+past.map(t=>'<p>✓ '+t+'</p>').join('');
 by('closeBook').textContent=indoors?'Back to the cottage':'Back to the farm'
}
function journal(){
 if(screen==='journal'){openMenu('play');return}
 if(screen==='play'){closeTalk();task();openMenu('journal')}
}
by('task').onclick=by('closeBook').onclick=journal;
function say(name,text){
 by('speaker').textContent=name;by('line').textContent=text;
 by('bubble').hidden=false;pad.clear();walk(0);task();prompt();save()
}
function meet(i){
 const [name,x,z,,,first,again]=points[i],seen=!!(visited&(1<<i));
 if(i<5)visited|=1<<i;
 if(i===4||i===7){player.rotation.y=Math.atan2((i===7?-5.82:Math.sign(player.position.x)*5.8)-player.position.x,(i===7?12:4.8)-player.position.z);inspectCrop()}
 else player.rotation.y=Math.atan2(x-player.position.x,z-player.position.z);
 sound.step(.48);
 // Keep the spare packet available after the story conversation.
 const expectingElias=farm.stage===2||farm.stage===13&&farm.route==='braid'||farm.stage===17&&!(farm.guests&2);
 if(i===5&&!expectingElias&&farm.lesson&&!farm.seeds&&!farm.readyAt&&!farm.turnips&&farm.coins<(farm.deal==='share'?1:2)){
  farm.seeds=1;return say(name,'Take a spare packet from my coat pocket. A garden should never have to wait for payday.')
 }
 if(farm.gift&&villageTalk(i))return;
 if(i===0){
  if(!farm.pip){farm.pip=true;return say(name,'I’m Pip. I keep the noticeboard, and Clover keeps eating the notices! Your cottage has the blue door. Elias left you a letter there.')}
  if(step===5)return lanternChoice();
  if(farm.gift)return say('Pip  ·  Becoming Familiar',(farm.gift==='root'?'“Elias says your turnip sweetened the whole pot.”':'“That loaf disappeared before the soup was even ladled out.”')+' Pip unfolds two notices. “One’s about a fair price, the other’s about a favour. Know anyone who might help?”')
  return say(name,arrival[step][2])
 }
 if(i===3){farm.letter=true;return say('A letter from Elias','“I fixed the latch and tucked your key under the pot. Come find me beside the berry patch. I could use another pair of hands.”')}
 if(i===4){
  if(!farm.berries&&player.position.x>0)return say('Sweetcorn','The berries are across the path, in the other bed.');
  if(!farm.berries){farm.berries=true;return say('Kitchen garden','You tuck ripe berries into a willow basket. There’s a label on the handle. “For Martha, at the east market.”')}
  return say('Kitchen garden',farm.martha?'A pair of bees tumble between the flowers. The little wooden bed beyond the berries is for turnips.':'The basket is ready for Martha at the east market.')
 }
 if(i===5){
  if(!farm.elias){farm.elias=true;return say(name,'The latch sticks in wet weather. Give it a good push! '+(farm.martha?'Thank you for carrying the berries over.':farm.berries?'Take those berries to Martha under the striped awning.':'Would you pick a basket of berries for Martha? They’re for tonight’s lantern lighting.'))}
  if(farm.welcome&&!farm.lesson){farm.lesson=true;farm.seeds=3;return say(name,'Here, three packets of early turnips. Sow one in the little bed beyond the berries. They take 3 hours and 20 minutes. Water the row once to save 50 minutes.')}
  if(farm.sales&&!farm.gift&&(farm.turnips||farm.coins>=2))return contribution();
  if(farm.sales&&!farm.gift&&(farm.readyAt||farm.seeds))return say(name,'A root from the next row will do nicely. Come back after the harvest.');
  
  return say(name,farm.gift?'Come by when the soup’s on. We’ve saved you a seat.':arrival[step][2])
 }
 if(i===6){
  if(!farm.berries)return say(name,'Martha’s my name. See the little red berries across the lane? Elias promised me a basket for the lantern table.')
  if(!farm.martha){farm.martha=true;return say(name,'These berries smell like summer! I’m Martha. I buy roots and sell seeds here. Pip will be waiting by the animals for the lantern lighting.')}
  if(!farm.lesson)return say(name,arrival[step][2]);
  return trade()
 }
 if(i===7)return field();
 say(name,seen&&again?again:first)
}
function panel(kicker,title,text,choices){
 walk(0);openMenu('counter');
 const el=by('counter');el.replaceChildren();
 function add(tag,t){const a=document.createElement(tag);a.textContent=t;el.append(a);return a}
 add('small',kicker);add('h2',title);add('p',text);
 for(const [label,act,id] of choices){
  const b=add('button',label);b.id=id;b.disabled=!act;
  if(act){b.className='primary';b.onclick=()=>{if(screen!=='counter'||!b.isConnected)return;openMenu('play');act()}}
 }
 add('button','Back').onclick=()=>openMenu('play')
}
function lanternChoice(){
 panel('CHAPTER 1   /   MARIGOLD FARM','The first light','Pip has set out two lanterns. Join the evening gathering now, or come back whenever you’re ready.',[
  ['Join Pip at dusk',()=>{
   const hour=clock.read().fraction*24;
   if(hour<18.75||hour>21)clock.skipHours((18.75-hour+24)%24);
   farm.welcome=true;announce();refreshDay();showCrop();frameScene(.09,.136,7.66);
   say('Pip  ·  Lantern evening','“One light for the people already here. One for whoever comes next.” Pip hands you the second lantern. “At the Firstlight Gathering we set one long table in the market. Your berries have a place there. So do you.”')
  },'lightLanterns']])
}
function field(){
 if(!farm.lesson)return say('Turnip bed',farm.welcome?'Elias has a few seeds to share.':'Fresh soil, ready for a first crop. Elias will show you how to sow after the lantern lighting.');
 if(!farm.readyAt){
  if(!farm.seeds)return say('Turnip bed','Get seeds at Martha’s stall. If you have nothing left, ask Elias for a spare.');
  farm.seeds--;farm.tended=false;farm.readyAt=clock.elapsed+GROW;showCrop();
  return say('Sown  ·  Early turnips','You pat the soil into eight small mounds. Harvest in 3 h 20 min. Water once for free, wait, or sleep in the cottage.')
 }
 if(clock.elapsed<farm.readyAt){
  const left=()=>Math.ceil((farm.readyAt-clock.elapsed)/GAME_MINUTE);
  function tend(paid){
   if(farm.readyAt<=clock.elapsed||(paid?farm.coins<CARE_COST:farm.tended))return;
   if(paid){farm.coins-=CARE_COST;farm.readyAt=clock.elapsed}
   else{farm.tended=true;farm.readyAt=Math.max(clock.elapsed,farm.readyAt-FREE_CARE)}
   showCrop();
   say(left()?'Row watered':'Ready to harvest',left()?left()+' game minutes until harvest. The soil is moist enough for this crop.':'White shoulders peek out of the earth. Lift the turnips while the soil is loose.')
  }
  return panel('KITCHEN GARDEN   /   '+farm.coins+' COINS','Early turnips',left()+' game minutes until harvest. Water once per planting for free, or let the row grow while you explore.',[
   [farm.tended?'Watered this planting':'Water row  ·  −'+Math.min(50,left())+' min  ·  Free',farm.tended?null:()=>tend(false),'waterRow'],
   ['Tend until ripe  ·  '+CARE_COST+' coins',farm.coins>=CARE_COST?()=>tend(true):null,'tend']])

 }
 if(farm.turnips>16)return say('Storage full','The row is safe here. Sell '+(farm.turnips-16)+' more turnips to make room for eight.');
 const dried=farm.stage>=9&&farm.seeds<24;
 farm.turnips+=8;if(dried)farm.seeds++;farm.harvests++;farm.readyAt=0;farm.tended=false;showCrop();
 say('Harvest  ·  +8 turnips'+(dried?'  ·  +1 seed packet':''),'You brush the soil from eight roots and stack them in farm storage. Martha buys fresh turnips at the striped stall.')
}
function bag(){
 if(screen==='counter'){openMenu('play');return}
 if(screen!=='play')return;closeTalk();
 panel('MARIGOLD FARM   /   INVENTORY','Farm storage',
 (farm.finished?'Firstlight lantern · At the cottage\n':farm.stage===15?(farm.route==='braid'?'Willow braid\n':'Lifting ropes\n'):farm.stage===11?'Willow rods  ·  1 bundle\n':farm.stage===5?'Cotton spool\n':farm.stage===3?'Fresh thyme\n':farm.stage===8?'Rack kit and gate key\n':'')+
 'Turnips  '+farm.turnips+' / 24    •    Seed packets  '+farm.seeds+' / 24\nCoins  '+farm.coins+'    •    Energy  '+Math.round(energy)+'%\n'+(farm.berries&&!farm.martha?'One basket of berries for Martha.':farm.readyAt?'Turnip row  ·  '+(farm.readyAt<=clock.elapsed?'Ready to harvest':'Growing'):'Turnip row  ·  Empty'),[])
}
by('bag').onclick=bag;
let stopQuantity=null;
function trade(mode){

 const price=farm.deal==='premium'?5:4,cost=farm.deal==='share'?1:2;
 const sellMax=farm.turnips,buyMax=Math.min(24-farm.seeds,Math.floor(farm.coins/cost));
 let qty=1;
 function exchange(sell){
  const count=sell?Math.min(qty,sellMax):Math.min(qty,buyMax);
  if(!count)return;
  if(sell){
   farm.turnips-=count;farm.coins+=count*price;farm.sales++;farm.trust++;
   say('Martha  ·  +'+count*price+' coins',farm.sales===1?'“Four coins a root, as promised.” Martha counts them into your palm. “Elias is making a pot of soup for the helpers. Could you spare a turnip or help buy a loaf?”':'“That’s the lot weighed out. You’re getting the hang of this.”')
  }else{
   farm.coins-=count*cost;farm.seeds+=count;
   say('Martha  ·  Seeds purchased',count+' packet'+(count===1?'':'s')+' tucked into your bag. One packet fills the little wooden bed.')
  }
 }
 const heading='EAST MARKET   /   '+farm.coins+' COINS';
 if(!mode){
  const note=[];
  if(!sellMax)note.push('Harvest turnips to sell them here.');
  if(!buyMax)note.push(farm.seeds===24?'Your seed storage is full.':'You need '+cost+' coins for a seed packet.');
  return panel(heading,'Martha’s stall',['“Would you like to buy or sell?”',...note].join('\n'),[
   ['Buy seed packets',buyMax?()=>trade('buy'):null,'buy'],
   ['Sell turnips',sellMax?()=>trade('sell'):null,'sell']])
 }
 const selling=mode==='sell',limit=selling?sellMax:buyMax,unit=selling?price:cost;
 if(!limit)return trade();
 panel(heading,selling?'Sell turnips':'Buy seed packets',
  unit+(unit===1?' coin':' coins')+' each   ·   '+(selling?farm.turnips+' in storage':farm.seeds+' / 24 stored'),
  [['Confirm',()=>exchange(selling),'confirmTrade']]);
 const row=document.createElement('div'),button=by('confirmTrade');
 row.className='row quantity';
 row.innerHTML='<button aria-label="Less">−</button><strong aria-live="polite"></strong><button aria-label="More">+</button>';
 const help=document.createElement('span');
 help.className='help';help.textContent='Tap or hold − or + to change the quantity.';
 button.before(row,help);
 button.nextElementSibling.onclick=()=>trade();
 const [less,more]=row.querySelectorAll('button');
 function update(){
  row.querySelector('strong').textContent=qty+' / '+limit;
  less.disabled=qty<=1;more.disabled=qty>=limit;
  const total=qty*unit;
  button.textContent=(selling?'Sell ':'Buy ')+qty+(selling?' turnip':' packet')+(qty===1?'':'s')+'   ·   '+(selling?'+':'−')+total+(total===1?' coin':' coins')
 }
 function bind(control,delta){
  function change(){
   qty=clamp(qty+delta,1,limit);update()
  }
  control.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||control.disabled)return;
   stopQuantity?.();
   control.setPointerCapture(e.pointerId);
   let timer;
   const stop=()=>{
    clearTimeout(timer);stopQuantity=null;
    window.removeEventListener('blur',stop);
    document.removeEventListener('visibilitychange',stop);
    control.onlostpointercapture=control.onpointercancel=control.onpointerup=null
   };
   stopQuantity=stop;
   control.onlostpointercapture=control.onpointercancel=control.onpointerup=stop;
   window.addEventListener('blur',stop);
   document.addEventListener('visibilitychange',stop);
   function repeat(){
    if(screen!=='counter'||!control.isConnected||!control.hasPointerCapture(e.pointerId))return stop();
    change();
    if(control.disabled)return stop();
    timer=setTimeout(repeat,95)
   }
   change();
   if(control.disabled)stop();else timer=setTimeout(repeat,380)
  };
  // Physical presses already counted on pointerdown. Retain keyboard and assistive clicks.
  control.onclick=e=>{if(e.detail===0)change()}
 }
 bind(less,-1);bind(more,1);update()
}
function contribution(){
 function give(type){
  if(farm.gift)return;
  if(type==='root')farm.turnips--;else farm.coins-=2;
  farm.gift=type;announce();showCrop();
  say('Elias  ·  A place at the table',type==='root'?'“A turnip from your first patch! I’ll cut it small so everyone gets a piece.” Elias writes your name beside his on the soup roster.':'“Two coins will buy a loaf big enough to share.” Elias adds your name beside his on the soup roster.')
 }
 panel('COMMUNITY REQUEST','A pot for the helpers','Elias needs one turnip for the soup or two coins for bread. Your contribution goes into the village journal.',[
  ['Share a turnip',farm.turnips?()=>give('root'):null,'rootGift'],['Pay for bread  ·  2 coins',farm.coins>=2?()=>give('bread'):null,'breadGift']])
}
// Project the current objective to the HUD, including an edge marker for offscreen destinations.
function wayfinding(){
 const marker=by('guide');
 if(farm.finished||screen!=='play'||!by('bubble').hidden){
  if(!marker.hidden)marker.hidden=true;
  return
 }
 const id=(farm.gift?currentErrand():arrival[step])[3],target=indoors?[0,2.8]:id===4?[-4.7,4.8]:points[id].slice(1,3);
 let dx=target[0]-player.position.x,dz=target[1]-player.position.z;
 let distance=Math.hypot(dx,dz);
 if((indoors?roomNear()===0:near===id&&!(id===4&&player.position.x>0))||distance<.9){if(!marker.hidden)marker.hidden=true;return}
 if(marker.hidden)marker.hidden=false;
 const angle=(Math.atan2(dx,-dz)+(indoors?0:look[3])).toFixed(3)+'rad';
 if(marker.style.getPropertyValue('--arrow')!==angle)marker.style.setProperty('--arrow',angle);
 const label=(indoors?'Door':points[id][0])+'  ·  '+Math.ceil(distance)+' m';
 if(marker.textContent!==label)marker.textContent=label
}

