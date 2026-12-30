// M52. Pose state lives outside the save. Distances use actual post-collision movement.
const step52={cycle:0,weight:0,run:0,x:NaN,z:NaN,drop:0};
let body52;
function rig52(){
 const nodes=player.getDescendants(),part=name=>nodes.find(n=>n.name===name);
 const legs=['L','R'].map(side=>{
  const knee=part('Knee'+side);
  // Counter-rotate the shoe below the ankle. Keep the laces attached to the leather.
  const boot=bend(knee,[0,-.284,.004],(i,x,y)=>i>=337&&i<560?1:i>=245&&i<337?smoothWeight((-.21-y)/.082):0);
  const joints=['Thigh','Knee','Arm'].map(n=>part(n+side));
  return {joints,boot}
 });
 return {legs,hips:part('Newcomer')}
}
function stride52(dt){
 const g=step52,p=player.position;
 const distance=Math.hypot(p.x-g.x,p.z-g.z);
 g.x=p.x;g.z=p.z;
 if(suspended||dt<=0)return;
 const freeWalk=playing&&!ride&&!inWater()&&!outing&&!jumping&&
  ((screen==='play'&&by('bubble').hidden)||screen==='passage');
 const walking=freeWalk&&mode&&distance>1e-6&&distance<.72;
 const mix=1-Math.exp(-dt*14);
 g.run+=((mode===2?1:0)-g.run)*mix;
 g.weight=freeWalk?clamp(g.weight+(walking?dt*8:-dt*7),0,1):0;
 if(walking)g.cycle=(g.cycle+distance/(1.12+.54*g.run))%1;
 stride33=g.cycle*Math.PI*2;
}
// Two-link solve in the sagittal plane. A planted sole travels backwards in
// model space at the exact rate at which the root travels forwards.
function feet52(){
 const g=step52;
 if(!body52&&(g.weight||activityNow83?.tool))body52=rig52();
 if(!body52||!rig15||!playing)return;
 const {legs,hips}=body52,w=smoothWeight(g.weight),run=g.run;
 if(!w&&!g.active&&!g.braced&&!activityNow83?.tool)return;
 g.braced=!!activityNow83?.tool;
 const phase=g.cycle,cycle=1.12+.54*run,stance=.5-.16*run,half=cycle*stance*.5;
 const bounce=Math.cos(4*Math.PI*phase);
 const down=(.062+.036*bounce+.009*run)*w;
 hips.position.y=-down;rig15.hat.position.y=-down;
 rig15.bag.position.y=(rig15.baseY52||0)-down;
 g.active=!!w;g.drop=down;
 for(let i=0;i<2;i++){
  const {joints,boot}=legs[i];
  const t=(phase+.5*i)%1,air=clamp((t-stance)/(1-stance),0,1);
  const swing=Math.sin(Math.PI*air);
  const z=(t<stance?half-cycle*t:half*(2*smoothWeight(air)-1)-.035*Math.sin(air*2*Math.PI))*w;
  const h=.518-down-(.116+run*.075)*swing*swing*w;
  const thigh=.234,shin=.284,len=clamp(Math.hypot(h,z),.06,thigh+shin);
  const a=-Math.atan2(z,h)-Math.acos(clamp((thigh*thigh+len*len-shin*shin)/(2*thigh*len),-1,1));
  const knee=Math.acos(clamp((len*len-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1));
  const arm=(.43+.24*run)*Math.cos(t*Math.PI*2+.23)*w;
  // Never mutate a quaternion owned by the glTF animation cache.
  for(const [j,pitch] of [a,knee,arm].entries())joints[j].rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.X,w?pitch:0);
  const angle=activityNow83?.tool?player.rotation.x+petRig[3+i].rotation.x+petRig[5+i].rotation.x:0;
  boot(-angle-a-knee+(.19+.11*run)*swing*Math.cos(Math.PI*air)*w)
 }
}

scene.onBeforeRenderObservable.add(feet52);

