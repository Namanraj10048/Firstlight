// Help, keyboard navigation and display choices. No farm progress is stored here.
const lessons54=[
 ['Meet Pip','Follow the compass to Pip by the animals. Walk with the pad or movement keys, then use the action prompt. Read the letter at the blue door.'],
 ['Tools and soil','Choose a belt tool again to put it away. Your first turnip row needs no tool. After harvest use the shovel. Clear northern rocks with the pickaxe. Cut timber in Whispering Woods with the axe.'],
 ['Plant and tend turnips','Meet Elias after lighting the lanterns. Use a seed packet at the wooden row beyond the red berries. Water once for free to save up to 50 minutes. Instant ripening costs 30 coins.'],
 ['Harvest and sell to Martha','Lift the ripe turnips and follow the path past the corn. Choose Sell at the striped awning. Hold plus or minus to adjust, then check the total. Keep one turnip for Elias or bring him a loaf.'],
 ['Cottage and sleep','Enter the blue door. Find the bed in the back left, unless you moved it. Pick a wake time to rest. Stay awake cancels.'],
 ['Animals and storage','Visit the animals for feeding and water. Use the bucket for milk and shears for wool. Select a stack in Storage to see what it can make or where to sell it.'],
 ['Workshop and shop','Check Needs attention on the farm dashboard. Choose the blocked row to see its controls. Shelf listings reserve one item until pickup or withdrawal.'],
 ['Sound and controls','Settings lets you change key bindings, timing, captions, text and sound. Turn on relaxed activity timing under Controls. The compass is also a button for directions.']
];
function lessonsPage54(backTo){
 book82('Field notes','Choose a lesson to read it again.',[],backTo);
 const group=by('counter').querySelector('.pages82'),search=document.createElement('input');
 group.id='lessons54';
 search.type='search';search.placeholder='Search tools, crops, selling…';search.id='search54';search.setAttribute('aria-label','Search field notes');
 group.before(search);
 const entries=lessons54.map(([title,body],index)=>{
  const b=document.createElement('button'),p=document.createElement('p');
  b.textContent=title;b.id='lesson54_'+index;p.textContent=body;p.id='answer54_'+index;
  b.setAttribute('aria-controls',p.id);
  function toggle(on){b.setAttribute('aria-expanded',on);p.hidden=!on}
  b.onclick=()=>toggle(p.hidden);toggle(false);group.append(b,p);
  return {b,toggle,text:(title+' '+body).toLowerCase()}
 });
 const none=document.createElement('p');none.hidden=true;none.textContent='No match. Try “bed” or “tools”.';group.append(none);
 search.oninput=()=>{
  const q=search.value.trim().toLowerCase();
  for(const row of entries){row.b.hidden=!row.text.includes(q);row.toggle(q!==''&&!row.b.hidden)}
  none.hidden=entries.some(row=>!row.b.hidden);group.scrollTop=0
 }
}
by('notes54').onclick=()=>lessonsPage54(()=>openMenu('pause'));
function storage54(key,label,held=0){
 const backTo=()=>{openMenu('play');bag()};
 const options=[];
 if(key.startsWith('crate17_'))options.push(['View harvest crates',()=>crates17(backTo),'crates54']);
 else if(farm.gift)options.push(['Visit shop shelves',shop21,'shelves54']);
 if(key==='turnips'&&farm.lesson&&!farm.region&&!indoors)options.push(['Find Martha',()=>{rest46=false;focusRoad=6;task()},'martha54']);
 const uses=recipes20.filter(row=>Object.keys(row[2]).some(item=>bins20(item).includes(key)));
 for(const [title,station,cost] of uses){
  const item=Object.keys(cost).find(n=>bins20(n).includes(key));
  options.push([title+' · needs '+cost[item]+' · '+machines20[station],()=>station20(station,backTo),'make54_'+options.length])
 }
 book82(label,farm[key]+' of 24 in storage · '+ (key.startsWith('crate17_')?farm[key.replace('crate17_','store56_')]+' in harvest store':held+' on shop shelves')+'\n'+(uses.length?'Choose a recipe to check its ingredients.':'Store for later or sell when trading opens.'),options,backTo)
}
function accessPage54(box){
 const preview=document.createElement('div');preview.id='preview54';preview.textContent='Pip  ·  Meet me by the garden.';
 box.append(preview);
 for(const [key,text] of Object.entries({big:'Text at 150%',contrast:'High contrast',quiet:'Reduced motion',brief:'Hide compass hints'})){
  const row=document.createElement('label'),check=document.createElement('input');
  check.type='checkbox';check.id='read54_'+key;check.checked=ui34[key];
  check.onchange=()=>{ui34[key]=check.checked;apply34()};
  row.append(text,check);box.append(row)
 }
 const reset=document.createElement('button');reset.textContent='Reset reading options';
 reset.onclick=()=>{for(const k of Object.keys(ui34))ui34[k]=false;apply34();configure('reading')};box.append(reset)
}
let wasTouch54;
function labels54(){
 if(wasTouch54===touch46)return;
 wasTouch54=touch46;
 for(const [id,title,key] of [['map7','Map','KeyG'],['dogs','Dogs','KeyB']])by(id).textContent=title+(touch46?'':' · '+binding85(key));
 by('pause').querySelector('.help').textContent=touch46?'Drag the pad to walk. Pull to the edge to run. Drag the view to look around and pinch to zoom. Tap the compass for directions.':
 ['KeyW','KeyA','KeyS','KeyD'].map(binding85).join(' ')+' to move · '+binding85('KeyE')+' to interact · '+binding85('ShiftLeft')+' or double tap to run · '+binding85('KeyJ')+' for journal · '+binding85('KeyI')+' for storage · Esc to pause'
}
function focus54(name){
 queueMicrotask(()=>{
  if(screen!==name)return;
  const el=by(name);
  if(!el||el.hidden||el.contains(document.activeElement))return;
  const first=el.querySelector(name==='pause'?'#resume':name==='welcome'?'#start':'button:not(:disabled):not([hidden])');
  first?.focus({preventScroll:true})
 })
}
window.addEventListener('keydown',e=>{
 if(!window.done||listen85||document.querySelector('dialog[open]'))return;
 const root=!by('layer').hidden?by(screen):screen==='welcome'?by('welcome'):screen==='play'&&!by('bubble').hidden?by('bubble'):null;
 if(!root)return;
 if(e.target.id==='search54'&&e.key!=='Tab'){
  if(e.key==='Escape'&&e.target.value==='')back();
  e.stopImmediatePropagation();return
 }
 if(e.repeat&&['Enter','Space'].includes(e.code)&&e.target.closest?.('button')){e.preventDefault();e.stopImmediatePropagation();return}
 if(e.key==='Tab'){
  const list=[...root.querySelectorAll('button:not(:disabled),select,input:not(:disabled),[tabindex="0"]')].filter(b=>b.getClientRects().length);
  const i=list.indexOf(document.activeElement);
  if(list.length&&(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===list.length-1)){
   e.preventDefault();list[e.shiftKey?list.length-1:0].focus()
  }
 }
 if(e.code==='Space'&&e.target.closest?.('button'))e.stopImmediatePropagation()
},true);
