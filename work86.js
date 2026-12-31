function valid86(f){return !!f&&f.combo86<3&&Object.keys(defaults86()).every(k=>!k.includes('_')||f[k]<100)}
function capacity86(f=farm){return Math.min(250,100+10*Number(f?.vow11===1)+Math.floor((f?.effort86||0)/10)+Math.floor((f?.perfect86||0)/5))}
function earn86(perfect=null){
 const before=capacity86();farm.effort86++;
 let msg='';
 if(perfect===true){
  farm.perfect86++;farm.combo86++;
  msg='Perfect! ';
  if(farm.combo86===3){farm.combo86=0;energy=Math.min(capacity86(),energy+3);msg+='Combo +3 · '}
 }else if(perfect===false)farm.combo86=0;
 if(before<capacity86()){msg+='Max +'+(capacity86()-before)+' · ';soundCue(988,.23,.06)}
 return msg
}
function damage86(t,x,k){
 const base=10+2*t+Math.round((10+3*t)*(1-Math.abs(2*x-1)));
 return base*(100+5*(farm[k+'9']||0))/100
}
function range86(k){return damage86(farm[k],0,k)+'–'+damage86(farm[k],.5,k)+' per strike'}
let gentle86=false,skips86=0,row86=0,rowSide86=0;
try{gentle86=localStorage.getItem(keyName+'.gentle')==='1'}catch{}
const jobNames86={axe:'Fell the pine',pickaxe:'Break rock',shovel:'Turn soil',sow:'Plant the row',harvest:'Lift roots',reap:'Cut wheat',water:'Water',feed:'Feed by hand',brush:'Brush Buttercup',shear:'Shear Woolly',eggs:'Collect eggs',milk:'Milk Buttercup',cook:'Farm kitchen',apple:'Pick apples',skip:'Skip a stone',fish:'Pond fishing',fetch:'Throw the stick',pet:'Gentle strokes',photo:'Wildlife focus'};
const style86=document.createElement('style');
style86.textContent=`
#job83:has(#play86:not([hidden])){width:min(456px,84vw);box-shadow:0 5px 30px #10271d55;border:1px solid #ffe9a66b;bottom:4%;z-index:44;padding:14px 16px}
#play86{clear:both;user-select:none;touch-action:none;font:600 14px system-ui}
#hint86{padding:7px 0;color:#fff9e1}
#track86{position:relative;height:36px;border-radius:10px;background:linear-gradient(90deg,#d64535,#ffb632 27%,#70ca57 43%,#18a46b 50%,#70ca57 57%,#ffb632 73%,#d64535);box-shadow:inset 0 2px 6px #35280c55;cursor:pointer}
#track86:before{content:'';position:absolute;left:44%;width:12%;inset-block:0;border-inline:1px dashed #fffe}
#pin86{position:absolute;width:4px;top:-4px;bottom:-4px;transform:translateX(-50%);background:white;box-shadow:0 1px 4px 1px #1b2418;border-radius:3px}
#pads86{display:flex;gap:6px;justify-content:center;margin:7px 0}
#pads86 button,#gentle86{padding:7px 11px;min-height:34px;font:bold 14px system-ui;flex:1}
#pads86 button.hot86{background:#ffe28a;color:#193d2d;box-shadow:0 0 0 2px #fff8}
#note86{font:600 12px system-ui;color:#ffe190;min-height:16px}
#power86{font:500 12px system-ui;color:#d6edd7;margin-top:4px}
@media(min-width:1000px){#job83:has(#play86:not([hidden])){left:auto;right:2%;transform:none;width:min(31vw,406px)}}
body #job83.pot12:has(#play86:not([hidden])){left:50%;right:auto;bottom:50%;transform:translate(-50%,50%);width:min(440px,84vw)}
#job83.pot12 #play86 canvas{width:min(100%,44vh);aspect-ratio:1;height:auto;margin:auto;cursor:grab;touch-action:none}
#work83{accent-color:#7bdd9c}
#play86 canvas{display:block;width:100%;height:min(19vh,112px);border-radius:10px;background:#0d2f29}
#play86 [hidden]{display:none!important}
`;document.head.append(style86);
const box86=document.createElement('div');box86.id='play86';box86.hidden=true;
box86.innerHTML='<div id="hint86"></div><div id="track86"><i id="pin86"></i></div><canvas id="pad86" width="800" height="190"></canvas><div id="pads86"></div><div id="note86" role="status"></div><div id="power86"></div>';
by('job83').append(box86);
const pad86=by('pad86'),ctx86=pad86.getContext('2d');
function begin86(k,x,z,finish){
 if(activityNow83)return;
 const world=!!workTimes83[k]||['sow','harvest','reap','skip','brush','feed'].includes(k);
 if(world)activity83(k,x,z,finish,true);
 else{
  stopGame();walk(0);openMenu('working');by('hud').hidden=true;by('job83').hidden=false;
  if(!petRig)petRig=preparePetRig();
  activityNow83={kind:k,origin:player.position.clone(),yaw:player.rotation.y,angle:player.rotation.y,props:[],finish}
 }
 const a=activityNow83;if(!a)return;
 Object.assign(a,{job86:true,world,x,z,age:0,phase:0,value:0,score:0,need:1,stage:0,held:false,mode:'timing',hint:'Click or press Space at the centre',buttons:['Strike'],result:0});
 if(a.tool){
  const id=forest8.findIndex(t=>t.x===x&&t.z===z),j=farmSites.findIndex(t=>t[1]===x&&t[2]===z);
  a.key=k==='axe'?'cut86_'+id:'bed86_'+(x===8&&z===22?8:j>0?(j-1)*2+(k==='shovel'?1:0):x===deepX?6:7);
  a.need=100;a.score=farm[a.key]||0;a.hint+=' · '+range86(k);
  const p=a.origin,d=Math.hypot(x-p.x,z-p.z),r=k==='axe'?1.65:1.19;
  a.stance=p.clone();
  if(d>.01){const sx=x+(p.x-x)*r/d,sz=z+(p.z-z)*r/d;if(k==='axe'?portFree(sx,sz,2):free(sx,sz,false))a.stance.set(sx,0,sz)}
  if(k==='axe'){a.tree=forest8[id];for(const m of a.props)m.layerMask=portMask;heldTool.layerMask|=portMask}
 }
 if(k==='reap'){a.need=3;a.buttons=['Sweep'];a.hint='Time three sweeps in the green';const w=workshop();w.disc(0,-.25,0,.055,.33,.055,w.oak);for(let i=0;i<15;i++)w.box(0,-.22-.22*Math.sin(i*.2),.2-.2*Math.cos(i*.2),.04,.068,.07,'dfe8dc');a.sickle=w.finish('Sickle');a.props.push(a.sickle)}
 if(['water','harvest','feed'].includes(k)){a.mode='hold';a.buttons=[k==='feed'?'Hold to feed':k==='water'?'Hold to pour':'Hold to pull'];a.hint=k==='feed'?'Hold until the animal takes the food':'Hold, then release in the green · Space or touch';if(k==='harvest')a.need=2}
 if(['sow','milk','eggs'].includes(k)){a.mode='pads';a.need=k==='milk'?6:k==='sow'?5:3;a.buttons=k==='milk'?['Left','Right']:k==='eggs'?['🥚','🥚','🥚']:['1','2','3','4','5'];a.hint=k==='milk'?'Alternate sides in rhythm · left / right':k==='sow'?'Plant each glowing spot · click or press its number':'Tap each egg to put it in the basket'}
 if(['brush','pet','shear','apple','cook'].includes(k)){a.mode='draw';a.need=({brush:4,pet:3,shear:6,apple:3,cook:8})[k];a.buttons=[];a.hint=({brush:'Drag across the coat, back and forth',pet:'Stroke the head from side to side',shear:'Drag over all six tufts',apple:'Tap branches to shake, then move the basket',cook:'Drag the spoon clockwise through the gold dots · or tap Space'})[k];a.cursor=.5;a.spots=new Set()}
 pad86.width=k==='cook'?520:800;pad86.height=k==='cook'?520:190;if(k==='cook')by('job83').classList.add('pot12');
 if(k==='fish'){cast12(a);a.mode='bite';a.delay=1.3+Math.random()*1.5;a.hint='Watch for Hook! · Tap or press Space';a.buttons=['Wait…']}
 if(k==='fetch'||k==='skip'){a.hint='Choose direction · centre aims straight';a.buttons=['Aim']}
 if(k==='photo'){a.hint='Focus in the centre to take a clear photo';a.buttons=['Focus']}
 if(['sow','brush','feed','shear'].includes(k)){
  a.mode='world';a.buttons=[];
  if(k==='shear'){a.eye=camera.position.clone();a.focus=a.origin.add(new V(0,1,0));a.world=true}
  start88(a,k)
 }
 box86.hidden=false;by('note86').textContent='';by('jobLabel83').textContent=(k==='fish'&&farm.region===3?'Azure Coast · Fishing':jobNames86[k])+(a.tool?' · '+toolName(k):'');render86(a)
}
function render86(a){
 by('track86').hidden=['draw','pads','bite'].includes(a.mode);pad86.hidden=a.mode!=='draw';
 by('hint86').style.backgroundImage='none';by('hint86').textContent=a.hint;
 const area=by('pads86');area.classList.toggle('bite12',a.buttons[0]==='Hook!');area.replaceChildren();
 a.buttons.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;b.dataset.i=i;b.className=a.mode==='pads'&&(a.kind==='eggs'||i===a.score%a.buttons.length)?'hot86':'';if(a.kind==='eggs'&&a.collected?.has(i)){b.disabled=true;b.textContent='✓'}area.append(b)})
}
function cleanup86(a){
 by('job83').classList.remove('pot12');
 if(a.rod){camera.position.copyFrom(a.eye);camera.setTarget(a.focus);a.angle=a.yaw}
 if(a.direct)stop88();
 box86.hidden=true;by('pads86').replaceChildren();
 if(a.tree)a.tree.trunk.rotation.setAll(0);
 if(a.world&&a.eye){
  if(a.tool)releaseTool52(a);
  else {camera.position.copyFrom(a.eye);camera.setTarget(a.focus)}
  orbit33=null
 }
 if(a.tool&&farm[a.key]>=100)farm[a.key]=0;
 if(a.world&&a.origin)player.position.copyFrom(a.origin)
}

