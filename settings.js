const sections={
 view:[['quality','Quality',['Low','Medium','High']],['resolution','Resolution','%'],['light','Lighting','%'],['shadows','Contact shadows',['Off','Soft','Deep']],['full','Fullscreen']],
 sound:[['music','Music','%'],['ambience','Ambience','%'],['sfx','Effects','%'],['muted','Mute all']],
 control:[['distance','Distance',' m'],['sensitivity','Sensitivity','%'],['showTime','Show time of day']]
};
function configure(tab){
 listen85="";
 for(const el of document.querySelectorAll('[data-tab]'))el.setAttribute('aria-pressed',String(el.dataset.tab===tab));
 const container=by('fields');container.replaceChildren();
 for(const [key,title,items] of sections[tab]){
  const row=document.createElement('label'),select=Array.isArray(items);
  const field=document.createElement(select?'select':'input');
  row.textContent=title;row.appendChild(field);field.id=key;
  if(select){
   items.forEach((name,i)=>field.add(new Option(name,i)));field.value=prefs[key]
  }else if(items){
   field.type='range';[field.min,field.max]=limits[key];field.step=key==='distance'?.05:1;field.value=prefs[key];
   const out=document.createElement('output');row.appendChild(out);
   const update=()=>out.textContent=(+field.value).toFixed(key==='distance'?1:0)+items;
   update();field.addEventListener('input',update)
  }else{
   field.type='checkbox';field.checked=key==='full'?!!document.fullscreenElement:prefs[key];
   if(key==='full'&&!document.fullscreenEnabled){field.disabled=true;row.prepend('Unavailable · ')}
  }
  field.oninput=async()=>{
   if(key==='full'){
    try{if(field.checked)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{field.checked=!!document.fullscreenElement;row.prepend('Unavailable · ')}
    return
   }
   prefs[key]=items?+field.value:field.checked;
   if(key==='quality'){
    Object.assign(prefs,{resolution:[70,100,120][prefs.quality],light:[95,100,105][prefs.quality],shadows:prefs.quality});
    configure('view')
   }
   if(tab==='view')quality();
   if(key==='distance'&&playing)goal[5]=prefs.distance;
   if(tab==='sound'){
    sound.init();sound.mix();
    if(key==='sfx')sound.step()
   }
   preferences()
  };
  container.appendChild(row)
 }
 if(tab==='control')controlPage85(container);
 if(tab==='sound')container.insertAdjacentHTML('beforeend','<div class="help">Prelude in C major · J. S. Bach, BWV 846<br>Opening excerpt · Adapted from the 1866 Kroll edition</div>')
}
document.onfullscreenchange=()=>{if(by('full'))by('full').checked=!!document.fullscreenElement};
const pad=new Set(),ptr=new Map();
let screen='welcome',playing=false;
function showCheckpoint(){
 const f=loaded?.farm;
 const card=by('checkpoint');
 card.hidden=!f;
 if(!f)return;
 const place=f.region?atlas[f.region+2][0]:loaded.indoors?'Cottage':loaded.position[0]>26?'Willow Bend':loaded.position[0]>14?'Market':'Marigold Farm';
 const entry=objective(f);
 const beat=f.finished?beats11.findIndex(row=>row[0]===f.thread11):-1;
 const later=beat>=0?chapters11[beat>>3]:null;
 by('chapterName').textContent=later?'Chapter '+later[0]+'  /  '+later[1]:f.finished?'Free play':'Chapter '+chapter(f)+'   /   '+chapters[chapter(f)];
 by('nextStep').textContent=later?beats11[beat][3]:f.finished?(f.thread11==='complete'?'Three Roads · Lantern Row':'Open Pip’s letter in the journal'):entry[1];
 by('savePlace').textContent=place+'   ·   '+calendarText()
}
function openMenu(name){
 listen85='';
 if(fitting81&&name!=='counter')clearMirror81();
 stopQuantity?.();
 if(name!=='play')pace=0;resetStride();screen=name;by('bag').hidden=name!=='play'||!farm.lesson;pad.clear();endOrbit91();
 syncClock();refreshDay();
 for(const id of ['counter','rest','journal','pause','options','welcome'])by(id).hidden=name!==id;
 by('layer').hidden=!['counter','rest','journal','pause','options'].includes(name);
 by('hud').hidden=!playing||!by('layer').hidden;
 if(name==='options')configure('view');
 if(name==='play')canvas.focus();
 if(name==='pause'){
  by('saveText').textContent=blocked||'';
  by('pausePlace').textContent=farm.region?atlas[farm.region+2][0]:indoors?'Cottage':player.position.x>26?'Willow Bend':player.position.x>14?'Market':'Marigold Farm';
  by('pauseGoal').textContent=farm.finished?storyTitle11():'Chapter '+chapter()+'  ·  '+objective()[1]
 }
 if(name==='welcome'){
  by('restart').hidden=!loaded||!!blocked;
  showCheckpoint();
  by('startText').textContent=loaded?'Continue':blocked?'Play without saving':'Begin';
  by('resumeLine').textContent=blocked||notice||(loaded&&!loaded.farm?(loaded.indoors?'Cottage  ·  ':'Marigold Farm  ·  ')+calendarText():'');
 }
 lastTime=performance.now()
}
function back(){
 if(fair38)return leave38();
 if(petScene){petScene.aborted=true;return}
 if(activityNow83)return end83(false);
 if(fitting81||screen==='counter'&&by('counter').querySelector('.pages82,.tabs34'))return by('counter').lastElementChild.click();
 if(screen==='counter'&&(by('confirmTrade')||by('selectturnip')))by('counter').lastElementChild.click();else if(screen==='counter'||screen==='rest')openMenu('play');else if(screen==='journal')journal();else if(screen==='options')openMenu(playing?'pause':'welcome');
 else if(screen==='pause')openMenu('play');
 else if(screen==='play'){
  if(!by('bubble').hidden)closeTalk();
  else openMenu('pause')
 }
}
for(const el of document.querySelectorAll('[data-open]'))el.onclick=()=>{sound.init();openMenu(el.dataset.open)};
for(const el of document.querySelectorAll('[data-tab]'))el.onclick=()=>configure(el.dataset.tab);
by('back').onclick=by('accept').onclick=by('resume').onclick=back;
by('mute').onclick=()=>{prefs.muted=!prefs.muted;sound.mix();preferences();canvas.focus()};
by('saveNow').onclick=save;
by('home').onclick=()=>{
 save();
 if(blocked){by('saveText').textContent=blocked+' · Keep playing to retain this session';return}
 playing=false;setPort();stopGame();restoreHost();ride="";jumping=0;lastHour=-1;for(const m of [horse,boat,...roomDecor])m.setEnabled(false);setRoom(false);walk(0);setPose(player,planting.Newcomer[0]);player.rotation.y=-.13;closeTalk();goal=titleCamera();openMenu('welcome')
};
