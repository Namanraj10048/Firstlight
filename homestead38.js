// Layout is independent of production records. Indexes retain their original identities.
const copy37=a=>a.map(p=>p.slice()),original37=copy37([...sites19,...yard35.slice(0,10),[-2.15,-1.12]]);
let room37=0,turn37=Array(11).fill(0),bed37=original37[25].slice(),undo37=null;
const areas37=[[-3,1.5,-1.5,2.25],[10,15.4,25.55,29],[16.7,21,23.35,28.8],[-2.9,-1.9,-1.65,.2]];
const type37=i=>i<3?0:i<15?1:i<25?2:3;
const pos37=i=>i<15?sites19[i]:i<25?yard35[i-15]:bed37;
const save37=()=>({xy:copy37([...sites19,...yard35.slice(0,10),bed37]),turn:turn37.slice(),room:room37});
function inside37(i,x,z){
 const [a,b,c,d]=areas37[type37(i)];
 if(x<a||x>b||z<c||z>d)return false;
 if(i<3)return roomFree(x,z)&&Math.abs(x)>.93&&!(x< -1.46&&z<.8)&&!(x>0&&z<.35);
 if(i<15)return true;
 if(i<25)return x<=17.45||x>=20.35;
 return true
}
function valid37(s){
 const {xy,turn,room}=s.layout37;
 return Array.isArray(xy)&&xy.length===26&&xy.every((p,i)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&inside37(i,...p))&&
 Array.isArray(turn)&&turn.length===11&&turn.every(v=>Number.isInteger(v)&&v>=0&&v<4)&&Number.isInteger(room)&&room>=0&&room<=4&&(!room||s.indoors&&!s.farm.home&&!s.farm.shop&&!s.farm.shed85&&!s.farm.region&&s.farm.house19>=room+1)
}
function load37(layout){
 const data=layout||{xy:original37,turn:Array(11).fill(0),room:0};
 data.xy.forEach(([x,z],i)=>{const a=pos37(i);a[0]=x;a[1]=z});
 turn37=data.turn.slice();room37=data.room;undo37=null;
 if(typeof clock35!=='undefined')clock35=-1
}
function list37(t){
 const buttons=[];
 for(let i=0;i<26;i++)if(type37(i)===t){
  const v=farm['site19_'+i],name=i===25?'Bed':i>=15?machines20[i-15]:v?piece19(v):'Add furnishing';
  if(i<15&&!v&&buttons.some(b=>b[0]==='Add furnishing'))continue;
  buttons.push([name,()=>i<15&&!v?catalog37(i):edit37(i,v),'pick37_'+i])
 }
 if(undo37)buttons.push(['Undo last change',revert37,'undo37']);
 book82(['Cottage furnishings','Garden design','Workshop layout','Bedroom'][t],'Choose a piece. Tap the map to move it. Shaded areas stay clear.',buttons,home19,true)
}
function catalog37(i){
 book82('Choose a design','Nothing is spent until you confirm.',decor19.flatMap(([n,c,w],j)=>(j>=3)===(i>=3)?[[n+' · '+c+'c + '+w+' wood',()=>edit37(i,j*4+1),'design37_'+j]]:[]),()=>list37(type37(i)))
}
function safe37(i,x,z){
 if(!inside37(i,x,z))return false;
 const t=type37(i),p=player.position;
 if(t===0&&atHome37()&&!room37||t===3&&room37===1||!indoors&&!farm.region&&(t===1||t===2)){
  if(Math.hypot(p.x-x,p.z-z)<(t===3?1.7:.87))return false
 }
 for(let j=0;j<25;j++)if(j!==i&&type37(j)===t&&(j>=15||farm['site19_'+j])){
  const [a,b]=pos37(j);if(Math.hypot(a-x,b-z)<[.9,1.43,1.26][t])return false
 }
 return true
}
function revert37(){
 const u=undo37;if(!u)return;
 const {i,v,xy,turn,coins,wood}=u;
 if(farm.coins+coins<0||farm.wood+wood<0||farm.wood+wood>24||((i>=15||v)&&!safe37(i,...xy)))return book82('Cannot undo','Move clear of the previous position and check your wood and coins.',[],home19);
 farm.coins+=coins;farm.wood+=wood;pos37(i).splice(0,2,...xy);
 if(i<15)farm['site19_'+i]=v;else turn37[i-15]=turn;
 undo37=null;clock35=-1;commit20(home19)
}
function edit37(i,v){
 const t=type37(i),key='site19_'+i,old=farm[key],paid=i<15&&old;
 const [name,c,w]=i===25?['Bedroom bed',0,0]:i>=15?[machines20[i-15],0,0]:decor19[(v-1)>>2];
 const [a,b,l,h]=areas37[t],span=Math.max(b-a,h-l)+1.5;
 let [x,z]=pos37(i),turn=i<15?(v-1)%4:turn37[i-15],snap=true;
 const back=()=>list37(t);
 function commit(remove=false){
  if(!remove&&!safe37(i,x,z))return;
  const dc=remove?c:paid?0:-c,dw=remove?w:paid?0:-w;
  if(farm.wood+dw>24||farm.wood+dw<0||farm.coins+dc<0)return;
  undo37={i,v:old,xy:pos37(i).slice(),turn:turn37[i-15],coins:-dc,wood:-dw};
  farm.coins+=dc;farm.wood+=dw;
  if(i<15)farm[key]=remove?0:1+((v-1)&~3)+turn;else turn37[i-15]=turn;
  if(!remove)pos37(i).splice(0,2,x,z);
  clock35=-1;commit20(back)
 }
 farmPanel(name,'Choose a clear spot.',[['Confirm',()=>commit(),'place37'],...(paid?[['Dismantle · refund '+c+' coins + '+w+' wood',farm.wood+w<=24?()=>commit(true):null,'refund37']]:[])],back);
 const el=by('counter'),info=el.querySelector('p'),box=document.createElement('div'),map=document.createElement('canvas');
 box.style.cssText='display:flex;flex-direction:column;min-width:0;min-height:max-content';el.lastElementChild.textContent='Cancel';info.after(box);box.append(map);
 map.width=map.height=400;map.style.cssText='width:min(100%,29dvh);height:auto;aspect-ratio:1;position:static;display:block;margin:0 auto 8px;border-radius:15px;touch-action:none;cursor:crosshair';
 const ctx=map.getContext('2d'),scale=400/span,X=u=>200+(u-(a+b)/2)*scale,Z=u=>200+((h+l)/2-u)*scale;
 const nav=document.createElement('div');nav.className='tabs34';box.append(nav);
 for(const [label,fn] of [['←',()=>x-=snap?.25:.05],['↑',()=>z+=snap?.25:.05],['↓',()=>z-=snap?.25:.05],['→',()=>x+=snap?.25:.05],['Rotate',()=>turn=(turn+1)%4],['Snap on',()=>snap=!snap]]){
  const btn=document.createElement('button');btn.textContent=label;btn.style.flexBasis='26%';btn.onclick=()=>{fn();draw()};nav.append(btn)
 }
 function draw(){
  x=Math.round(x*100)/100;z=Math.round(z*100)/100;
  const ok=safe37(i,x,z),afford=paid||farm.coins>=c&&farm.wood>=w;
  info.textContent=(ok?afford?'Clear':'Need materials':'Blocked')+' · '+x+', '+z+' · '+turn*90+'°';
  by('place37').disabled=!ok||!afford;by('place37').textContent=i>=15||paid?'Save position':'Build · '+c+' coins + '+w+' wood';
  nav.lastChild.textContent=snap?'Snap on':'Snap off';
  ctx.fillStyle='#243f37';ctx.fillRect(0,0,400,400);
  for(let u=a;u<=b+.001;u+=.125)for(let r=l;r<=h+.001;r+=.125)if(inside37(i,u,r)){
   ctx.fillStyle='#79a471';ctx.fillRect(X(u)-scale/16,Z(r)-scale/16,scale*.13,scale*.13)
  }
  for(let j=0;j<25;j++)if(type37(j)===t&&i!==j&&(j>=15||farm['site19_'+j])){
   const [u,r]=pos37(j);ctx.fillStyle='#e3bd86';ctx.fillRect(X(u)-.42*scale,Z(r)-.42*scale,.84*scale,.84*scale)
  }
  ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(turn*Math.PI/2);ctx.scale(scale,scale);
  ctx.fillStyle=ok?'#a8ffddb0':'#ff725ba6';ctx.fillRect(-.51,-.4,1.02,.8);
  ctx.strokeStyle='#fff3c7';ctx.lineWidth=.033;
  if(t===3||t===1&&((v-1)>>2)===5)ctx.strokeRect(-.55,-.68,1.1,1.36);
  else if(t===1&&((v-1)>>2)===4){for(const k of [-.12,.12])ctx.strokeRect(-.65,k,.13+1.17,.05)}
  else ctx.strokeRect(-.45,-.32,.9,.64);
  ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(0,-.38);ctx.lineTo(.19,.09);ctx.lineTo(-.19,.09);ctx.fill();ctx.restore();
  ctx.fillStyle='#fff9ce';ctx.font='bold 19px system-ui';ctx.textAlign='center';ctx.fillText(['Cottage','Garden','Work lane','Bedroom'][t]+'   •   N ↑',200,29);
  ctx.font='16px system-ui';ctx.fillText('Drag to move  ·  Green is buildable',200,390)
 }
 map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag(e)};
 map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))drag(e)};
 function drag(e){
  const r=map.getBoundingClientRect(),step=snap?.25:.01;
  x=Math.round(((a+b)/2+((e.clientX-r.left)/r.width-.5)*span)/step)*step;
  z=Math.round(((l+h)/2-((e.clientY-r.top)/r.height-.5)*span)/step)*step;draw()
 }
 draw()
}