// Aim the authored edge from the palm, rather than moving the handle off the hand.
// All work positions are transient. The progress ledger changes at one contact only.
function stone52(j){
 return new V(-1+j*.245,.313+.041*Math.sin(j),.34*Math.sin(j*5))
}
const edges52={shovel:[0,-.77,0],pickaxe:[0,-.465,-.284],axe:[0,-.63,.196]};
function contact52(a,u){
 const axe=a.kind==='axe',edge=edges52[a.kind];
 if(!edge)return;
 const weight=smoothWeight((u-.34)/.22)*(1-smoothWeight((u-.625)/.22));
 if(!weight)return;
 const mat=farmGrip.parent.computeWorldMatrix(true),wrist=V.TransformCoordinates(farmGrip.position,mat);
 const depth=axe?.49:.08;
 const contact=new V(a.x-depth*Math.sin(a.angle),axe?.88:.162,a.z-depth*Math.cos(a.angle));
 const stone=a.kind==='pickaxe';
 if(stone){
  // Lock to the same raised stone throughout the blow. Coordinates share
  // the irregular row used to build the nine stones in each grain bed.
  if(!a.rock52){
   let best=Infinity;
   for(let j=0;j<9;j++){
    const rock=stone52(j).add(new V(a.x,0,a.z));
    const distance=V.Distance(wrist,rock);
    const score=Math.abs(distance-.55)+.24*V.Distance(rock,contact);
    if(score<best){best=score;a.rock52=rock}
   }
  }
  contact.copyFrom(a.rock52)
 }
 // The bed is a surface, not a single pinpoint. Place the edge along the
 // line of work at its natural reach, even on a blocked approach.
 const tip=V.FromArray(edge),delta=contact.subtract(wrist);
 const horizontal=Math.hypot(delta.x,delta.z);
 if(!axe&&!stone&&horizontal>.001){
  const length=Math.sqrt(Math.max(.018,tip.lengthSquared()-delta.y*delta.y));
  const reach=clamp(length,horizontal-.37,horizontal+.37)/horizontal;
  delta.x*=reach;delta.z*=reach
 }
 const local=V.TransformNormal(delta,B.Matrix.Invert(mat));
 const reach=clamp(local.length()/tip.length(),.84,1.25);
 const axis=V.Cross(tip.normalize(),local.normalize());
 const q=B.Quaternion.RotationAxis(axis.normalize(),Math.acos(clamp(V.Dot(tip,local),-1,1)));
 const at=B.Quaternion.FromEulerAngles(farmGrip.rotation.x,0,farmGrip.rotation.z);
 B.Quaternion.Slerp(at,q,weight).toEulerAnglesToRef(farmGrip.rotation);
 heldTool.scaling.setAll(1+(reach-1)*weight);
 if(u>=.56&&!a.contact){
  a.tip52=V.TransformCoordinates(V.FromArray(edge),heldTool.computeWorldMatrix(true));
  impact86(a)
 }
}

