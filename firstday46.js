// Guidance follows the existing story flags. Detours and input mode are session-only.
const first46=by('hud'),card46=document.createElement('button'),stick46=document.createElement('div');
card46.id='path46';card46.title='Directions and shortcuts (?)';
card46.innerHTML='<span id="leaf46"><svg><use href="#leaf"/></svg></span><strong></strong><span id="line46"></span><span id="more46">?</span>';
by('task').after(card46);
stick46.id='walk46';stick46.setAttribute('aria-label','Drag to walk. Pull to the edge to run.');
stick46.innerHTML='<i></i>';first46.append(stick46);
let touch46=matchMedia('(pointer:coarse)').matches,thumb46=null,dx46=0,dy46=0,run46=false,tools46=false,rest46=false;
function release46(){
 thumb46=null;dx46=dy46=0;run46=false;
 stick46.firstChild.style.transform=''
}
function reset46(){release46();tools46=rest46=false}
function steer46(e){
 if(e.pointerId!==thumb46)return;
 const b=stick46.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 const length=Math.hypot(x,y),reach=b.width*.33,k=Math.min(1,reach/(length||1));
 dx46=length<7?0:x/length;dy46=length<7?0:-y/length;run46=length>b.width*.44;
 stick46.firstChild.style.transform='translate('+x*k+'px,'+y*k+'px)'
}
stick46.onpointerdown=e=>{
 if(thumb46!==null||screen!=='play'||!by('bubble').hidden)return;
 thumb46=e.pointerId;stick46.setPointerCapture(thumb46);steer46(e)
};
stick46.onpointermove=steer46;
stick46.onpointerup=stick46.onpointercancel=stick46.onlostpointercapture=e=>{if(e.pointerId===thumb46)release46()};
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch46=true;else if(e.pointerType==='mouse'&&thumb46===null)touch46=false},true);
window.addEventListener('keydown',e=>{
 if(thumb46===null&&/^(Key|Digit|Arrow)/.test(e.code))touch46=false;
 if(e.code==='Slash'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!card46.hidden&&screen==='play'&&by('bubble').hidden&&by('lens').hidden){
  e.preventDefault();directions46()
 }
});
function guided46(){return !farm.gift&&!farm.quiet&&!farm.region}
function bed46(){return rest46&&atHome37()&&!room37}
function trackBed46(){
 if(indoors||!farm.letter||farm.region)return;
 rest46=true;focusRoad=3
}
function route46(){
 const [key,title,detail]=objective();
 if(indoors){
  if(bed46())return ['Find the bed','Back left, beside the hearth.','Choose a wake time at the bed. Stay awake closes the menu without moving the clock.'];
  return ['Return outside','Walk to the green mat.',title+' · '+detail]
 }
 if(focusRoad>=0)return ['Find '+points[focusRoad][0],rest46?'Look for the blue door.':'Follow the arrow to your stop.',rest46?'Enter the cottage and walk to the bed on the left.':'Follow the arrow. The story resumes when you arrive.'];
 if(rest46&&near===3)return ['Enter the cottage','The bed is in the back left.','Go through the blue door. Choose a wake time at the bed.'];
 const brief={
  pip:touch46?'Drag the pad to walk to the straw hat.':'Walk with '+['W','A','S','D'].map(c=>binding85('Key'+c)).join('')+' to the straw hat.',
  letter:'Look for the blue door.',elias:'By the cottage fence.',berries:'Pick from the red bed on the left.',martha:'Past the corn, under the striped awning.',
  stop0:'Check the east bed.',stop1:'Take the kernels to the hen.',stop2:'Take the husks to the cow.',stop3:'Find the lamp by the blue door.',
  welcome:'Meet Pip beside the animals.',lesson:'Elias has three seed packets.',plant:'Use the wooden bed past the berries.',
  harvest:'Lift the white roots from the soil.',sale:'Choose Sell, then confirm the quantity.',
  stop4:'Find the greens by the berries.',stop5:'Use the hooks by the cottage.',stop6:'Look under the porch lamp.',stop7:'Bring Pip a spoonful.',request:'Take a turnip or loaf to Elias.'
 };
 if(key==='harvest'&&farm.readyAt>clock.elapsed){
  const left=Math.ceil((farm.readyAt-clock.elapsed)/GAME_MINUTE);
  return [farm.tended?'Wait for turnips':'Water or wait',left+' min left · '+(farm.tended?'Rest at the cottage.':'Water once for free.'),'The row grows on its own. Watering saves up to 50 game minutes once. Instant ripening costs '+CARE_COST+' coins and recharges in 200 farm minutes. You can also sleep in the cottage.']
 }
 if(key==='plant'&&farm.turnSoil)return ['Prepare the row','Use the shovel at the wooden bed.','Choose the shovel at the row to turn the soil before sowing.'];
 return [title,brief[key]||detail,detail]
}
function toolTip46(){
 if(indoors)return '';
 if(near===7||near===deepId||near>=farmStart+1&&near<farmStart+farmSites.length)
  return near===7&&!farm.harvests?'The first row is ready to sow. Use the bed to plant, water or harvest. No tool purchase needed.':'After harvest, use the shovel to prepare the soil. Plot actions equip the tool for you.';
 if(near===1)return 'Use the bucket to collect milk after feeding and watering Buttercup.';
 if(near===2)return 'Clover needs grain and water. Collect eggs by hand.';
 if(near===6&&farm.lesson)return 'Choose Sell turnips. Adjust the quantity, then confirm. One turnip is enough for your first sale.';
 return ''
}
function help46(){
 if(!guided46()||screen!=='play'||!by('bubble').hidden)return;
 const [title,,details]=route46(),actions=[],pinned=focusRoad>=0||rest46;
 if(pinned)actions.push(['Resume · '+objective()[1],()=>{rest46=false;focusRoad=-1},'resume46']);
 if(!indoors){
  if(farm.letter&&!rest46)actions.push(['Find my bed',trackBed46,'bed46']);
  if(farm.lesson&&near!==7)actions.push(['Find the turnip row',()=>{rest46=false;focusRoad=7},'row46']);
  if(farm.turnips&&near!==6)actions.push(['Find Martha',()=>{rest46=false;focusRoad=6},'sell46']);
  actions.push([tools46||farm.lesson||farm.slot8?'Tool belt · choose a tool':'Show tool belt',()=>{
   tools46=true;
   book82('Tool belt','Select a tool here or on the belt. Select it again to put it away. Plot actions equip tools automatically.',keys8.map((k,i)=>[
    (touch46?'':binding85('Digit'+(i+1))+' · ')+farmTools[k]+' · '+['soil','rocks','trees','milk','wool'][i],()=>select8(i),'tool46_'+i
   ]).concat(!farm.lesson?[['Fold belt',()=>{if(farm.slot8)select8(farm.slot8-1);tools46=false},'fold46']]:[]),help46,true)
  },'tools46'])
 }
 actions.push(['Field notes · search',()=>lessonsPage54(directions46),'learn54'],['Farm journal',journal,'journal46'],['Full guide',guide82,'guide46']);
 const tip=toolTip46();
 book82(title,details+'\n\n'+(tip|| (touch46?'Drag the pad to move. Tap the action when it appears.':'Press '+binding85('KeyE')+' at a prompt. Open the almanac with '+binding85('KeyF')+'.')),actions,undefined,true)
}
// Keep the story, map pins and regional routes in the same compact card.
function journey46(){
 const beat=farm.finished&&row11();
 if(!indoors&&focusRoad>=0&&!farm.region)return route46();
 if(beat){
  const place=regionNames11[beat[1]];
  const line=beat[1]===farm.region?beat[5]:'Travel to '+place+' using the map.';
  return [beat[3],line,place+' · '+beat[5]]
 }
 if(farm.finished){
  const complete=progress11()===24;
  const line=complete?'Open the journal for memories and requests.':'Read Pip’s letter in the farm journal.';
  return [complete?'Free play':'The missing ray',line,line]
 }
 const [,title,detail]=objective();
 if(farm.region)return [title,'Use the map to return to Marigold Farm.',detail];
 return [title,detail,detail]
}
function directions46(){
 if(!playing||screen!=='play'||!by('bubble').hidden||!by('lens').hidden||farm.quiet)return;
 if(guided46())return help46();
 const [title,,detail]=journey46(),actions=[];
 if(focusRoad>=0)actions.push(['Stop tracking',()=>{focusRoad=-1;task()},'clear46']);
 actions.push(['Farm journal',journal,'journal46']);
 if(farm.finished)actions.push(['Story & requests',storyBook11,'story46']);
 if(!indoors)actions.push(['Map',map7,'map46']);
 actions.push(['Field notes · search',()=>lessonsPage54(directions46),'learn54'],['Full guide',guide82,'guide46']);
 book82(title,detail,actions,undefined,true)
}
// Regional guides also provide non-directional instructions such as ferry and gate fees.
function regionalCompass46(marker){
 const pin=farm.region===3&&!by('coastGuide').hidden?by('coastGuide'):by('trail11');
 if(pin.hidden||indoors||focusRoad>=0&&!farm.region)return;
 const line=pin.textContent,index='↑↖←↙↓↘→↗'.indexOf(line[0]);
 marker.classList.toggle('instruction46',index<0);
 if(index>=0)marker.style.setProperty('--arrow',(-index*45)+'deg');
 const label=index<0?line:line.slice(1).trim();
 if(marker.textContent!==label)marker.textContent=label;
 marker.hidden=false
}
card46.onclick=directions46;

function draw46(){
 labels54();
 const play=playing&&screen==='play'&&by('lens').hidden&&by('bubble').hidden;
 if(!play&&thumb46!==null)release46();
 const show=play&&touch46,early=playing&&guided46(),nav=playing&&!farm.quiet;
 if(stick46.hidden===show)stick46.hidden=!show;
 first46.classList.toggle('touch46',touch46);
 first46.classList.toggle('early46',early);
 first46.classList.toggle('nav46',nav);
 const marker=by('guide');
 if(marker.classList.contains('instruction46'))marker.classList.remove('instruction46');
 if(nav&&marker.parentNode!==card46)card46.append(marker);
 if(!nav&&marker.parentNode===card46)by('bag').after(marker);
 if(rest46&&(farm.region||farm.gift||farm.quiet||!indoors&&focusRoad!==3&&near!==3))rest46=false;
 const visible=nav&&play;
 if(card46.hidden===visible)card46.hidden=!visible;
 if(!visible)return;
 if(!early)regionalCompass46(marker);
 const [title,detail]=early?route46():journey46();
 if(card46.children[1].textContent!==title)card46.children[1].textContent=title;
 if(by('line46').textContent!==detail)by('line46').textContent=detail
}
