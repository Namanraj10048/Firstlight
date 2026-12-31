const sections={reading:[],
 view:[['quality','Quality',['Low','Medium','High','Custom']],['size451','Resolution',['Auto','540p','720p','900p','1080p','Native']],['resolution','Render scale','%'],['full','Fullscreen'],['fps451','Frame limit',['Unlimited','30 FPS','45 FPS','60 FPS']],['counter451','Show FPS'],['adaptive451','Dynamic resolution'],['target451','Target',['30 FPS','45 FPS','60 FPS']],['grass451','Vegetation',['Low','Medium','High']],...['shadows','ao451','reflect451','aa451'].map((key,i)=>[key,['Shadows','Ground occlusion','Water reflections','Extra anti-aliasing'][i],['Off','Low','Medium','High']]),['bloom451','Bloom'],['light','Lighting','%']],
 sound:[['music','Music','%'],['ambience','Ambience','%'],['sfx','Effects','%'],['steps47','Footsteps','%'],['calls47','Animal calls','%'],['alerts47','Workshop alerts','%'],['duck47','Soften sound in dialogue'],['calm55','Quiet alerts & guided choir'],['captions55','Sound captions'],['muted','Mute all']],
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
   items.forEach((name,i)=>field.add(new Option(name,i)));field.value=key==="quality"&&prefs.custom451?3:prefs[key]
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
   if(key==='quality'){
    preset451(+field.value);configure('view')
   }else{
    prefs[key]=items?+field.value:field.checked;
    if(['grass451','shadows','ao451','reflect451','aa451','bloom451','light'].includes(key)){
     prefs.custom451=true;by('quality').value=3
    }
    if(key==='adaptive451')by('target451').disabled=!prefs.adaptive451
   }
   if(tab==='view'){resetScale451();quality()}
   if(key==='distance'&&playing)goal[5]=prefs.distance;
   if(tab==='sound'){
    sound.init();sound.mix();
    if(key==='sfx'||key==='steps47')foot47(.8,true);
    if((key==='alerts47'||key==='calm55')&&performance.now()>(sound.sample47||0)){
     sound.sample47=performance.now()+260;soundCue(660,.18,.041,.035,'sine',sound.alerts47)
    }
   }
   preferences()
  };
  container.appendChild(row)
 }
 if(tab==='view'){
  container.insertAdjacentHTML('afterbegin','<div id="summary451" aria-live="polite"></div>');
  container.insertAdjacentHTML('beforeend','<button id="reset451">Restore graphics defaults</button>');
  by('target451').disabled=!prefs.adaptive451;
  by('reset451').onclick=()=>{
   preset451(1);Object.assign(prefs,{size451:0,resolution:100,fps451:0,target451:0,adaptive451:false,counter451:false});
   resetScale451();quality();preferences();configure('view')
  };
  summary451();container.scrollTop=0
 }
 if(tab==='control')controlPage85(container);
 if(tab==='reading')accessPage54(container);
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
 focus54(name);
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
  by('saveText').textContent=blocked||optionsWarning50||backupWarning50?saveStatus50():'';
  by('pausePlace').textContent=farm.region?atlas[farm.region+2][0]:indoors?'Cottage':player.position.x>26?'Willow Bend':player.position.x>14?'Market':'Marigold Farm';
  by('pauseGoal').textContent=farm.finished?storyTitle11():'Chapter '+chapter()+'  ·  '+objective()[1]
 }
 if(name==='welcome'){
  by('restart').hidden=!loaded||!!blocked;
  showCheckpoint();
  by('startText').textContent=loaded?'Continue · Farm '+slot13:blocked?'Play without saving':'Begin';
  by('resumeLine').textContent=blocked||notice||(loaded&&!loaded.farm?(loaded.indoors?'Cottage  ·  ':'Marigold Farm  ·  ')+calendarText():'');
 }
 lastTime=document.timeline?.currentTime??performance.now()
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
by('saveNow').onclick=manualSave50;
by('home').onclick=()=>{
 save();
 if(blocked){by('saveText').textContent=blocked+' · Keep playing to retain this session';return}
 playing=false;setPort();stopGame();restoreHost();ride="";jumping=0;lastHour=-1;for(const m of [horse,boat,...roomDecor])m.setEnabled(false);setRoom(false);walk(0);setPose(player,planting.Newcomer[0]);player.rotation.y=-.13;closeTalk();goal=titleCamera();openMenu('welcome')
};