// The authored faces have disconnected brow and lip islands. Walk triangle
// connectivity once so refined edge vertices belong to the same feature.
function features52(mesh,seeds){
 const idx=mesh.getIndices(),n=mesh.getTotalVertices(),parent=Int32Array.from({length:n},(_,i)=>i);
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 for(let i=0;i<idx.length;i+=3){
  const r=root(idx[i]);parent[root(idx[i+1])]=r;parent[root(idx[i+2])]=r
 }
 const groups=new Map();
 for(const [key,ids] of Object.entries(seeds))for(const i of ids)if(i<n)groups.set(root(i),key);
 const selected=[];
 for(let i=0;i<n;i++){
  const k=groups.get(root(i));if(k)selected.push([3*i,k])
 }
 mesh.makeGeometryUnique();
 const rest=Float32Array.from(mesh.getVerticesData('position')),out=rest.slice();
 mesh.setVerticesData('position',out,true);
 return change=>{
  for(const [i,key] of selected)out[i+1]=change(key,rest[i],rest[i+1]);
  mesh.updateVerticesData('position',out,false)
 }
}
const moods52={
 // Brow lift, outer brow tilt, corner lift, eye opening, mouth opening.
 listening:[.013,-.004,-.008,1.09,.03],
 concern:[.004,-.022,-.036,1.14,.07],
 relief:[-.009,.002,.006,.66,.05],
 delight:[.019,.009,.019,.79,.42],
 neutral:[0,0,0,1,0]
};
function faceRig52(id,root){
 const nodes=root.getDescendants(),find=name=>nodes.find(n=>n.name===name);
 const pieces=[],eyes=[];
 const set=(name,features)=>pieces.push(features52(find(name),features));
 if(id===10){
  set('Rowan portrait',{brow:[1272,3324],mouth:Array.from({length:13},(_,i)=>4536+i*168),eye:[600,768,936,1104,2652,2820,2988,3156]})
 }else{
  if(id===5){set('Elias_primitive1',{mouth:[94,145,196,247]});set('Elias_primitive2',{brow:[0,63]})}
  if(id===6)set('Martha_primitive0',{brow:[8960,9130,9858,10028],mouth:[10132,10524]});
  if(id===0||id===-1)set('Head',id===0?{mouth:[940,988],brow:[722,870]}:{mouth:[1717,1765],brow:[1451,1647]});
  for(const s of [-1,1]){
   const eye=find(id<=0?'Blink'+s:s<0?'Eye R':'Eye L');
   if(eye)eyes.push(joint84(eye))
  }
 }
 const centre=id===10?1.433:id===-1?.137:id===0?.125:.112;
 const width=id===10?.055:id===-1?.061:id===0?.056:.082;
 const m=moods52.neutral.slice();
 let last='',open=1;
 return (label,weight,dt,t,speaking)=>{
  const quiet=ui34.quiet||reduced.matches;
  const target=moods52[label]||moods52.neutral;
  const speed=1-Math.exp(-dt*10);
  for(let j=0;j<m.length;j++)m[j]+=(moods52.neutral[j]+(target[j]-moods52.neutral[j])*weight-m[j])*speed;
  const pulse=(t+id*.723+5)%4.71;
  const blink=quiet?0:.94*Math.max(0,1-Math.abs(pulse-.16)/.115);
  open=Math.max(.06,m[3]*(1-blink));
  for(const eye of eyes)eye.scaling.y=open;
  const syllable=speaking&&!quiet?(.11+.09*Math.sin(t*12.6))*weight:0;
  const key=[...m,syllable,id===10?open:1].map(x=>Math.round(x*800)).join();
  if(key===last)return;
  last=key;
  const offset=(part,x,y)=>{
   if(part==='eye')return 1.544+(y-1.544)*open;
   if(part==='brow')return y+m[0]+m[1]*clamp((Math.abs(x)-.09)/.054,-1,1);
   const corner=Math.min(1,(x/width)**2);
   return y+m[2]*corner+(y-centre)*(m[4]+syllable)*(1-corner)
  };
  for(const update of pieces)update(offset)
 }
}
let playerFace52,actingTime52=0,mealTurn52=0;
function act52(dt){
 if(!playing||suspended||!rig15)return;
 actingTime52+=dt;
 const t=actingTime52,meal=screen==='supper',chat=screen==='play'&&!by('bubble').hidden;
 if(meal){
  const focus=speakers.get(speakerId)?.root.position.x??20;
  mealTurn52+=(clamp((focus-20)*.22,-.41,.41)-mealTurn52)*(1-Math.exp(-dt*5));
  rig15.head.rotation.y=mealTurn52;
  rig15.hat.rotation.y=mealTurn52
 }else mealTurn52=0;
 if(!playerFace52)playerFace52=faceRig52(-1,player);
 const busy=!!activityNow83,pet=screen==='petting';
 playerFace52(chat?'listening':busy?'concern':meal||pet?'delight':land15?'relief':'neutral',busy?.54:.93,dt,t,false);
 for(const [id,s] of speakers){
  const host=indoors&&farm.home&&castIds[farm.home-1]===id;
  const talk=host&&chat||id===speakerId&&(chat||meal||screen==='counter');
  if(!s.root.isEnabled()&&!s.face52)continue;
  if(!s.face52&&!talk&&!meal)continue;
  if(!s.face52)s.face52=faceRig52(id,s.root);
  const listening=s.phrase52==='listen';
  const label=meal?talk?(id===5||id===10?'relief':'delight'):'listening':
   !talk?'neutral':listening?'listening':s.time<.9?'delight':
   s.time<2.45&&(farm.stage===0||farm.stage===15||id===5)?'concern':s.time<3.6?'relief':'listening';
  s.face52(label,meal?1:talk?smoothWeight(s.blend):0,dt,t,talk&&!listening)
 }
 animalFaces52(t)
}
let cowLids52;
function animalFaces52(t){
 if(indoors||farm.region||!herd33)return;
 if(!cowLids52){
  // Buttercup's eye, highlight and brow geometry remain on Poll, never
  // in world coordinates. Both eyes close about the same local axis.
  const apply=features52(lib.Buttercup.meshes.find(n=>n.name==='Poll'),{eye:[1030,1144,1373,1487]});
  let prev=0;
  cowLids52=v=>{if(v!==prev)apply((key,x,y)=>.104+(y-.104)*(1-v));prev=v}
 }
 const quiet=ui34.quiet||reduced.matches;
 const brush=activityNow83?.kind==='brush';
 cowLids52(quiet?0:Math.max(brush?.24:0,.92*Math.max(0,1-Math.abs(t%5.17-.21)/.17)));
 if(quiet||activityNow83||screen!=='play')return;
 for(const [i,d] of companions.entries()){
  if(!d.root.isEnabled()||outing||d.speed>.1||inWater(d.root.position))continue;
  const distance=V.Distance(d.root.position,player.position);
  const notice=1-smoothWeight((distance-.9)/1.15);
  d.head.rotation.x-=notice*(i?.19:.12);
  if(resting(i)){
   d.head.rotation.x+=.27*(1-notice)*Math.max(0,Math.cos(t*.79+i))**6;
   d.tail.rotation.y*=.3+.63*notice
  }else d.head.rotation.z+=notice*(i?-.11:.08)*Math.sin(2.6*t+i)
 }
}