const names37=['Main cottage','Bedroom','Workshop','Upper room','Balcony'];
const atHome37=()=>indoors&&!farm.home&&!farm.shop&&!farm.shed85&&!farm.region;
function floor37(x,z){return Math.abs(x)<3.83&&Math.abs(z)<2.62}
function clear37(x,z){
 if(room37===3&&Math.abs(x)>1.88&&z< -1.25)return false;
 if((room37===1&&x>2.5||room37===2&&Math.abs(x)>2.5)&&z<-.69)return false;
 if(room37===1){
  const [u,v]=bed37,r=turn37[10]%2;
  if(Math.abs(x-u)<(r?1.35:.91)&&Math.abs(z-v)<(r?.91:1.35))return false
 }
 return !(z< -1.46&&Math.abs(x)<1.2)
}
function near37(){
 const {x,z}=player.position;
 if(Math.hypot(x-1.58,z+.94)<1.05&&!room37&&farm.house19>=2)return 6;
 if(!room37)return -1;
 if(z>1.45&&Math.abs(x)<1.4)return 7;
 if(room37===1&&Math.hypot(x-bed37[0],z-bed37[1])<2.15)return 1;
 if(z<-.45&&Math.abs(x)<1.59)return 6;
 return -1
}
function label37(i){return i===7?'Return to cottage':i===6?['Cottage rooms','Move the bed','Use workshop','Stairs & balcony','Return upstairs'][room37]:furnishings[i][4]}
function interact37(){
 if(!atHome37())return roomTalk();
 const i=roomNear();
 if(i===7)return go37(0);
 if(i===6)return [roomMenu37,()=>edit37(25),craft20,roomMenu37,()=>go37(3)][room37]();
 if(!room37||i===1)return roomTalk()
}
function roomMenu37(){
 book82('Cottage rooms',atHome37()?'Walk to the green mat in any room to return to the main cottage.':'Enter your cottage to travel between rooms.',names37.flatMap((n,i)=>i!==room37&&i<farm.house19?[[n,atHome37()?()=>go37(i):null,'room37_'+i]]:[]).concat(farm.house19>=2?[['Arrange bedroom bed',()=>edit37(25),'bed37']]:[]),()=>{})
}
function go37(i){
 if(!atHome37()||i>=farm.house19)return;
 return passage(()=>{room37=i;settle(0,1.34,Math.PI);rooms37()},false,true)
}
let interior37,stairs37,wing37,cot37;
function rooms37(){
 if(!roomBuilt)return;
 if(!interior37){
  interior37=scene.getMeshByName('Marigold interior');
  const w=workshop();for(let j=0;j<4;j++)w.box(1.78,0,-1.03-j*.17,.75,.14+j*.17,.18,w.oak);
  w.beam(2.16,.56,-.91,2.16,1.18,-1.62,.07,w.gold);
  stairs37=w.finish('Landing');stairs37.layerMask=0x10000000
 }
 const n=atHome37()?room37:0;
 interior37.setEnabled(!n);stairs37.setEnabled(atHome37()&&!n&&farm.house19>=2);
 if(!n){wing37?.setEnabled(false);cot37?.setEnabled(false);return}
 built19.skin?.setEnabled(false);built19.slice(0,3).forEach(b=>b?.mesh?.setEnabled(false));
 if(wing37?.room!==n){
  wing37?.dispose();const w=workshop(),{box,ball,beam,disc,timber,oak,cream,pine,gold}=w;
  for(let j=0;j<22;j++)box(0,-.13,-2.91+j*.28,8.48,.13,.275,j%2?'b27b54':'ae7351');
  box(0,.006,2.39,2.18,.032,.88,pine);
  for(let j=-3;j<=3;j++)box(j*.28,.043,2.39,.038,.01,.8,gold);
  if(n!==4){
   box(0,0,-3,8.48,3.45,.14,['', 'e7b8a3','93b7a0','a2c1ce'][n]);
   for(const s of [-1,1]){
    box(s*4.19,0,0,.14,2.93,6,cream);
    box(s*2.38,1.17,-2.87,1.65,1.48,.08,'91cce2');
    for(const j of [-1,0,1])box(s*2.38+j*.81,1.14,-2.79,.064,1.55,.08,timber);
    for(const j of [1.13,1.9,2.65])box(s*2.38,j,-2.78,1.72,.067,.08,timber);
    w.flowers(s*2.4,.89,-2.66)
   }
   box(0,.012,.11,3.7,.035,2.45,n===1?'ad5151':'407668');
   box(0,.05,.11,3.42,.019,2.21,'dfb472');
   box(0,.072,.11,3.28,.01,2.08,n===1?'ad5151':'407668')
  }else{
   box(0,-8,-12,52,21,.2,'aadff4');
   box(0,-2,-9,38,.21,12,'86b96f');
   for(let j=-10;j<=10;j++)box(j*.41,0,-2.92,.092,1.15,.092,oak);
   box(0,1.11,-2.92,8.52,.14,.15,timber);
   for(let j=-6;j<=6;j++){ball(j*1.84,-1,-8-Math.cos(j)*2,4,4.5,4,j%2?'75aa68':'acbc67')}
   for(const s of [-1,1]){box(s*4.09,.88,0,.13,.16,6,oak);for(let j=-3;j<=3;j++)w.flowers(s*3.89,0,j*.77)}
  }
  if(n===3){
   for(const s of [-1,1]){
    box(s*2.96,0,-1.97,1.78,1.74,.6,timber);
    for(let k=0;k<3;k++){
     box(s*2.96,.1+k*.54,-1.63,1.75,.09,.18,oak);
     for(let j=-4;j<=4;j++)box(s*2.96+j*.17,.19+k*.54,-1.66,.143,.32+.1*Math.cos(k+j),.29,[gold,pine,'b56143','e8c381'][(j+k+5)%4])
    }
   }
   for(let j=0;j<6;j++)box(0,0,-1.72-j*.2,1.35,.18+j*.2,.22,oak)}
  else{
   box(0,.74,-2.15,2.18,.13,.78,oak);
   for(const s of [-1,1])for(const a of [-.28,.28])box(s*.9,0,-2.15+a,.1,.76,.1,timber);
   for(let j=-3;j<=3;j++)if(n===2){box(j*.28,.88,-2.19,.23,.19,.39,j%2?gold:pine);beam(j*.28,1.32,-2.84,j*.28+.12,2.14,-2.84,.07,timber)}
   else w.flowers(j*.29,.88,-2.21)
  }
  if(n===1||n===2){
   for(const s of (n===1?[1]:[-1,1])){
    box(s*3.37,0,-1.42,1,.96,.77,timber);
    for(let j=0;j<3;j++){box(s*3.37,.05+j*.31,-1.02,.92,.26,.07,oak);ball(s*3.37,.18+j*.31,-.97,.1,.1,.08,gold)}
    disc(s*3.37,.96,-1.42,.14,.39,.14,gold);w.solid(s*3.37,1.23,-1.42,.57,.41,.57,'ffdf92',[[0,1],[1,.51]])
   }
  }
  wing37=w.finish(names37[n]);wing37.room=n;wing37.layerMask=0x10000000
 }
 wing37.setEnabled(true);
 if(!cot37){
  const w=workshop();w.box(0,0,0,1.32,.42,2.1,w.timber);w.box(0,.42,0,1.33,.22,2.09,w.cream);
  w.box(0,.63,.3,1.36,.15,1.46,'477775');w.box(0,.77,-.33,1.34,.04,.13,w.gold);
  w.ball(0,.74,-.73,1.06,.29,.47,'fff4db');w.box(0,0,-1.08,1.45,1.03,.14,w.oak);
  cot37=w.finish('Guest bed');cot37.layerMask=0x10000000
 }
 cot37.setEnabled(n===1);cot37.position.set(bed37[0],0,bed37[1]);cot37.rotation.y=turn37[10]*Math.PI/2
}

