const input={
 forward:()=>Number(pad.has('KeyW')||pad.has('ArrowUp'))-Number(pad.has('KeyS')||pad.has('ArrowDown')),
 right:()=>Number(pad.has('KeyD')||pad.has('ArrowRight'))-Number(pad.has('KeyA')||pad.has('ArrowLeft')),
 run:()=>pad.has('ShiftLeft')||pad.has('ShiftRight')
};
function release(){
 pad.clear();ptr.clear();lastTime=performance.now()
}
window.onkeydown=e=>{
 if(!window.done||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Escape'&&!e.repeat){back();return}
 if(e.code==='KeyI'&&!e.repeat){bag();return}
 if(e.code==='KeyJ'&&!e.repeat){journal();return}
 if(screen!=='play')return;
 if(e.code.startsWith('Arrow'))e.preventDefault();
 pad.add(e.code);if(e.repeat)return;
 if(e.code==='KeyE')talk();
 if(e.code==='Home'&&by('bubble').hidden){goal[3]=0;goal[4]=.235;goal[5]=prefs.distance}
 if(e.code==='KeyP')by('inspect').hidden=!by('inspect').hidden;
 if(e.code==='KeyM')by('mute').click()
};
window.onkeyup=e=>pad.delete(e.code);
window.onblur=release;
function zoom(value){goal[5]=prefs.distance=clamp(value,...limits.distance)}
function span(){const [a,b]=ptr.values();return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
canvas.onpointerdown=e=>{
 if(indoors||screen!=='play'||!by('bubble').hidden)return;
 canvas.focus();canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY])
};
canvas.onpointermove=e=>{
 const p=ptr.get(e.pointerId);if(!p)return;
 const d=span();ptr.set(e.pointerId,[e.clientX,e.clientY]);
 const k=prefs.sensitivity*.00006;
 if(d&&span())zoom(goal[5]*d/span());
 else{goal[3]-=(e.clientX-p[0])*k;goal[4]=clamp(goal[4]+(e.clientY-p[1])*k,.055,1.12)}
};
canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>ptr.delete(e.pointerId);
canvas.onwheel=e=>{if(screen==='play'){e.preventDefault();if(by('bubble').hidden)zoom(goal[5]*Math.exp(clamp(e.deltaY*.0014,-.25,.25)))}};
let stepDistance=0;
function move(dt){
 const forward=input.forward(),right=input.right();
 if((!forward&&!right)||!by('bubble').hidden){walk(0);return}
 const run=input.run(),speed=run?worldRules.run:worldRules.walk;
 const a=(indoors?0:goal[3])+Math.atan2(right,-forward),p=player.position,dx=Math.sin(a)*dt*speed,dz=Math.cos(a)*dt*speed;
 let prev=p.clone();
 if(free(p.x+dx,p.z))p.x+=dx;
 if(free(p.x,p.z+dz))p.z+=dz;
 const dy=a-player.rotation.y;
 player.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*(1-Math.exp(-dt*18));
 const distance=V.Distance(prev,p);
 walk(distance>.00001?run?2:1:0);
 stepDistance+=distance;
 if(stepDistance>(run?.94:.72)){sound.step(run?.9:.65);stepDistance=0}
}
function titleCamera(){
 const ratio=innerWidth/innerHeight;
 return ratio<1?[0,2,0,-.08,.12,Math.min(13,6.15/ratio)]:[-2.14,1.58,0,.025,.15,Math.max(7.52,11.9/ratio)]
}
function poseCamera(){
 if(indoors)return roomView();
 if(speakerShot())return;
 let [x,y,z,a,b,r]=look;
 if(playing)r*=Math.max(1,Math.min(1.42,.85*innerHeight/innerWidth));
 const dx=r*Math.sin(a)*Math.cos(b),dz=r*Math.cos(a)*Math.cos(b);
 let lift=0;
 if(dz<0&&z+dz< -4.85){
  const t=clamp((-4.85-z)/dz,0,1);
  if(Math.abs(x+dx*t+2.14)<3.1){
   // Raise the orbit near the cottage instead of looking through the wall.
   const d=Math.max(.28,t);
   camera.position.set(x+dx*d,y+r*Math.sin(b)*d+2.35*(1-t),z+dz*t);
   camera.setTarget(new V(x,y,z));return
  }
 }
 if(playing){
  if(x>7&&z>4&&dz<0&&z+dz<4.45){
   const t=clamp((z-4.4)/-dz,0,1);
   if(x+dx*t>7.25&&x+dx*t<12.75){
    camera.position.set(x+dx*t,y+2.65+r*.23,z+dz*t);camera.setTarget(new V(x,y,z));return
   }
  }
  for(const [cx,cz,radius] of collisions.slice(0,3)){
   const t=clamp(((cx-x)*dx+(cz-z)*dz)/(dx*dx+dz*dz),0,1);
   const proximity=Math.hypot(cx-x-dx*t,cz-z-dz*t);
   lift=Math.max(lift,clamp(1-proximity/(radius+.18),0,1)*clamp(t*7,0,1)*2.2)
  }
 }
 camera.position.set(x+dx,y+r*Math.sin(b)+lift,z+dz);
 camera.setTarget(new V(x,y,z))
}
