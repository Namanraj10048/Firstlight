let lastTap='',tapTime=-Infinity,sprintKey='';
function resetStride(){lastTap=sprintKey='';tapTime=-Infinity}
const input={
 forward:()=>dy46||Number(pad.has('KeyW')||pad.has('ArrowUp'))-Number(pad.has('KeyS')||pad.has('ArrowDown')),
 right:()=>dx46||Number(pad.has('KeyD')||pad.has('ArrowRight'))-Number(pad.has('KeyA')||pad.has('ArrowLeft')),
 run:()=>run46||pad.has(sprintKey)||pad.has('ShiftLeft')||pad.has('ShiftRight')
};
function release(){
 release46();resetStride();pad.clear();endOrbit91();lastTime=document.timeline?.currentTime??performance.now()
}
window.onkeydown=e=>{
 if(!window.done||e.ctrlKey||e.altKey||e.metaKey)return;
 const code=command85(e);if(!code)return;
 if(screen==='travel'){if(trip7?.first&&['Escape','Enter','Space'].includes(code))finish7();return}
 if(!by('lens').hidden){if(code==='Escape')closeLens();return}
 if(code==='Escape'&&!e.repeat){back();return}
 if(code==='KeyI'&&!e.repeat){bag();return}
 if(code==='KeyJ'&&!e.repeat){journal();return}
 if(screen!=='play')return;
 if(code.startsWith('Arrow'))e.preventDefault();
 if(e.repeat||pad.has(code))return;
 if(/^Key[WASD]$/.test(code)&&by('bubble').hidden){
  const now=performance.now();
  if(lastTap===code&&now-tapTime<=280){
   sprintKey=code;lastTap=''
  }else{lastTap=code;tapTime=now}
 }else resetStride();
 if(code==='KeyG')return map7();
 if(/^(Digit|Numpad)[1-5]$/.test(code))return select8(Number(code.at(-1))-1);
 if(code==='KeyH')return callHorse();
 if(code==='KeyC'&&!indoors&&by('bubble').hidden)return photoMode();
 if(code==='KeyR'){ride='';return}
 if(code==='Space'){e.preventDefault();return hop()}
 pad.add(code);
 if(code==='KeyE')talk();
 if(code==='KeyB')petDogs();
 if(code==='KeyF')farmBook();
 if(code==='Home'&&by('bubble').hidden){goal[3]=0;goal[4]=.235;goal[5]=prefs.distance}
 if(code==='KeyP')by('inspect').hidden=!by('inspect').hidden;
 if(code==='KeyM')by('mute').click()
};
window.onkeyup=e=>{
 const code=keys85[layout85.indexOf(e.code)]||e.code;
 pad.delete(code);
 if(sprintKey===code)sprintKey=''
};
window.onblur=release;
function zoom(value){goal[5]=prefs.distance=clamp(value,...limits.distance)}
function span(){const [a,b]=ptr.values();return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
let mouse91=null;
function endOrbit91(){
 mouse91=null;ptr.clear();
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
  if(mouse91===null||screen!=='play')endOrbit91()
 }else if(mouse91!==null)endOrbit91()
});
document.addEventListener('mouseup',()=>{if(mouse91!==null)endOrbit91()},true);
document.addEventListener('mousemove',e=>{
 if(mouse91===null||document.pointerLockElement!==canvas)return;
 if(!(e.buttons&1)||screen!=='play'||!by('bubble').hidden)return endOrbit91();
 const k=prefs.sensitivity*.00006;
 goal[3]-=e.movementX*k;goal[4]=clamp(goal[4]+e.movementY*k,.055,1.12)
});
canvas.onpointerdown=e=>{
 if(indoors||screen!=='play'||!by('bubble').hidden)return;
 canvas.focus();canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(e.pointerType==='mouse'&&e.button===0&&canvas.requestPointerLock){
  mouse91=e.pointerId;
  try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 }
};
canvas.onpointermove=e=>{
 if(document.pointerLockElement===canvas)return;
 const p=ptr.get(e.pointerId);if(!p)return;
 const d=span();ptr.set(e.pointerId,[e.clientX,e.clientY]);
 const k=prefs.sensitivity*.00006;
 if(d&&span())zoom(goal[5]*d/span());
 else{goal[3]-=(e.clientX-p[0])*k;goal[4]=clamp(goal[4]+(e.clientY-p[1])*k,.055,1.12)}
};
canvas.onlostpointercapture=e=>ptr.delete(e.pointerId);
canvas.onpointercancel=canvas.onpointerup=e=>e.pointerId===mouse91?endOrbit91():ptr.delete(e.pointerId);
canvas.onwheel=e=>{if(screen==='play'){e.preventDefault();if(by('bubble').hidden)zoom(goal[5]*Math.exp(clamp(e.deltaY*.0014,-.25,.25)))}};
let stepDistance=0;
function move(dt){
 const forward=input.forward(),right=input.right();
 const released=!forward&&!right;
 if(!by('bubble').hidden||released&&(pace<=.1||indoors||ride||inWater()||jumping)){pace=0;walk(0);return}
 const run=!released&&input.run()&&energy>0;
 const speed=released?(pace=Math.max(0,pace-dt*39)):travelSpeed(dt,run,true);
 const a=released?player.rotation.y:(indoors?0:goal[3])+Math.atan2(right,-forward),p=player.position,dx=Math.sin(a)*dt*speed,dz=Math.cos(a)*dt*speed;
 let prev=p.clone();
 const slices=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075));
 for(let i=0;i<slices;i++){
  if(peopleFree(p.x+dx/slices,p.z))p.x+=dx/slices;
  const stepZ=dz/slices;
  if(peopleFree(p.x,p.z+stepZ))p.z+=stepZ;
  else if(!indoors&&!farm.region&&Math.abs(dx)<Math.abs(dz)*.35){
   // Deflect a lengthwise stride along Clover’s solid boundary. Never change the hitbox.
   const [cx,cz,r]=collisions[1],ax=p.x-cx,az=p.z-cz;
   if(Math.hypot(ax,az+stepZ)<r&&az*stepZ<0){
    const side=ax<0?-1:1;
    const tangent=Math.atan2(Math.abs(ax),Math.abs(az));
    const x=p.x+side*Math.cos(tangent)*Math.abs(stepZ),z=p.z+Math.sin(tangent)*stepZ;
    if(peopleFree(x,z)){p.x=x;p.z=z}
   }
  }
 }
 const dy=a-player.rotation.y;
 player.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*(1-Math.exp(-dt*18));
 const distance=V.Distance(prev,p);
 if(run)energy=Math.max(0,energy-staminaCost(distance*.16));
 if(inWater()){walk(0);return}
 walk(distance>.00001?run?2:1:0);
 if(!jumping&&!ride){
  const step=.56+.27*step52.run;
  stepDistance+=distance;
  if(stepDistance>=step){step87(run?.9:.65);stepDistance%=step}
 }
}
function titleCamera(){
 const ratio=innerWidth/innerHeight;
 return ratio<1?[0,2,0,-.08,.12,Math.min(13,6.15/ratio)]:[-2.14,1.58,0,.025,.15,Math.max(7.52,11.9/ratio)]
}
// Blend around the focus, not through the characters when the view reverses.
let lastShot=null,transition=null,shotKey='';
let orbit33,focus33;
function poseCamera(now=document.timeline?.currentTime??performance.now()){
 if(return52){
  if(screen!=='play'||indoors||!by('bubble').hidden||ui34.quiet||reduced.matches)return52=null;
  else if(resumeView52(now))return
 }
 const follow=playing&&!indoors&&screen==='play'&&by('bubble').hidden&&!meetingActive&&!outing;
 if(!follow||(reduced.matches||ui34.quiet)){orbit33=null;return shot33()}
 focus33=null;shot33();
 if(!focus33){orbit33=null;return}
 const end=camera.position.clone(),focus=focus33;
 if(orbit33&&now-orbit33.t<160&&V.Distance(focus,orbit33.focus)<1.5&&!transition){
  const dt=clamp((now-orbit33.t)*.001,0,.16);
  // Contract quickly at obstructions, release more gradually on the far side.
  // Carry the smoothed focus translation directly. Ease only changes to
  // the orbit arm so walking never looks like an obstacle approaching.
  const prior=orbit33.eye.add(focus.subtract(orbit33.focus));
  const contraction=V.Distance(prior,focus)-V.Distance(end,focus);
  const rate=contraction>.6?80:contraction>0?34:contraction<-.5?10:18;
  V.LerpToRef(prior,end,1-Math.exp(-dt*rate),camera.position);
  camera.setTarget(focus)
 }
 orbit33={eye:camera.position.clone(),focus:focus.clone(),t:now}
}
function shot33(){
 if(indoors||!playing){
  lastShot=transition=null;shotKey='';
  return indoors?roomView():farmCamera()
 }
 const target=speakerShot();
 if(!target&&!shotKey&&!transition){lastShot=null;return farmCamera()}
 const key=target?speakerId+':'+screen:'';
 if(!lastShot){
  const end=camera.position.clone();
  farmCamera();
  lastShot=orbitPose(new V(look[0],look[1],look[2]));
  camera.position.copyFrom(end)
 }
 if(!target)farmCamera();
 const dest=orbitPose(target||new V(look[0],look[1],look[2]));
 const now=performance.now();
 if(key!==shotKey){
  const arc=shortArc(dest.yaw-lastShot.yaw);
  const duration=key && shotKey ? .28 : .42+.1*Math.abs(arc);
  transition={from:lastShot,start:now,ms:(reduced.matches||ui34.quiet)?95:duration*1000,arc};
  shotKey=key
 }
 let view=dest;
 if(transition){
  const {from,start,ms}=transition,t=(now-start)/ms;
  if(t>=1)transition=null;
  else{
   const w=smoothWeight(t);
   // Keep the same arc when the return destination moves across ±pi.
   transition.arc+=shortArc(dest.yaw-from.yaw-transition.arc);
   view={focus:V.Lerp(from.focus,dest.focus,w),yaw:from.yaw+transition.arc*w,
    radius:from.radius+(dest.radius-from.radius)*w,height:from.height+(dest.height-from.height)*w}
  }
 }
 lastShot=view;
 const {focus,yaw,radius,height}=view;
 camera.position.set(focus.x+radius*Math.sin(yaw),focus.y+height,focus.z+radius*Math.cos(yaw));
 camera.setTarget(focus)
}
function shortArc(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function orbitPose(focus){
 const d=camera.position.subtract(focus);
 return {focus,yaw:Math.atan2(d.x,d.z),radius:Math.hypot(d.x,d.z),height:d.y}
}
function farmCamera(){
 let [x,y,z,a,b,r]=look;
 if(outing?.kind==='hunt'){
  const {t,dest}=outing;
  const k=.71*smoothWeight(clamp((t-.33)/1.82,0,1))*smoothWeight(clamp((5.85-t)/1.63,0,1));
  x+=(dest.x-x)*k;z+=(dest.z-z)*k;y-=.47*k;r-=Math.max(0,r-2.74)*k;b+=.34*k
 }
 if(swimming84){const s=smoothWeight(stroke84);y-=.38+.22*s;x+=.47*s*Math.sin(player.rotation.y);z+=.47*s*Math.cos(player.rotation.y)}
 if(playing)r*=Math.max(1,Math.min(1.42,.85*innerHeight/innerWidth));
 const dx=r*Math.sin(a)*Math.cos(b),dz=r*Math.cos(a)*Math.cos(b);
 let lift=0;
 if(farm.region===3)y+=height10(x,z);
 if(farm.region===3&&coastCamera10(x,y,z,dx,dz,r,b))return;
 if(farm.region===2&&Math.abs(x)<3&&z>156&&z<162){
  let t=1;
  while(t>.16&&(Math.abs(x+dx*t)>2.84||z+dz*t>161.7||z+dz*t<156.3))t-=.04;
  camera.position.set(x+dx*t,Math.min(2.62,y+1.16),z+dz*t);camera.setTarget(focus33=new V(x,y,z));return
 }
 if(x< -10&&z>8&&z<12&&Math.abs(dz)>1.2)lift=3.4;
 if(farm.region===1&&Math.abs(x)<9.95&&Math.abs(x+dx)>9.45){
  const k=clamp((Math.sign(x+dx)*9.45-x)/dx,.1,1);
  camera.position.set(x+dx*k,y+2.48,z+dz*k);camera.setTarget(focus33=new V(x,y,z));return
 }
 if(playing&&!farm.region&&dz>0&&z+dz>30.4&&z<30.4){
  const k=(30.4-z)/dz;
  if(homeX.some(u=>Math.abs(x+dx*k-u)<2.82)){
   const rise=smoothWeight((1-k)*4);
   camera.position.set(x+dx*k,y+r*Math.sin(b)*k+(2.1+r*.24)*rise,z+dz*k);camera.setTarget(focus33=new V(x,y,z));return}
 }
 if(dz<0&&z+dz< -9.6){
  const t=clamp((-9.6-z)/dz,0,1);
  if(Math.abs(x+dx*t+4.14)<3.1){
   // Raise the orbit near the cottage instead of looking through the wall.
   const d=Math.max(.18,t);
   camera.position.set(x+dx*d,y+r*Math.sin(b)*d+2.35*smoothWeight(1-t),z+dz*t);
   camera.setTarget(focus33=new V(x,y,z));return
  }
 }
 if(playing){
  if(x>14&&z>7&&dz<0&&z+dz<7.29){
   const t=clamp((z-7.24)/-dz,0,1);
   if(x+dx*t>17.25&&x+dx*t<22.75){
    camera.position.set(x+dx*t,y+r*Math.sin(b)*t+(2.65+r*.23)*smoothWeight((1-t)*4),z+dz*t);camera.setTarget(focus33=new V(x,y,z));return
   }
  }
  for(const [cx,cz,radius] of collisions.slice(0,3)){
   const t=clamp(((cx-x)*dx+(cz-z)*dz)/(dx*dx+dz*dz),0,1);
   const proximity=Math.hypot(cx-x-dx*t,cz-z-dz*t);
   lift=Math.max(lift,smoothWeight(1-proximity/(radius+.22))*smoothWeight(t*7)*2.2)
  }
 }
 camera.position.set(x+dx,y+r*Math.sin(b)+lift,z+dz);
 camera.setTarget(focus33=new V(x,y,z))
}
