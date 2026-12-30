// Human-only conversation layer. Add the nod above the authored head track so
// eyes, hair and accessories keep their own animation in head-local space.
const speakers=new Map();
let speakerId=-1;
function faceSpeaker(id){
 const s=speakers.get(id);
 speakerId=s?id:-1;
 if(!s)return;
 const r=s.root,p=player.position;
 // Face each other from the first dialogue frame, even on a short line.
 r.rotation.y=Math.atan2(p.x-r.position.x,p.z-r.position.z);

}
function joint(node){
 const pivot=new B.TransformNode(node.name+' gesture',scene);
 pivot.parent=node.parent;pivot.position.copyFrom(node.position);
 node.parent=pivot;node.position.setAll(0);
 return pivot
}
function smoothWeight(t){
 const v=clamp(t,0,1);return v*v*(3-2*v)
}
// Keep the rest mesh immutable. Blend only at the elbow, rotating the wrist
// and fingers rigidly together. The normal buffer follows the same rotation.
function bend(mesh,origin,mask){
 const buffers=['position','normal'].map(kind=>{
  const src=Float32Array.from(mesh.getVerticesData(kind)),dst=src.slice();
  mesh.setVerticesData(kind,dst,true);
  return {kind,src,dst}
 });
 const verts=buffers[0].src;
 const weights=Float32Array.from({length:verts.length/3},(_,i)=>mask(i,verts[3*i],verts[3*i+1],verts[3*i+2]));
 return (pitch,yaw=0,roll=0)=>{
  const m=B.Matrix.RotationYawPitchRoll(yaw,pitch,roll).m;
  for(const {kind,src,dst} of buffers){
   const [a,b,c]=kind==='position'?origin:[0,0,0];
   for(let j=0,i=0;j<src.length;j+=3,i++){
    const w=weights[i];if(!w)continue;
    const x=src[j]-a,y=src[j+1]-b,z=src[j+2]-c;
    dst[j]=src[j]+w*(x*(m[0]-1)+y*m[4]+z*m[8]);
    dst[j+1]=src[j+1]+w*(x*m[1]+y*(m[5]-1)+z*m[9]);
    dst[j+2]=src[j+2]+w*(x*m[2]+y*m[6]+z*(m[10]-1))
   }
   mesh.updateVerticesData(kind,dst)
  }
 }
}
function prepareSpeakers(){
 for(const [id,name,pace] of [[0,'Pip',1.14],[5,'Elias',.91],[6,'Martha',1]]){
  const root=lib[name].root;
  const nodes=root.getDescendants(),part=n=>nodes.find(p=>p.name===n);
  const neck=joint(part(name==='Pip'?'Head':name));
  let gesture;
  if(name==='Pip'){
   const arm=part('ArmL'),shoulder=joint(arm);
   const elbow=bend(arm,[.05,-.145,.012],(_,x,y)=>smoothWeight((-.106-y)/.079));
   gesture=(w,beat)=>{
    shoulder.rotation.z=(.17+.045*beat)*w;
    shoulder.rotation.x=-(.1+.035*beat)*w;
    elbow(-w*(Math.PI/2+beat*.29),.14*w)
   }
  }else if(name==='Elias'){
   gesture=artisan453(root,part)
  }else{
   // Both wrists cradle the same packet. Use one hinge across her two elbows.
   const elbow=[0,.668,.1245];
   const cuffs=bend(part('Sleeves'),elbow,(_,x,y,z)=>smoothWeight((z-.09)/.135));
   const hands=bend(part('Hands'),elbow,()=>1);
   const packet=part('Seed packet'),hinge=new B.TransformNode('Packet hinge',scene);
   hinge.parent=packet.parent;hinge.position.set(0,.668-.56625,.1245);
   packet.parent=hinge;packet.position.subtractInPlace(hinge.position);
   gesture=(w,beat)=>{
    const angle=-w*(.36+.29*beat);
    cuffs(angle);hands(angle);hinge.rotation.x=angle
   }
  }
  speakers.set(id,{root,neck,gesture,pace,home:root.rotation.y,blend:0,time:0})
 }
}
function animateSpeakers(dt){
 if(suspended||!['play','counter','welcome','passage','raising'].includes(screen))return;
 const chatting=screen==='play'&&!by('bubble').hidden;
 const dealing=screen==='counter'&&by('counter').querySelector('#sell,#selectturnip,#confirmTrade,#lightLanterns,#rootGift,#share,#pledge,#braid,#acceptInvite');
 if(!chatting&&!dealing&&screen!=='supper')speakerId=-1;
 for(const [id,s] of speakers){
  const host=indoors&&farm.home&&castIds[farm.home-1]===id;
  const active=playing&&(host&&chatting||!indoors&&(id===speakerId||screen==='raising'));
  const r=s.root,dx=player.position.x-r.position.x,dz=player.position.z-r.position.z;
  const delta=(active?Math.atan2(dx,dz):host?-.32:s.home)-r.rotation.y;
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  if(screen!=='supper'&&screen!=='raising')r.rotation.y+=turn*(1-Math.exp(-dt*(active?10:4.5)));
  if(!active&&s.blend===0){
   if(playing&&!indoors&&!farm.region&&screen==='play'){
    const interest=1-smoothWeight(clamp((Math.hypot(dx,dz)-1.3)/2.4,0,1));
    const side=shortArc(Math.atan2(dx,dz)-r.rotation.y);
    const target=Math.abs(side)<1.36?clamp(side,-.48,.48)*interest:0;
    s.neck.rotation.y+=(target-s.neck.rotation.y)*(1-Math.exp(-dt*5));
    s.neck.rotation.x=.022*Math.sin(gameTime*1.86+id)+interest*(id===5?.09:.025)
   }else s.neck.rotation.setAll(0);
   continue
  }
  if(active)s.time+=dt*s.pace;
  s.blend=clamp(s.blend+dt*(active?2.65:-2.25),0,1);
  const w=smoothWeight(s.blend),t=s.time;
  // Two lifts, a smaller follow-through, then relax before the next phrase.
  const phase=t%3.6,phrase=Math.floor(t/3.6);
  const greet=t<.95,listen33=phase>2.45||phrase%3===2;
  s.phrase52=greet?'greet':listen33?'listen':'speak';
  const quiet52=reduced.matches||ui34.quiet;
  const hear=smoothWeight((phase-2.24)/.48)*(1-smoothWeight((phase-3.19)/.41));
  const energy33=quiet52?.09:(phrase%3===2?.32:phrase%2?.78:1)*(1-.72*hear);
  const pulse=(center,width)=>Math.exp(-(((phase-center)/width)**2));
  const beat=pulse(.52,.19)+.82*pulse(phrase%2?1.64:1.36,.22)+.57*pulse(2.08,.2)
             -.56*pulse(.94,.2)-.42*pulse(1.77,.16);
  const rest=pulse(2.94,.31);
  // Elias is taller than the newcomer. Keep his gaze lowered between nods.
  const gaze=id===5?Math.atan2(.23,Math.max(.75,Math.hypot(dx,dz))):.02;
  s.neck.rotation.x=w*(gaze+energy33*.16*pulse(.74,.19)-.08*pulse(1.1,.18)
                       +.115*pulse(1.6,.21)+.035*Math.sin(t*3.7));
  s.neck.rotation.z=energy33*.047*w*Math.sin(t*2.39)+(quiet52?0:hear*.088*w);
  if(!quiet52)s.neck.rotation.x+=w*(.11*pulse(2.94,.21)-.061*pulse(.31,.17));
  const glance=shortArc(Math.atan2(dx,dz)-r.rotation.y);
  s.neck.rotation.y=w*(clamp(glance,-.32,.32)+.046*energy33*Math.sin(t*3.2));
  const lift52=greet&&!quiet52?1+.14*Math.sin(t*Math.PI/.95):1;
  const room=clamp((Math.hypot(dx,dz)-.23)/.67,.53,1);
  s.gesture(Math.min(1,lift52*w*room*energy33*(1-.49*rest)),clamp(beat,-.6,1));
  if(!s.blend)s.time=0
 }
}