function result86(a){
 train9(a);
 if(!a.tool&&!['pet','fish','photo','cook','fetch','skip'].includes(a.kind))earn86();
 if(a.kind==='water')water83(true);
 if(a.kind==='fetch'){const cb=a.finish;a.finish=()=>cb(a.aim,a.result)}
 end83(true)
}
function beat86(a,n=1){
 a.score+=n;a.last=a.age;
 if(a.world){a.swing=.001;a.length=a.kind==='skip'?.7+skips86*.49:a.kind==='feed'?1.2:.66}
 else if(a.score>=a.need)result86(a);
 else render86(a)
}
function press86(a,i=0){
 if(!a?.job86||a.swing||a.held||suspended)return;
 by('note86').textContent='';
 const k=a.kind;
 if(a.direct==='feed'){a.held=true;a.start=a.age;a.value=0;return}
 if(a.mode==='timing'){
  a.result=1-Math.abs(2*a.value-1);
  if(a.tool){
   a.swing=.001;noise83(760,.2,.055,.24);a.length=({axe:1.08,shovel:1.26,pickaxe:1.12})[k]-.08*farm[k];a.length/=1+(k!=='axe'&&level9()>=10?.2:0)+.15*farm[k+'9'];a.contact=false;a.rock52=null;
   a.dmg=damage86(farm[k],a.value,k);return
  }
  if((k==='skip'||k==='fetch')&&!a.stage){a.aim=a.value;a.stage=1;a.mode='hold';a.value=0;a.hint='Hold for power, release in the green';a.buttons=['Power'];render86(a);return}
  if(a.result<.55){by('note86').textContent='A little closer to centre';return}
  if(k==='cook'||k==='photo')return result86(a);
  beat86(a)
 }else if(a.mode==='hold'){a.held=true;a.value=0;a.start=a.age}
 else if(a.mode==='pads'){
  if(k==='eggs'){a.collected??=new Set();if(a.collected.has(i))return;a.collected.add(i)}
  else if(i!==a.score%a.buttons.length||a.age-(a.last??-1)<.19)return;
  soundCue(370+55*a.score,.11,.04);beat86(a);if(activityNow83===a)render86(a)
 }else if(a.mode==='bite'){
  if(a.age<a.delay)return;
  a.mode='reel';a.value=.5;a.held=true;a.hint='Hold to reel, release to ease · keep tension green';a.buttons=['Reel'];render86(a)
 }else if(a.mode==='reel')a.held=true;
 else if(a.mode==='draw'){a.held=true;if(k==='apple'&&!a.drop)a.drop={x:.14+Math.random()*.72,y:.06}}
}
function release86(a){
 if(!a?.job86||!a.held)return;
 a.held=false;
 if(a.mode!=='hold'&&a.direct!=='feed')return;
 const k=a.kind;a.result=1-Math.abs(a.value*2-1);
 if(k==='skip'||k==='fetch'){
  skips86=1+Math.round(4*a.result);if(k==='skip')a.angle+=(a.aim-.5)*.64
 }else if(k==='feed'?a.value<.99:a.result<.52){by('note86').textContent='Try holding again';a.value=0;return}
 beat86(a)
}
function drawMove86(a,x,y){
 a.cursor=x;if(!a.held||a.swing)return;
 if(a.kind==='shear'){
  const j=Math.floor(3*x)+3*Math.floor(2*y);
  if(!a.spots.has(j)){a.spots.add(j);noise83(3000,.1,.08);beat86(a)}
 }else if(a.kind==='cook'){
  const t=Math.atan2(y-.5,(x-.5)*4);a.stirAngle=t;
  if(Math.abs(shortArc(t-a.score*Math.PI/4))<.52&&Math.hypot(y-.5,(x-.5)*4)>.17){
   soundCue(320+26*a.score,.11,.03);noise83(550,.12,.053);if(++a.score===8){a.held=false;a.mode='timing';a.hint='Stop the heat in the green';a.buttons=['Serve'];render86(a)}
  }
 }else if(a.kind!=='apple'&&((a.score%2===0&&x>.74&&a.fromLeft)||(a.score%2===1&&x<.26))){
  a.fromLeft=x<.26;beat86(a)
 }else if(x<.26)a.fromLeft=true
}
function draw86(a,dt){
 const c=ctx86,k=a.kind;
 c.clearRect(0,0,800,190);
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 if(k==='apple'){
  c.fillStyle='#896040';c.fillRect(0,8,800,12);
  for(let j=0;j<12;j++)dot(25+j*70,6,25,'#6aab50');
  c.fillStyle='#f0b556';c.fillRect(a.cursor*800-72,157,144,19);
  if(a.drop){const b=a.drop;b.y+=dt*(gentle86?.55:.85);dot(b.x*800,b.y*190,15,'#ff5241');
   if(b.y>.76){a.drop=null;if(Math.abs(b.x-a.cursor)<.109)beat86(a);else by('note86').textContent='Tap to shake again'}}
 }else if(k==='shear'){
  for(let j=0;j<6;j++)if(!a.spots.has(j))for(let n=0;n<8;n++)dot(134+266*(j%3)+Math.sin(n)*54,47+95*Math.floor(j/3)+12*Math.cos(n),31,'#fff2cf')
 }else if(k==='cook'){
  pot12(a,c,dt)
 }else{
  const dog=k==='pet',color=dog&&a.dog===1?'#343949':'#ac623b';
  dot(340,48,43,color);dot(460,48,43,color);dot(400,94,87,color);
  for(const x of [368,432]){dot(x,82,12,'#251e22');dot(x+3,78,4,'white')}
  dot(400,133,36,'#f1cfab');dot(400,119,15,'#221918');
  c.fillStyle='#ffdc7d';c.font='bold 55px system-ui';c.fillText(a.score%2?'←':'→',a.score%2?90:650,110);
  dot(800*a.cursor,145,14,'#fff4ab')
 }
}
function point86(e,a){
 const r=pad86.getBoundingClientRect();drawMove86(a,clamp(.5+((e.clientX-r.left)/r.width-.5)/(a.kind==='cook'?4:1),0,.999),clamp((e.clientY-r.top)/r.height,0,.999))
}
window.addEventListener('pointerdown',e=>{
 const a=activityNow83;if(!a?.job86||e.target.closest?.('#cancel83')||e.button>0&&a.kind!=='milk')return;
 if(a.direct)return;
 if(a.mode==='pads'&&!e.target.closest?.('[data-i]')&&a.kind!=='milk')return;
 e.stopImmediatePropagation();e.preventDefault();
 press86(a,Number(e.target.closest?.('[data-i]')?.dataset.i??(e.button===2?1:0)));
 if(a.mode==='draw'&&e.target===pad86){pad86.setPointerCapture(e.pointerId);point86(e,a)}
},true);
pad86.onpointermove=e=>{const a=activityNow83;if(a?.mode==='draw')point86(e,a)};
window.addEventListener('contextmenu',e=>{if(activityNow83?.job86)e.preventDefault()});
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>release86(activityNow83),true);
window.addEventListener('keydown',e=>{
 const a=activityNow83;
 if(!a?.job86){
  if(ride==='boat'&&screen==='play'&&!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.code)){
   const sign=e.code==='ArrowLeft'?-1:1;
   e.stopImmediatePropagation();e.preventDefault();if(sign!==rowSide86&&gameTime>row86-.46){rowSide86=sign;row86=gameTime+.8;water83(true);if(input.forward())earn86()}
  }return
 }
 if(e.code==='Escape')return;
 if(a.direct){e.stopImmediatePropagation();e.preventDefault();return}
 if(e.code==='Tab'||e.target===by('cancel83')&&e.code==='Enter')return;
 e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
 if(a.mode==='draw'){
  const x=e.code==='ArrowLeft'?0:e.code==='ArrowRight'?1:null;
  if(a.kind==='apple'){if(x===null)press86(a);else a.cursor=clamp(a.cursor+(x?1:-1)*.1,0,1)}
  else if(a.kind==='cook'&&e.code==='Space'){a.held=true;drawMove86(a,.5+.1*Math.cos(a.score*Math.PI/4),.5+.4*Math.sin(a.score*Math.PI/4))}
  else if(a.kind==='shear'&&/^Digit[1-6]$/.test(e.code)){const j=+e.code.at(-1)-1;a.held=true;drawMove86(a,(j%3+.5)/3,(Math.floor(j/3)+.5)/2)}
  else if(x!==null){a.held=true;drawMove86(a,x,.5)}
 }else if(['Space','Enter','ArrowLeft','ArrowRight'].includes(e.code)||/^Digit[1-5]$/.test(e.code))press86(a,e.code==='ArrowRight'?1:e.code.startsWith('Digit')?+e.code.at(-1)-1:0)
},true);
window.addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code))release86(activityNow83)},true);