// Supper poses are transient. Leave the persistent farm positions untouched.
function seat52(on){
 if(!petRig)petRig=preparePetRig();
 for(let j=0;j<2;j++){
  petRig[3+j].rotation.x=on?-1.14:0;
  petRig[5+j].rotation.x=on?1.12:0;
  if(swimRig)swimRig[j].rotation.x=on?-.82:0
 }
 if(on)player.position.y=-.085;
 for(const [id] of supperSeats){
  const actor=speakers.get(id);
  actor.phrase52='';
  if(id===0){
   const parts=actor.root.getDescendants();
   for(const side of ['L','R']){
    const leg=parts.find(n=>n.name==='Motion Thigh'+side);
    if(leg)leg.rotation.x=on?-.84:0
   }
  }
 }
}
function table52(id,actor,now){
 const quiet=ui34.quiet||reduced.matches;
 const k=quiet?0:Math.max(0,Math.sin(now*.0021+id))**6;
 const lean=actor.blend*.052+.018*k;
 actor.root.rotation.x=lean;
 actor.root.position.y=-.075-.032*actor.blend;
 actor.phrase52=id===speakerId?'toast':'listen'
}

// Return around the player instead of linearly cutting through their head.
let return52=null;
function releaseTool52(a){
 const focus=player.position.add(new V(.45*Math.sin(a.angle),.84,.45*Math.cos(a.angle)));
 return52={from:orbitPose(focus),start:document.timeline?.currentTime??performance.now(),arc:0}
}
function resumeView52(now){
 const {from,start}=return52,u=smoothWeight((now-start)/360);
 if(u>=1){return52=null;return false}
 farmCamera();
 const dest=orbitPose(new V(look[0],look[1],look[2]));
 return52.arc+=shortArc(dest.yaw-from.yaw-return52.arc);
 const yaw=from.yaw+return52.arc*u,r=from.radius+(dest.radius-from.radius)*u;
 const p=V.Lerp(from.focus,dest.focus,u);
 camera.position.set(p.x+r*Math.sin(yaw),p.y+from.height+(dest.height-from.height)*u,p.z+r*Math.cos(yaw));
 camera.setTarget(p);return true
}
