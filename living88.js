// The interaction surface follows world geometry, never a second image of it.
const glass88=document.createElement('canvas'),ink88=glass88.getContext('2d');
glass88.id='touch88';glass88.hidden=true;
glass88.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:40;touch-action:none;cursor:pointer';
document.body.append(glass88);
const css88=document.createElement('style');
css88.textContent=`
#job83.field88{position:fixed!important;left:50%!important;right:auto!important;top:3%;bottom:auto!important;transform:translateX(-50%)!important;width:max-content!important;max-width:89vw;padding:8px 14px!important;background:#153d32e6;z-index:49;font-size:14px}
.field88 #cancel83{margin-left:12px;float:right;min-height:34px}
.field88 #play86,.field88 #work83{display:none!important}
.field88 #seconds83{color:#ffdc8a}
`;document.head.append(css88);
let direct88=null;
function start88(a,k){
 direct88=a;a.direct=k;a.spent=new Set();a.targets=[];a.drag=null;a.distance88=0;
 glass88.hidden=false;by('job83').hidden=false;by('job83').classList.add('field88');
 by('jobLabel83').textContent=({sow:'Tap each spot in the soil',brush:'Brush across Buttercup’s coat',pet:'Stroke '+a.dog?.name+'’s head or back',feed:'Hold on the animal to feed',shear:'Swipe over the wool'})[k];
 by('seconds83').textContent='';
 if(k==='sow'){
  const right=a.origin.z>=a.z?1:-1;
  a.side88=right;a.seed88=[];
  for(let i=0;i<5;i++){
   const w=workshop();w.ball(0,0,0,.18,.086,.16,'7f4625');
   w.ball(0,.062,0,.07,.046,.062,'ffda7b');
   const m=w.finish('Sown seed');m.position.set(a.x+(i-2)*.418,.257,a.z+(i%2?.22:-.22));
   m.setEnabled(false);a.props.push(m);a.seed88.push(m)
  }
 }
}
function stop88(){
 direct88=null;glass88.hidden=true;ink88.clearRect(0,0,glass88.width,glass88.height);
 by('job83').classList.remove('field88');by('job83').hidden=true
}
function project88(p){
 const q=V.Project(p,B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),new B.Viewport(0,0,innerWidth,innerHeight));
 return {x:q.x,y:q.y}
}
function paint88(){
 const a=direct88;if(!a)return;
 const c=ink88,dpr=Math.min(2,devicePixelRatio||1);
 if(glass88.width!==Math.round(innerWidth*dpr)||glass88.height!==Math.round(innerHeight*dpr)){
  glass88.width=Math.round(innerWidth*dpr);glass88.height=Math.round(innerHeight*dpr)
 }
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,innerWidth,innerHeight);
 const k=a.direct;
 by('jobLabel83').textContent=({sow:'Tap each spot in the soil',brush:'Brush across Buttercup’s coat',pet:'Stroke '+a.dog?.name+'’s head or back',feed:'Hold on the animal to feed',shear:'Swipe over the wool'})[k];
 by('seconds83').textContent=k==='feed'?Math.round(a.value*100)+'%':a.score+' / '+a.need;
 if(!a.ready88)return;
 function circle(x,y,r,fill,stroke){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke()
 }
 if(k==='sow'){
  a.targets=a.seed88.map(m=>project88(m.position));
  const r=clamp(innerWidth*.021,13,23);
  for(const [i,q] of a.targets.entries()){
   if(a.spent.has(i))continue;
   circle(q.x,q.y,r+2*Math.sin(time87*4+i),'#ffdb6538','#fff1ad');
   circle(q.x,q.y,4,'#fff5c8','#9a5c23')
  }
 }else{
  const root=k==='pet'?a.dog.root:k==='shear'?sheep84:a.care?.root;if(!root)return;
  const q=project88(root.position.add(new V(0,k==='pet'?.58:k==='shear'?.65:a.care.index===1?.44:1,0)));
  a.prompt88=q;
  if(!a.drag&&!a.score&&k!=='feed'){
   c.strokeStyle='#fff3b7';c.lineWidth=3;c.shadowBlur=4;c.shadowColor='#512908';
   const x=q.x+Math.sin(time87*3)*27;
   c.beginPath();c.moveTo(x-15,q.y);c.lineTo(x+15,q.y);c.moveTo(x-9,q.y-5);c.lineTo(x-15,q.y);c.lineTo(x-9,q.y+5);c.moveTo(x+9,q.y-5);c.lineTo(x+15,q.y);c.lineTo(x+9,q.y+5);c.stroke();c.shadowBlur=0
  }
  if(a.drag||k==='feed')circle(a.drag?.x??q.x,a.drag?.y??q.y,13,'#fee39455','#ffeb93');
  if(a.heart88>time87){c.fillStyle='#ff6552';c.font='bold 30px system-ui';c.fillText('♥',q.x-10,q.y-50-48*(.66-a.heart88+time87))}
 }
}
scene.onAfterRenderObservable.add(paint88);
function onAnimal88(a,e){
 const root=a.direct==='pet'?a.dog.root:a.direct==='shear'?sheep84:a.care.root;
 const ray=scene.createPickingRay(e.clientX,e.clientY,B.Matrix.IdentityReadOnly,camera);
 const meshes=root.getChildMeshes();if(root.getTotalVertices?.())meshes.push(root);
 let closest=null;
 for(const m of meshes){
  if(!m.isEnabled()||!m.getTotalVertices())continue;
  const hit=m.intersects(B.Ray.Transform(ray,B.Matrix.Invert(m.getWorldMatrix())),false);
  if(hit.hit&&hit.pickedPoint&&(!closest||hit.distance<closest.distance))closest=hit
 }
 a.contact88=closest?.pickedPoint;return !!closest
}
glass88.onpointerdown=e=>{
 const a=direct88;if(!a?.ready88||a.swing||a.drag||suspended||e.button!==0)return;
 e.preventDefault();
 if(a.direct==='sow'){
  const near=a.targets.map((q,i)=>[Math.hypot(q.x-e.clientX,q.y-e.clientY),i]).sort((l,r)=>l[0]-r[0])[0];
  if(!near||near[0]>clamp(innerWidth*.03,24,42)||a.spent.has(near[1]))return;
  a.target88=near[1];a.spent.add(a.target88);beat86(a);a.length=.45;return
 }
 if(!onAnimal88(a,e))return;
 glass88.setPointerCapture(e.pointerId);a.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(a.direct==='feed')press86(a)
};
glass88.onpointermove=e=>{
 const a=direct88,p=a?.drag;
 if(!p||p.id!==e.pointerId||suspended)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(!onAnimal88(a,e)){if(a.direct==='feed'){a.held=false;a.value=0;a.drag=null}return}
 if(a.direct==='feed'||a.swing||a.score>=a.need)return;
 const step=Math.min(26,Math.hypot(dx,dy));a.distance88+=step;
 if(a.direct==='pet')a.stroke88+=step*.06;
 if(a.distance88<clamp(innerHeight*.095,38,86))return;
 a.distance88=0;a.heart88=time87+.66;
 if(a.direct==='pet'){a.score++;soundCue(494+a.score*68,.16,.036);return}
 if(a.direct==='shear'){noise83(3000,.1,.09);fleece9(a.contact88)}
 beat86(a);a.length=.31
};
glass88.onpointerup=glass88.onpointercancel=glass88.onlostpointercapture=e=>{
 if(direct88?.drag?.id===e.pointerId)direct88.drag=null
};
function sow88(a,u){
 const ease=smoothWeight(a.age/.43),x=a.x,z=a.z,s=a.side88;
 const range=Math.max(1,1.26*innerHeight/innerWidth);
 const eye=new V(x+.12,range*3.28,z-s*range*2.23);
 V.LerpToRef(a.eye,eye,ease,camera.position);camera.setTarget(V.Lerp(a.focus,new V(x,.29,z+s*.21),ease));
 a.ready88=ease>.96;
 const m=a.seed88[a.target88],p=player.position;
 if(!m){a.bundle.setEnabled(false);return}
 const t=m.position,b=Math.sin(Math.PI*u);
 player.rotation.y=Math.atan2(t.x-p.x,t.z-p.z);
 player.rotation.x=.42*b;player.position.y=-.17*b;
 petRig[3].rotation.x=petRig[4].rotation.x=-.53*b;petRig[5].rotation.x=petRig[6].rotation.x=.96*b;
 if(swimRig)swimRig[1].rotation.x=-1.21*b;
 a.bundle.setEnabled(u>0&&u<.77);
 V.LerpToRef(new V(p.x,.86,p.z),t,Math.min(1,u/.76),a.bundle.position);a.bundle.position.y+=.46*Math.sin(Math.PI*Math.min(1,u/.76));
 if(u>.7&&!m.isEnabled()){m.setEnabled(true);noise83(1450,.16,.087);soundCue(366+43*a.score,.1,.035)}
}
function shear88(a){
 const p=sheep84.position,b=smoothWeight(a.age/.43);
 V.LerpToRef(a.eye,p.add(new V(1.31,1.48,1.84)),b,camera.position);
 camera.setTarget(V.Lerp(a.focus,p.add(new V(0,.58,0)),b));a.ready88=b>.96
}