// Seasonal scenes borrow existing residents and restore their exact outdoor transforms.
let fair38=null;
const program38=[
 [['Rose','Daisy','Iris'],[0,1,2,1,0],['Follow the roses','Carry a daisy','Visit the iris arch','Add daisies','Finish at the rose arch']],
 [['Left','Centre','Right'],[1,0,2,2,1],['Launch','Round the red buoy','Cross the pond','Pass the gold buoy','Return to the jetty']],
 [['Slice','Stir','Serve'],[0,1,0,1,2,2],['Slice the apples','Stir the pot','Slice the pears','Fold in the pears','Serve the first bowl','Pass the last bowl']],
 [['Low','Middle','High'],[0,2,1,0,1,2],['Pip leads','Elias answers','Martha joins','Rowan leads','Together','Final lantern']]
];
function start38(i){
 if(fair38||screen!=='play'||indoors||farm.region||ride||!fairDay23()||clock.read().index!==i||farm['fest23_'+i]===day69()||Math.hypot(player.position.x-4,player.position.z-23)>=3)return festival23();
 if(atFestival(farm.stage)||meetingActive||farm.stage===15||farm.stage===16)return book82('Firstlight Gathering','Finish the gathering scene before joining the seasonal event.',[],festival23);
 const [names,sequence,calls]=program38[i],p=player.position;
 const a=fair38={i,names,sequence,calls,step:0,day:day69(),guide:prefs.calm55||ui34.quiet||reduced.matches,start:performance.now(),meshes:[],actors:[],position:p.clone(),yaw:player.rotation.y};
 release();walk(0);openMenu('festival38');by('hud').hidden=true;
 const x=i===1?-5.1:4,z=i===1?22.7:20.45;
 a.centre=new V(x,0,z);
 for(const [j,n] of towns.entries()){
  const r=n.actor.root;a.actors.push([n,r.position.clone(),r.rotation.y,r.isEnabled(),n.actor.neck.rotation.clone()]);
  pace36(n,false);
  r.position.set(i===1?-1.45:1.55+1.61*j,0,i===1?20+j*1.36:22);
  r.rotation.y=i===1?-1.57:Math.PI+(j-1.5)*.2;r.setEnabled(available36(j))
 }
 p.set(i===1?-2.3:x,0,i===1?19.2:z-1.28);player.rotation.y=0;
 const put=(w,name,u,v)=>{const m=w.finish(name);m.position.set(u,0,v);a.meshes.push(m);return m};
 const palette=['ee5771','ffda6f','a485e7'];
 a.posts=names.map((name,j)=>{
  const w=workshop(),c=palette[j];
  if(i===0){
   for(const s of [-1,1])w.box(s*.47,0,0,.08,1.15,.08,w.oak);
   for(let k=0;k<9;k++){const t=k*Math.PI/8;w.ball(.48*Math.cos(t),1.15+.47*Math.sin(t),0,.27,.25,.27,c)}
   w.flowers(0,0,0)
  }else if(i===1){
   w.ball(0,.06,0,.6,.48,.6,c);w.disc(0,.12,0,.57,.08,.57,w.cream);w.disc(0,.21,0,.06,.47,.06,w.oak);w.box(.14,.51,0,.29,.2,.04,c)
  }else if(i===2){
   w.legs(0,0,.52,.22,.66);w.box(0,.66,0,1.26,.1,.72,w.oak);
   if(j===1){w.disc(0,.76,0,.76,.42,.62,'36574c');w.disc(0,1.17,0,.72,.03,.59,'f5983c');w.beam(0,1,0,.36,1.65,0,.048,w.oak)}
   else for(let k=-1;k<=1;k++)if(!j)w.ball(k*.28,.88,0,.26,.25,.26,k?'e65336':'98ae43');else w.disc(k*.35,.76,0,.32,.14,.32,w.cream)
  }else{
   w.disc(0,0,0,.18,.68+j*.23,.18,w.oak);w.ball(0,.88+j*.23,0,.49,.58,.49,c);w.disc(0,1.15+j*.23,0,.53,.09,.53,w.gold)
  }
  return put(w,name,x+(j-1)*1.65,z)
 });
 const hero=workshop();
 if(i===1){
  hero.solid(0,.03,0,.75,.29,1.15,'b34531',[[0,.43],[1,1]]);hero.disc(0,.31,0,.046,1.03,.046,hero.oak);
  for(let k=0;k<9;k++)hero.box(.03*k,.4+.094*(8-k),0,.07*k+.05,.095,.04,'ffe498')
 }else if(i===2){hero.disc(0,.85,0,.36,.15,.36,hero.cream);hero.disc(0,1,0,.31,.02,.31,'ec8b39')}
 else for(let k=0;k<6;k++)hero.ball(.13*Math.sin(k*1.05),1.94+.13*Math.cos(k*1.05),0,.1,.1,.1,hero.gold);
 a.token=put(hero,'Celebration',x,z-1.17);
 const panel=a.panel=document.createElement('section');panel.id='fair38';
 panel.style.cssText='position:fixed;z-index:70;bottom:3%;left:50%;transform:translateX(-50%);width:min(520px,94vw);max-height:54dvh;overflow:auto;padding:12px;border-radius:18px;background:#143c36f5;color:#fff6d5;text-align:center;box-shadow:0 8px 22px #0004';
 panel.innerHTML='<strong></strong><div role="status"></div><progress max="1" style="width:85%;accent-color:#ffcd69"></progress><div style="display:flex;gap:6px"></div><button id="guide38"></button> <button id="leave38">Leave</button>';
 document.body.append(panel);
 for(const b of panel.querySelectorAll('button'))b.style.cssText='color:#173e34;display:inline-block;min-height:40px;width:auto;margin:4px 2px;padding:6px 14px';
 a.buttons=names.map((n,j)=>{const b=document.createElement('button');b.id='cue38_'+j;b.style.cssText='flex:1;min-height:44px;padding:7px 3px;margin:6px 0;background:'+('#'+palette[j])+';color:#162a25';b.textContent=n;b.onclick=()=>play38(j);panel.children[3].append(b);return b});
 by('guide38').onclick=()=>{a.guide=!a.guide;a.ready47=null;a.start=performance.now();cue38()};
 by('leave38').onclick=()=>leave38();cue38();a.buttons[0].focus()
}
function cue38(){
 const a=fair38,j=a.sequence[a.step];
 a.panel.children[0].textContent=fairs23[a.i][0]+' · '+(a.step+1)+' / '+a.sequence.length;
 a.panel.children[1].textContent=a.calls[a.step]+' · '+a.names[j]+(a.i===3&&!a.guide?' • Wait for the glow':'');
 by('guide38').textContent=a.guide?'Guided · On':'Guided · Off';
 a.buttons.forEach((b,k)=>b.style.outline=k===j?'3px solid white':'none')
}
function play38(j){
 const a=fair38;if(!a||a.finish||screen!=='festival38')return;
 if(j!==a.sequence[a.step]||a.i===3&&!a.guide&&phase38(a)<.66){
  a.panel.children[1].textContent='Try again · '+a.names[a.sequence[a.step]]+(a.guide?'':' · Guided mode removes timing');return
 }
 festivalSound47(a.i,j);a.last=j;a.start=performance.now();
 if(++a.step===a.sequence.length){
  a.finish=true;a.panel.children[1].textContent=fairStory59(a.i);
  a.buttons.forEach(b=>b.disabled=true);
  by('guide38').hidden=true;by('leave38').textContent='Finish · Collect 25 coins';by('leave38').onclick=()=>leave38(true)
 }else cue38()
}
const phase38=a=>((performance.now()-a.start)%1500)/1500;
function leave38(win=false){
 const a=fair38;if(!a)return;
 fair38=null;walk(0);a.panel.remove();a.meshes.forEach(m=>m.dispose());
 for(const [n,p,y,on,neck] of a.actors){n.actor.root.position.copyFrom(p);n.actor.root.rotation.y=y;n.actor.root.setEnabled(on);n.actor.neck.rotation.copyFrom(neck);n.actor.gesture(0,0)}
 player.position.copyFrom(a.position);player.rotation.y=a.yaw;openMenu('play');prompt();
 if(win&&a.finish&&day69()===a.day&&fairDay23()&&clock.read().index===a.i&&farm['fest23_'+a.i]!==a.day){
  farm['fest23_'+a.i]=a.day;farm['ribbon23_'+a.i]=Math.min(4,farm['ribbon23_'+a.i]+1);farm.coins+=25;commit20(festival23)
 }
}
function draw38(){
 const a=fair38;if(!a)return;
 const {x,z}=a.centre,j=a.sequence[a.step]??a.last,phase=phase38(a),quiet=ui34.quiet||reduced.matches;
 const d=Math.max(1,1.24*innerHeight/innerWidth);
 camera.position.set(x,3.45*d,z-6.5*d);camera.setTarget(new V(x,.25,z+.24));
 a.panel.children[2].value=a.finish?1:a.i===3&&!a.guide?phase:a.step/a.sequence.length;
 if(a.i===3&&!a.finish){
  const ready=a.guide||phase>=.66;
  if(a.ready47!==ready||a.index47!==a.step){
   a.ready47=ready;a.index47=a.step;
   a.panel.children[1].textContent=a.calls[a.step]+' · '+(ready?'Tap '+a.names[j]+' now':'Wait · '+a.names[j]);
   a.panel.children[2].style.accentColor=ready?'#8ceebe':'#ffcd69';
   a.buttons.forEach((button,k)=>button.style.boxShadow=ready&&j===k?'0 0 12px 3px #fff3a5':'none')
  }
 }
 const m=a.token.position,k=a.last??1,f=quiet?1:1-Math.exp(-engine.getDeltaTime()*.009);
 m.x+=(x+(k-1)*1.65-m.x)*f;
 if(a.i===1){
  m.z+=(z-1.9+a.step*.76-m.z)*f;
  for(const [index,b] of a.posts.entries())b.position.z=z-1.25+Math.min(4,a.step)*.76+(index===j?0:.24)
 }else if(a.i===0||a.i===2){
  const elapsed=(performance.now()-a.start)/1000;
  const swing=quiet||a.last===undefined?0:Math.sin(Math.min(1,elapsed/.88)*Math.PI);
  if(a.i===0){
   const target=z-1.28+(a.step%2?2.06:0);
   const travel=Math.abs(m.x-player.position.x)+Math.abs(target-player.position.z);
   if(Math.abs(m.x-player.position.x)>.005)player.rotation.y=Math.atan2(m.x-player.position.x,target-player.position.z);
   else player.rotation.y=target<player.position.z?Math.PI:0;
   player.position.x=m.x;player.position.z+=(target-player.position.z)*f;
   walk(travel>.065&&!quiet?1:0);m.z=player.position.z;
   a.posts.forEach((b,index)=>b.scaling.y=index===j?1.11:1)
  }else{
   player.position.x=m.x;player.rotation.y=(k===2?.48:0)+swing*.21;
   m.z=player.position.z+.39+.58*swing;
   m.y=k===0?.12*swing:k===1?.38+.23*swing:.19+.24*swing;
   if(k===1)m.x+=.06*Math.sin(elapsed*8)*swing;
   if(k===2){const guest=a.actors[a.step===5?1:2][0].actor.root;m.x+=(guest.position.x-m.x)*swing;m.z+=2.12*swing}
  }
 }
 else m.x=x+(j-1)*1.65;
 a.posts.forEach((b,index)=>b.position.y=!quiet&&index===j?.07*(1-Math.cos(phase*Math.PI*2)):0);
 if(!quiet)for(const [index,[n]] of a.actors.entries()){
  const active=a.finish||index===a.step%4;
  n.actor.neck.rotation.x=.1*Math.sin(phase*6.28+index);
  n.actor.gesture(active?.75:.1,Math.sin(phase*6.28))
 }
}