function impact86(a){
 if(a!==activityNow83||a.contact)return;
 const k=a.kind,perfect=a.result>=(k!=='axe'&&level9()>=5?.8:.88);
 if(perfect)a.perfect9=true;
 a.contact=true;a.score=Math.min(100,Math.round((a.score+a.dmg)*100)/100);farm[a.key]=a.score;
 const msg=earn86(perfect);if(a.score<100)save(a);
 by('note86').textContent=msg+'−'+a.dmg+' · '+(Math.round((100-a.score)*100)/100)+' HP left';
 strike47(k,perfect);
}
function frame86(a,dt){
 const k=a.kind;dt=Math.min(.1,dt);a.age+=dt;
 const speed=gentle86?.56:1;
 if(a.swing){
  // A fast upgraded swing must still arrive at the stance before the strike.
  const next=a.swing+dt,contact=.56*a.length;
  a.swing=a.tool&&!a.contact&&next>=contact?Math.min(contact, Math.max(.001,contact+Math.min(0,a.age-.42))):next
 }
 const u=a.tool&&a.swing>=.56*a.length&&!a.contact?.56:a.swing?Math.min(1,a.swing/a.length):0;
 if(!a.swing){
  if(a.tool&&k!=='axe'&&farm.assist9&&level9()>=20&&a.age>.42){a.value=.35;press86(a)}
  if(a.mode==='timing'){a.phase+=dt*speed*(a.tool?1.65:1.14);a.value=1-Math.abs(a.phase%2-1)}
  if((a.mode==='hold'||a.direct==='feed')&&a.held){
   a.value=Math.min(1,(a.age-a.start)*speed/(k==='feed'?.8:1.5));
   if(k==='feed'&&a.value===1)release86(a)
  }
  if(a.mode==='draw'){draw86(a,dt);if(activityNow83!==a)return}
  if(a.mode==='bite'){
   const left=clamp(1-(a.age-a.delay)*speed/1.6,0,1),bar=by('hint86');
   bar.style.backgroundImage=a.age<a.delay?'none':'linear-gradient(to right,#d992312e '+left*100+'%,transparent 0)'
  }
  if(a.mode==='bite'&&a.age>=a.delay){
   if(a.age>a.delay+1.6/speed){a.biteRipple53=false;a.delay=a.age+1.4;a.hint='Wait for the next bite…';a.buttons=['Wait'];render86(a)}
   else if(!a.dip||a.dip!==a.delay){a.dip=a.delay;water83(true);a.hint='Hook now · Tap or press Space';a.buttons=['Hook!'];render86(a)}
  }else if(a.mode==='reel'){
   a.value=clamp(a.value+dt*speed*(a.held?.61:-.44),0,1);
   const tension=Math.abs(a.value-.5)<.24?'Steady · Keep tension in the green':a.value>.5?'Too tight · Release':'Slack line · Hold to reel';
   if(a.hint!==tension)by('hint86').textContent=a.hint=tension;
   if(Math.abs(a.value-.5)<.24)a.score+=dt*.45;
   if(a.score>=1)return result86(a)
  }
 }
 if(a.rod)fishFrame12(a);
 if(a.direct==='sow')sow88(a,u);
 else if(a.direct==='shear')shear88(a);
 else if(a.world)pose86(a,u);
 by('pin86').style.left=a.value*100+'%';
 by('seconds83').textContent=a.tool?(Math.round((100-a.score)*100)/100)+' HP':a.need>1?a.score+' / '+a.need:'';
 by('work83').value=a.tool?1-a.score/100:a.score/a.need;
 by('power86').textContent='Stamina '+Math.round(energy)+' / '+capacity86()+'  ·  Work '+farm.effort86%10+'/10  ·  Perfect '+farm.perfect86%5+'/5  ·  Combo '+farm.combo86+'/3';
 if(u>=1){a.swing=0;if(a.score>=a.need)return result86(a);a.value=0}
}
function pose86(a,u){
 const {kind:k,angle:y,origin:p}=a,arms=swimRig;
 const mix=smoothWeight(Math.min(1,a.age/.42)),sn=Math.sin(y),cs=Math.cos(y);
 const pos=(x,h,z)=>new V(player.position.x+x*cs+z*sn,h,player.position.z-x*sn+z*cs);
 const s=(l,r)=>smoothWeight(clamp((u-l)/(r-l),0,1));
 const wind=s(0,.38),drive=s(.38,.56),release=s(.66,1),hit=drive-release;
 const recoil33=a.tool&&!reduced.matches?.083*Math.sin(Math.PI*s(.56,.74)):0;
 const lift=wind-drive,arc=Math.sin(Math.PI*u),burst=clamp((u-.56)/.44,0,1);
 player.rotation.y=y;
 if(a.care){
  const enter=smoothWeight(a.age/.46),progress=(a.score-(a.swing?1-u:0))/a.need;
  a.ready88=enter>.95;
  careFrame84(a,k==='brush'?.21*enter+.79*progress:a.swing?.53+.47*u:.21*enter+a.value*.32);return
 }
 if(k==='skip'){
  const t=u*a.length,throwing=Math.min(1,t/.68),flight=Math.max(0,(t-.68)/.49),j=Math.floor(flight),f=flight-j;
  if(arms){arms[1].rotation.x=arc*(1-2.7*throwing);arms[1].rotation.z=-.84*arc}
  a.stone.position.copyFrom(pos(-.3*(1-throwing),.1+.81*Math.max(0,1-flight)+.66*Math.sin(Math.PI*f)/(j+1),.48+flight*1.26));
  if(j>0&&a.skip!==j){a.skip=j;splash(a.stone.position,'92e1ef');soundCue(590+j*80,.115,.04)}
 }else if(a.tool){
  V.LerpToRef(p,a.stance,mix,player.position);
  const axe=k==='axe',dig=k==='shovel',scoop=s(.57,.75)-release;
  if(!a.chips){a.chips=a.props.slice(-5);if(axe){
   for(const m of a.chips)m.dispose();a.chips=[];
   for(let j=0;j<8;j++){const w=workshop();w.box(0,0,0,.035,.048,.123,j%2?'fbbb60':'d78b45');const m=w.finish('Pine chips');m.layerMask=portMask;a.chips.push(m);a.props.push(m)}
   const w=workshop();w.box(0,0,0,.62,.105,.094,'f5bd75');a.notch=w.finish('Axe cut');a.notch.layerMask=portMask;a.props.push(a.notch)
  }}
  heldTool.setEnabled(true);
  player.rotation.y=y+(axe?-.82*lift+.42*hit:dig?-.68*scoop:.12*arc);
  player.rotation.x=axe?.06+.17*hit:dig?.12+.32*hit-.22*scoop:.1-.18*lift+.43*hit;
  // Ground both boots while the trunk folds. Counter the pelvis pitch
  // with the thighs, leaving a small stagger for the leading foot.
  const crouch=(dig?.5:axe?.21:.37)*hit+.1*lift;
  player.position.y=.623*(1-Math.cos(player.rotation.x))-.518*(1-Math.cos(crouch));
  for(let j=0;j<2;j++){
   petRig[3+j].rotation.x=-player.rotation.x-crouch+(j?1:-1)*.085*hit;
   petRig[5+j].rotation.x=2*crouch
  }
  if(arms){arms[0].rotation.x=-.6-(dig?.58*hit:1.3*lift);arms[0].rotation.z=-.37*arc;arms[1].rotation.x=0}
  farmArm.rotation.x=axe?-1.1-1.28*lift-.49*hit:dig?-.9-.37*lift-.59*hit-.22*scoop:-.91-1.87*lift+.08*hit;
  farmArm.rotation.z=axe?.86*lift-.29*hit:dig?-.45*scoop:0;
  farmGrip.rotation.x=axe?-.19+.39*lift-.12*hit:dig?-.18*hit-.56*scoop:-.42+.22*hit;
  farmArm.rotation.x-=recoil33;
  farmGrip.rotation.x+=recoil33*.65;
  farmGrip.rotation.z=axe?-.18-.44*hit:dig?.24*scoop:0;
  farmGrip.rotation.y=0;heldTool.scaling.setAll(1);
  if(dig){
   // Keep the blade aligned with the bed as the shoulder moves.
   const wrist=farmGrip.computeWorldMatrix(true).getTranslation();
   const reach=pos(-.23-.52*scoop,.31+.24*lift-.15*hit+.54*scoop,.93+.26*hit);
   const dir=V.TransformNormal(reach.subtract(wrist),B.Matrix.Invert(farmGrip.parent.getWorldMatrix())).normalize();
   farmGrip.rotation.z=Math.asin(clamp(dir.x,-1,1));
   farmGrip.rotation.x=Math.atan2(-dir.z,-dir.y);
  }
  contact52(a,u);
  if(axe){
   a.notch.position.set(a.x-.49*sn,.88,a.z-.49*cs);a.notch.rotation.y=y;a.notch.scaling.set(a.score/100,a.score/80,1);
   a.tree.trunk.rotation.x=.021*cs*Math.sin(10*burst)*(1-burst);a.tree.trunk.rotation.z=-.021*sn*Math.sin(10*burst)*(1-burst)
  }
  a.chips.forEach((m,i)=>{
   const f=dig?clamp((u-.68)/.32,0,1):burst;
   m.setEnabled(f>0&&f<1);
   if(m.isEnabled()){m.position.copyFrom(pos((dig?-.95:(i-3)*.24)*f,(axe?.88:.10)+(.48+i*.055)*Math.sin(Math.PI*f)-.1*f,1.02-.45*f));m.rotation.set(i+f*9,f*4,i);m.scaling.setAll(1-f*f)}
  })
 }else{
  const bend=k==='harvest'&&!a.swing?a.value:arc;
  const gather=k==='harvest'||k==='sow';
  player.rotation.x=(gather?.49:.58)*bend;player.position.y=-(gather?.246:.2)*bend;
  if(gather){
   player.rotation.y=y+.145*bend;
   if(arms){arms[0].rotation.x=-.76*bend;arms[0].rotation.z=-.21*bend}
  }
  petRig[3].rotation.x=petRig[4].rotation.x=-.64*bend;petRig[5].rotation.x=petRig[6].rotation.x=1.18*bend;
  if(gather){petRig[4].rotation.x=-.92*bend;petRig[6].rotation.x=1.63*bend}
  if(arms){arms[1].rotation.x=-.92*bend;arms[1].rotation.z=k==='reap'?Math.sin(u*6.28):.42*bend}
  if(a.bundle){
   const shift=(a.score-.5)/a.need-.5;
   a.props.slice(-5).forEach((m,i)=>{
    const f=clamp((u-.36)/.64,0,1);m.setEnabled(f>0&&f<1);
    if(m.isEnabled()){m.position.copyFrom(pos(shift+(i-2)*.13*f,.28+.35*Math.sin(Math.PI*f),.85));m.scaling.setAll((1-f)*(k==='sow'?.37:.9))}
   });
   a.bundle.position.copyFrom(pos(-.19+shift*bend,.77-.54*bend,.54));a.bundle.scaling.setAll(bend)}
  if(a.sickle){a.sickle.position.copyFrom(pos(.54*Math.sin(6.28*u),.8-.35*bend,.62));a.sickle.rotation.z=1.28*Math.sin(u*6.28)}
  if(u>.41&&!a.sound){cropSound55(k);a.sound=true}if(u===0)a.sound=false
 }
 const side=k==='skip'?2.34:k==='shovel'?1.05:1.33,knock=a.tool&&a.result>.87?.045*Math.sin(12*burst)*(1-burst):0;
 const eye=pos(3.28*Math.sin(side),1.86+knock,3.28*Math.cos(side));
 V.LerpToRef(a.eye,eye,mix,camera.position);camera.setTarget(V.Lerp(a.focus,pos(0,innerWidth<1000?.41:.89,k==='skip'?2.1:.55),mix))
}