// Compose a separate shot without changing the exploration orbit or saved zoom.
function speakerShot(){
 if(meetingActive){
  const narrow=innerWidth<=880;
  camera.position.set(0,1.89,narrow?13.05:11.95);
  return new V(narrow?0:1.04,narrow?.33:1.07,8)
 }
 const s=speakers.get(speakerId);
 if(!s||indoors||!playing||!(screen==='counter'||screen==='play'&&!by('bubble').hidden))return false;
 const {x,z}=s.root.position,market=speakerId===6;
 const dx=player.position.x-x,dz=player.position.z-z;
 const facing=Math.atan2(dx,dz),distance=Math.hypot(dx,dz);
 const angle=clamp(.76/distance,.54,.93);
 // Shoot past the player's shoulder, avoiding other characters on the farm.
 function clearance(a){
  let score=2;
  for(const id of [0,1,2,5]){
   if(id===speakerId)continue;
   const u=points[id][1]-x,v=points[id][2]-z;
   const t=clamp(u*Math.sin(a)+v*Math.cos(a),0,2.45);
   score=Math.min(score,Math.hypot(u-t*Math.sin(a),v-t*Math.cos(a))-(id===1?1.07:.39))
  }
  return score
 }
 let a=facing+angle;
 if(market)a=dx<0?Math.max(-.34,facing+.58):Math.min(.34,facing-.58);
 else if(clearance(a)<.28&&clearance(facing-angle)>clearance(a))a=facing-angle;
 const y=speakerId===0?1.08:speakerId===5?1.34:1.29;
 const narrow=innerWidth<=880&&screen==="counter";
 const r=(market?2.85:2.32)*Math.max(1,.66*innerHeight/innerWidth);
 const sn=Math.sin(a),cs=Math.cos(a);
 camera.position.set(x+r*sn,y+.32,z+r*cs);
 // Aim slightly right on wide screens to reserve the right third for choices.
 const shift=screen==='counter'&&innerWidth>880?r*.27:0;
 return new V(x+cs*shift,y-(narrow?.15*r:0),z-sn*shift)
}