// Each neighbour remembers the player's choice. Revisits get a follow-up line.
const letters88=[
 [0,'A light for the walk home','I have one spare lantern. Where would you hang it?','By the pond','By the pond it is. The frogs can have their own little moon.','At the crossroads','I saw a stranger stop there to read the signs. He waved at my light.'],
 [1,'The old apple tree','My mother kept a notebook of harvests. What should I put on the first empty page?','A seed sketch','I drew the seed with that funny little hook. I can hear her asking where the ruler went.','The taste','I wrote “sharp enough to wake up a sleepy farmer.” That was her favourite kind.'],
 [2,'A crooked basket','Remember my old fruit basket? I found it in the loft with a hole in the bottom.','Mend it together','That patch is stronger than the rest of the basket. It carried every last apple.','Plant flowers in it','The nasturtiums have poked right through the hole. It looks like a little waterfall.'],
 [3,'The creaky board','I can fix that squeak in my doorway today. I keep wondering whether I should.','Keep it','I knew it was you at the door. Two quick steps and a pause.','Quiet the hinge instead','The door is quiet now. The board can sing all it likes.'],
 [0,'A moth on the glass','A moth keeps landing on my lantern. Shall we give it a name?','Ember','Ember is back! I left a little gap by the window this time.','Captain','Captain made a perfect landing on my thumb. I saluted.'],
 [1,'The first ripe apple','There is one apple on the young tree. I promised I would save it.','Share it','Four slices, four friends. I even saved the seeds.','Bake it','I can still smell the cinnamon on my cuffs.'],
 [2,'A visitor from Azure','A traveller asked what to take home from the valley. What would you send?','Seeds','She promised a picture of the first flower by the sea.','A recipe','I wrote it on the back of a flour sack. No one ever loses one of those.'],
 [3,'Marks on the stone','I found a spiral cut into an old stone beside the woods. Should we trace it?','Make a rubbing','Those lines look like roots when you turn the paper over.','Draw a map','I marked the bend in the trees. We will find it again.']
];
const mail88=()=>letters88[(day69()-1)%letters88.length];
function letter88(){
 const day=day69(),[n,title,line,left,l,right,r]=mail88(),id=castIds[n],name=villagerNames[n];
 const answered=farm.postDay88===day,atHome=farm.home===n+1;
 const reply=choice=>{
  if(day69()!==day||farm.postDay88===day)return letter88();
  farm.postDay88=day;farm.answer88=choice;
  const offset=2*((day-1)%8);
  farm.stories88=(farm.stories88&~(3<<offset))|(choice<<offset);
  farm['likes'+id]=Math.min(100,farm['likes'+id]+(atHome?10:5));
  refresh88();const reward=[0,0,5,7][n];
  if(n===0)energy=Math.min(capacity86(),energy+12);
  if(n===1)farm.seedMagic++;
  farm.coins+=reward;save();soundCue(660,.18,.05);
  say(name+' · '+title,(choice===1?l:r)+'\n\n'+[ 'Tea · +12 stamina','One wild seed','5 coins','7 coins'][n]+' · Friendship '+farm['likes'+id]+'/100')
 };
 farmPanel(name+' · '+title,answered?(farm.answer88===1?l:r):line+'\n\n'+(atHome?'Answer in person · +10 friendship':'Reply here for +5 friendship or visit '+name+' on Lantern Row for +10.'),answered?[]:[[left,()=>reply(1),'left88'],[right,()=>reply(2),'right88']])
}
function memory88(n){
 const day=day69();
 for(let ago=0;ago<8;ago++){
  const i=(day-1-ago+8)%8,choice=farm.stories88>>(2*i)&3;
  if(letters88[i][0]===n&&choice)return letters88[i][choice===1?4:6]+' '
 }
 return ''
}
let morning88=0;
const interests88=[0,0];
// Ambient finds never lock movement or the camera.
function clearFind91(d,i){
 if(d.find91){for(const m of d.find91.parts)m.dispose();d.find91=null}
 interests88[i]=0
}
function living88(dt){
 for(const [i,d] of companions.entries())if(d.find91&&(!playing||indoors||screen!=='play'||!by('bubble').hidden||meetingActive||outing||ride||jumping||inWater()||d.speed>.25||d.find91.region!==farm.region))clearFind91(d,i);
 fallWool9(dt);
 if(!playing||indoors||screen!=='play'||suspended||!by('bubble').hidden||meetingActive||outing)return;
 const day=day69(),p=player.position;
 if(!farm.region&&morning88!==day&&playNote<=0&&farm.pip){
  morning88=day;
  if(farm.postDay88!==day){const [n,title]=mail88();hintLife('✉ '+villagerNames[n]+' · '+title+' · '+binding85('KeyF')+' to read');soundCue(523,.18,.04);soundCue(784,.22,.035,.16);return}
 }
 if(ride||jumping||inWater())return;
 for(let i=0;i<2;i++){
  const d=companions[i],k=i?'foundE88':'foundP88';
  const interested=i?(farm.region===2||farm.region===3||(!farm.region&&Math.hypot(p.x-7.53,p.z-.1)<3.2)):!farm.region&&(Math.hypot(p.x-10,p.z-19)<3.7||Math.hypot(p.x+5.1,p.z-22.7)<5.8);
  if(!interested||resting(i)||!d?.root.isEnabled()||V.Distance(d.root.position,p)>4||farm[k]===day||d.speed>.25||inWater(d.root.position)||playNote>0){clearFind91(d,i);continue}
  interests88[i]+=dt;
  const elapsed=interests88[i];
  if(elapsed<.45)continue;
  if(!d.find91){d.find91=findProps91(i?'coin':'seed');d.find91.region=farm.region}
  const yaw=d.root.rotation.y,spot=d.root.position.add(new V(.49*Math.sin(yaw),0,.49*Math.cos(yaw)));
  paw91(d,elapsed,Math.min(1,(elapsed-.45)*5,Math.max(0,(2.35-elapsed)*4)));
  uncover91(d.find91,spot,yaw,elapsed-.45,2.47);d.find91.prize.position.y*=.48;
  if(elapsed<3.04)continue;
  clearFind91(d,i);
  farm[k]=day;d.joy=3.4;interests88[i]=0;
  const rankNow=rank(i);
  if(i){farm.coins+=rankNow*2+1;hintLife('Evee noses a lost purse out of the grass · +'+(rankNow*2+1)+' coins')}
  else{const seeds=rankNow>=4?2:1;farm.seedMagic+=seeds;hintLife('Pompy brings a seed pod to your feet · +'+seeds+' wild seed'+(seeds>1?'s':''))}
  farm[bondKey(i)]=Math.min(100,farm[bondKey(i)]+2);markLife(2);soundCue(i?770:520,.17,.05);save();break
 }
}
function character88(d,i,t,stride){
 const idle=1-clamp(stride*3,0,1);
 if(resting(i)||inWater(d.root.position))return;
 if(i){
  // Evee scans the path, with an alert head tilt.
  d.head.rotation.y+=idle*.29*Math.sin(t*1.84);
  d.head.rotation.z+=idle*.19*Math.max(0,Math.cos(.86*t))**6;
  d.tail.rotation.x=-.18-.09*stride
 }else{
  // Pompy follows scents, with a slower wag and a head bob.
  d.head.rotation.x+=idle*.22*Math.max(0,Math.sin(t*1.25));
  d.tail.rotation.y=(d.joy?.95:.46)*Math.sin(t*(d.joy?11:4.75));
  d.tail.rotation.x=-.08+.09*Math.sin(t*3)
 }
 if(interests88[i]>.3)d.head.rotation.x+=.36+.12*Math.sin(t*8)
}