// A forest bird stays in world space while the player frames a photograph.
function birds86(){
 for(const [x,z,yaw] of [[1.45,96,-1.2],[-1.58,105,.83],[1.63,111,-2.1]]){
  const w=workshop();
  w.ball(0,.12,0,.36,.35,.49,'125784');w.ball(0,.13,.114,.32,.32,.389,'f4ac32');
  w.ball(0,.32,.15,.32,.28,.32,'143854');w.form([[.272,0,.452,.046,.04],[.337,0,.447,.029,.024],[.483,0,.428,.003,.003]],'dd6a22',true,.8,14);
  w.ball(0,.126,-.241,.154,.099,.364,'18426b');
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const h=.32-.042*j;
    w.form([[-.283+.041*j,s*.092,h-.064,.005,.011],[-.114,s*.157,h,.048,.042],[.047,s*.156,h+.018,.053,.038],[.131,s*.129,h+.033,.019,.023]],['0c557d','157499','15afbf'][j],true,.94,12)
   }
   w.ball(s*.128,.437,.215,.053,.057,.059,'151d23');w.ball(s*.14,.466,.226,.018,.016,.017,'ffffff');
   w.disc(s*.083,0,0,.025,.161,.025,'e2952a')
  }
  const bird=w.finish('Kingfisher');refine455(bird,7576/(bird.getTotalIndices()/3));bird.position.set(x,0,z);bird.rotation.y=yaw;bird.layerMask=portMask;layers8.push(bird)
 }
}

function pot12(a,c,dt){
 c.clearRect(0,0,520,520);c.save();c.translate(260,260);
 const disc=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const grad=c.createRadialGradient(-40,-60,20,0,0,212);grad.addColorStop(0,'#ffc253');grad.addColorStop(1,'#a63a17');
 for(const s of [-1,1]){disc(s*217,0,40,'#cc9966');disc(s*217,0,22,'#183637')}
 for(const [r,col] of [[228,'#6f3823'],[220,'#ffc98b'],[209,'#693017'],[202,grad]])disc(0,0,r,col);
 const target=a.score*Math.PI/4;
 a.spoon=(a.spoon??0)+shortArc((a.stirAngle??target)-(a.spoon??0))*(1-Math.exp(-13*dt));
 for(let i=0;i<38;i++){
  const t=i*2.4+a.spoon*.63+a.age*.21,r=28*Math.sqrt(i);
  c.save();c.rotate(t);c.translate(r,0);c.rotate(i+a.age*.5);c.fillStyle=['#fff2bb','#498342','#ff7836','#f6d6a6'][i%4];c.fillRect(-12,-7,24,15);c.restore();
  disc(r*Math.cos(i*9),r*Math.sin(i*9),4+3*Math.sin(a.age*5+i),'#ffefbc88')
 }
 for(let i=0;i<8;i++)disc(147*Math.cos(i*.7854),147*Math.sin(i*.7854),i===a.score?18:7,i===a.score?'#fff7bf':'#ffffff85');
 const x=142*Math.cos(a.spoon),y=142*Math.sin(a.spoon);
 c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(215,-226);c.lineWidth=26;c.strokeStyle='#793919';c.stroke();c.lineWidth=17;c.strokeStyle='#eda35b';c.stroke();
 disc(x,y,32,'#ffce84');disc(x,y,23,'#9f5429');
 const t=target;disc(147*Math.cos(t),147*Math.sin(t),18,'#123f36');disc(147*Math.cos(t),147*Math.sin(t),12,'#ffed80');
 c.restore()
}
function cast12(a){
 a.eye=camera.position.clone();a.focus=a.origin.add(new V(0,1,0));
 a.angle=farm.region===3?0:Math.atan2(-5.1-a.origin.x,22.7-a.origin.z);
 heldTool?.setEnabled(false);
 const prop=(name,draw)=>{const w=workshop();draw(w);const m=w.finish(name);m.layerMask=camera.layerMask;a.props.push(m);return m};
 a.rod=prop('Bamboo rod',w=>{for(let i=0;i<8;i++){const r=.051-i*.004;w.disc(0,i*.235,0,r,.24,r,i%2?'cc8837':'f7c96c')}w.ball(.06,.17,0,.15,.15,.07,'30474d')});
 a.line=prop('Silk line',w=>w.disc(0,0,0,.012,1,.012,'fff6db'));
 a.float=prop('Bream float',w=>{w.ball(0,0,0,.18,.22,.18,'fff9db');w.disc(0,.11,0,.12,.16,.12,'e83821')});
 a.catch=prop('Silver bream',w=>{w.ball(0,0,0,.18,.27,.53,'85dae4');w.ball(0,0,-.26,.08,.24,.13,'238ba5');w.ball(.079,.05,.1,.044,.044,.044,'102534')})
}
function fishFrame12(a){
 const t=a.age,y=a.angle,s=Math.sin(y),c=Math.cos(y),p=a.origin;
 const at=(x,h,z)=>new V(p.x+x*c+z*s,p.y+h,p.z+z*c-x*s);
 const cast=smoothWeight(clamp((t-.26)/.62,0,1)),bite=a.mode==='bite'&&t>=a.delay,reel=a.mode==='reel',pull=reel?a.score:0;
 const pitch=.45+cast*.84-.66*Math.sin(Math.min(1,t/.59)*Math.PI)-pull*.73+.045*Math.sin(t*(reel?16:3));
 player.rotation.y=y;swimRig[1].rotation.x=-Math.PI+pitch;swimRig[0].rotation.x=-1.06-.23*Math.sin(t*8)*Number(reel);
 const hand=at(-.27,1.24+.48*Math.cos(pitch),.48*Math.sin(pitch));
 a.rod.position.copyFrom(hand);a.rod.rotation.set(pitch,y,0);
 const tip=hand.add(new V(s*Math.sin(pitch),Math.cos(pitch),c*Math.sin(pitch)).scale(1.88));
 const bob=V.Lerp(tip,at(-.33+.23*Math.sin(t*4)*pull,.07+.044*Math.sin(t*6)-(bite?.19:0)+Math.max(0,pull-.76)*4,4.3-3.24*pull),cast);
 if(cast===1&&!a.wet){a.wet=true;ripple87(bob);splash(bob,'92e1ef');water83(true)}
 if(bite&&!a.biteRipple53){a.biteRipple53=true;ripple87(bob)}
 a.float.position.copyFrom(bob);a.line.position.copyFrom(tip);
 const v=bob.subtract(tip);a.line.scaling.y=v.length();a.line.rotation.set(Math.atan2(Math.hypot(v.x,v.z),v.y),Math.atan2(v.x,v.z),0);
 a.catch.setEnabled(pull>.7);a.catch.position.copyFrom(bob);a.catch.rotation.set(-1,y,.4*Math.sin(t*23));
 const f=smoothWeight(clamp(t/.65,0,1));
 camera.position.copyFrom(V.Lerp(a.eye,at(3.45,2.6,-2.28),f));camera.setTarget(V.Lerp(a.focus,at(0,.84,1.94),f))
}