// Small reminders in the village of the choices the player made.
const keeps88=[];
function decorate88(){
 for(const choice of [1,2]){
  const w=workshop();
  w.disc(0,0,0,.083,1.42,.083,w.oak);w.box(0,1.38,0,.52,.077,.088,w.timber);
  w.disc(.18,1.07,0,.22,.31,.22,'ffcf45');w.disc(.18,1.04,0,.28,.058,.28,w.red);
  for(const side of [-1,1])w.box(.18+side*.107,1.05,0,.021,.34,.047,w.timber);
  const m=w.finish('Pip’s spare lantern');m.position.set(choice===1?-.56:1.48,0,choice===1?21.31:11.96);
  keeps88.push([m,0,choice]);
  const b=workshop();
  b.disc(0,.03,0,.68,.32,.53,'a45f26');
  for(let j=0;j<4;j++)b.disc(0,.08+.081*j,0,.7,.027,.56,'e5aa56');
  for(let j=0;j<7;j++){
   const x=.196*Math.cos(j),z=.148*Math.sin(j);
   if(choice===1)b.ball(x,.29,z,.19,.18,.19,j%2?'c63418':'a3bf35');
   else{b.disc(x,.34,z,.021,.28,.021,w.pine);b.ball(x,.56+.08*Math.cos(j),z,.16,.15,.15,j%2?'ff8a23':'f94460')}
  }
  const basket=b.finish('Martha’s old basket');basket.position.set(10.18,0,30.07);keeps88.push([basket,2,choice])
 }
}
function refresh88(){
 for(const [mesh,index,choice] of keeps88)mesh.setEnabled((farm.stories88>>(index*2)&3)===choice)
}

const tufts9=[];
function fleece9(p){
 if(!p)return;
 for(let i=0;i<6;i++){
  const w=workshop(),c=i%2?'fff6d8':'eadcbf';
  for(let j=0;j<3;j++)w.ball(.022*j,.018*(j%2),0,.056,.052,.045,c);
  const m=w.finish('Wool curl');m.position.copyFrom(p);
  tufts9.push({m,t:0,v:new V(Math.sin(i*4)*.63,.55+Math.random(),.36+Math.random()*.63)})
 }
}
function fallWool9(dt){
 for(let i=tufts9.length-1;i>=0;i--){
  const a=tufts9[i],m=a.m;a.t+=dt;
  if(a.t>=1.25||!playing||indoors||farm.region){m.dispose();tufts9.splice(i,1);continue}
  if(m.position.y>.03){a.v.y-=4*dt;m.position.addInPlace(a.v.scale(dt));m.position.y=Math.max(.03,m.position.y);m.rotation.z+=dt*6}
  m.scaling.setAll(Math.min(1,(1.25-a.t)*3))
 }
}
