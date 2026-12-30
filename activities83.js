// Temporary motions never enter a save. Commit the effect only after the last beat.
let activityNow83=null;
const workTimes83={axe:[10,8,6,5],pickaxe:[18,12,8,4],shovel:[22,16,10,6]};
const duration83=k=>workTimes83[k]?.[farm[k]]??({sow:3.4,harvest:4.1,picnic:7,skip:2.7}[k]||1);
function noise83(freq,len,level,delay=0,bus=sound.effects47||sound.sfx){
 const c=sound.ctx,buf=sound.valley87?.white;if(!buf||!bus||prefs.muted)return;
 freq*=.96+Math.random()*.08;
 const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime+delay;
 src.buffer=buf;filter.type='bandpass';filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(freq*.46,t+len);
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+len);
 src.connect(filter).connect(gain).connect(bus);src.start(t,Math.random()*(buf.duration-len),len)
}
function water83(light=false){
 noise83(1800+Math.random()*650,light?.32:.6,light?.075:.15);
 noise83(550,.33,light?.065:.099);
 for(let j=0;j<4;j++)soundCue(350+Math.random()*740,.09,.015,j*.047)
}
function activity83(kind,x,z,finish,base=false){
 if(activityNow83)return;
 if(!base&&!['picnic','bench'].includes(kind))return begin86(kind,x,z,finish);
 if(ride||jumping||inWater())return say('On foot','Stand on dry ground first.');
 stopGame();walk(0);
 if(!petRig)petRig=preparePetRig();
 const tool=!!workTimes83[kind],p=player.position,angle=Math.atan2(x-p.x,z-p.z);
 const a=activityNow83={kind,angle,tool,finish,duration:duration83(kind),eye:camera.position.clone(),focus:new V(p.x,1.04,p.z),time:0,beat:-1,origin:p.clone(),props:[],yaw:player.rotation.y,slot:farm.slot8};
 openMenu('working');by('hud').hidden=true;by('job83').hidden=false;
 by('jobLabel83').textContent=({pickaxe:'Breaking rocks',shovel:'Turning soil',sow:'Sowing seeds',harvest:'Gathering the crop',picnic:'A picnic together',skip:'Skipping stones'})[kind]+(tool?' · '+toolName(kind):'');
 if(tool)useTool(kind,true);
 else heldTool?.setEnabled(false);
 function prop(name,draw){
  const w=workshop();draw(w);const m=w.finish(name);m.layerMask=0x2fffffff;a.props.push(m);return m
 }
 if(kind==='picnic'){
  a.angle=goal[3];
  if(!lastPaw||V.Distance(p,lastPaw)>.9)placeDogs();
  const rug=prop('Picnic blanket',w=>{
   for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)w.box(i*.31,.025,j*.31,.311,.017,.311,(i+j)%2?'bb2928':'ffeac2');
   w.disc(.77,.05,.36,.49,.32,.43,'99501e');w.disc(.77,.36,.36,.53,.05,.46,'f19d37');
   for(let j=0;j<3;j++)w.ball(.65+j*.12,.39,.35,.17,.17,.17,j?'fa4423':'c6ef46');
   w.disc(-.51,.05,.63,.41,.04,.41,w.cream)
  });rug.position.copyFrom(p);rug.rotation.y=a.angle;
  a.food=prop('Bread',w=>{w.ball(0,0,0,.28,.13,.16,'e07b21');for(let j=-1;j<2;j++)w.ball(.062*j,.085,0,.034,.05,.12,'ffce79')});
  a.dogs=companions.map((d,i)=>resting(i)||!d.root.isEnabled()?null:{d,start:d.root.position.clone(),yaw:d.root.rotation.y})
 }
 if(kind==='skip')a.stone=prop('Skipping stone',w=>w.ball(0,0,0,.16,.07,.13,'5c5451'));
 if(kind==='harvest'||kind==='sow')a.bundle=prop('Handful',w=>{
  for(let i=-2;i<=2;i++)w.ball(i*.046,0,0,.058,kind==='harvest'?.31:.055,.065,kind==='harvest'?'f2b52f':'ffd888')
 });
 if(tool||a.bundle)for(let j=0;j<5;j++){
  const m=prop('Worked soil',w=>{for(let i=0;i<5;i++)w.ball(.074*Math.cos(i*4),0,.074*Math.sin(i*4),.108,.11,.105,kind==='pickaxe'?'aaa8a2':'8e4a24')});m.setEnabled(false)
 }
}
function end83(done){
 const a=activityNow83;if(!a)return;
 if(a.seated)player.setEnabled(true);
 if(a.searchFilm)a.searchFilm.remove();
 if(a.job86){
  // Finishing contact is irreversible even if Escape arrives during recovery.
  if(a.tool&&a.score>=100&&!done){train9(a);done=true}
  cleanup86(a)
 }
 if(a.care){if(a.care.head)a.care.head.rotation.x=0;else a.care.root.rotation.x=0}
 by('cancel83').textContent='Cancel';activityNow83=null;by('job83').hidden=true;
 for(const m of a.props)m.dispose();
 for(const item of a.dogs||[])if(item){item.d.root.position.copyFrom(item.start);item.d.root.rotation.y=item.yaw;item.d.head.rotation.x=0;for(const [leg] of item.d.legs)leg.rotation.x=0}
 player.position.copyFrom(a.origin);player.rotation.set(0,done?a.angle:a.yaw,0);
 for(const joint of [...petRig,...(swimRig||[])])joint.rotation.setAll(0);
 if(farmArm){farmArm.rotation.setAll(0);farmGrip.rotation.setAll(0)}
 if(a.tool){heldTool?.dispose();heldTool=null}
 openMenu('play');
 if(done)a.finish();if(done||a.job86)save()
}
by('cancel83').onclick=()=>petScene?petScene.aborted=true:end83(false);
function tick83(dt){
 const a=activityNow83;if(!a||suspended)return;
 if(a.job86)return frame86(a,dt);
 const {kind:k,angle:y,origin:p,tool}=a,t=a.time+=dt,u=Math.min(1,t/a.duration),sn=Math.sin(y),cs=Math.cos(y);
 const pos=(x,h,z)=>new V(p.x+x*cs+z*sn,h,p.z-x*sn+z*cs);
 const fade=Math.min(1,t*3,(1-u)*a.duration*3);
 const cycles=tool?Math.max(4,Math.round(a.duration/(1.55-.18*farm[k]))):k==='skip'?1:3;
 const v=u*cycles,beat=Math.floor(v),phase=v-beat,hit=Math.pow(Math.sin(Math.PI*phase),4);
 const timeLeft=Math.ceil(a.duration-t);
 by('work83').value=u;by('seconds83').textContent=Math.max(0,timeLeft)+' s';
 const arms=swimRig;
 player.rotation.y=y;
 if(k==='search'){searchFrame91(a,u);if(u>=1)end83(true);return}
 if(k==='bench'){sit85(a,u);if(u>=1)end83(true);return}
 if(a.care){careFrame84(a,u);if(u>=1)end83(true);return}
 if(k==='picnic'){
  const bite=hit*fade;
  player.position.y=-.43*fade;
  player.rotation.x=.12*fade;
  if(arms){arms[2].rotation.x=arms[3].rotation.x=-1.42*fade;arms[0].rotation.x=arms[1].rotation.x=-(1.17+.93*bite)*fade}
  a.food.position.copyFrom(pos(0,.53+.23*bite,.46-.12*bite));a.food.scaling.setAll(1-.52*u);
  a.dogs.forEach((item,i)=>{
   if(!item)return;
   const {d,start,yaw}=item,r=d.root,b=smoothWeight(Math.min(1,t/1.6,(a.duration-t)/1.6));
   const target=pos(i?1.08:-1.08,0,-.21);
   if(!clearPath(start,target))return;
   V.LerpToRef(start,target,b,r.position);r.rotation.y=yaw+shortArc(Math.atan2(p.x-target.x,p.z-target.z)-yaw)*b;
   for(const [leg,s] of d.legs)leg.rotation.x=s*Math.sin(t*14)*b*(1-b)*1.9;
   d.head.rotation.x=-.22*b+.1*Math.sin(t*5);d.tail.rotation.y=.55*Math.sin(t*11)
  });
  if(beat!==a.beat&&beat>0)noise83(2700,.23,.12)
 }else if(k==='skip'){
  const toss=Math.min(1,t/.68);
  if(arms){arms[1].rotation.x=fade*(1-2.67*toss);arms[1].rotation.z=-.84*fade}
  const flight=Math.max(0,(t-.68)/.49),j=Math.floor(flight),f=flight-j;
  a.stone.position.copyFrom(pos(-.3*(1-toss),.1+.81*Math.max(0,1-flight)+.66*Math.sin(Math.PI*f)/(j+1),.48+flight*1.34));
  if(j>0&&a.skip!==j){a.skip=j;splash(a.stone.position,'92e1ef');soundCue(590+j*80,.115,.04)}
 }else{
  const side=.48*Math.sin((u-.5)*2.8)*fade;
  const step=pos(side,0,0);if(free(step.x,step.z,false))player.position.copyFrom(step);
  const crouch=(tool?.26:.73)*hit*fade;
  petRig[3].rotation.x=petRig[4].rotation.x=-crouch;
  petRig[5].rotation.x=petRig[6].rotation.x=1.95*crouch;
  player.rotation.x=(tool?.1+.28*hit:.16+.39*hit)*fade;
  player.position.y=-(tool?.045:.19)*hit;
  if(arms){
   arms[0].rotation.x=-(tool?.63:.42+.7*hit)*fade;
   arms[1].rotation.x=tool?0:-(k==='sow'?1.1+.58*hit:.61+.26*hit)*fade;
   arms[1].rotation.z=k==='sow'?.65*Math.sin(v*Math.PI*2):0;
   for(let i=2;i<4;i++)arms[i].rotation.x=(i===2?1:-1)*.18*Math.sin(2*Math.PI*v)*fade
  }
  if(tool){
   farmArm.rotation.x=-(2.49-2.08*hit)*fade;
   farmGrip.rotation.x=-.68+.19*hit;
   heldTool.setEnabled(true)
  }
  if(a.bundle){a.bundle.position.copyFrom(pos(side-.18,.78-.47*hit,.69));a.bundle.scaling.setAll(k==='harvest'?1-hit:hit)}
  if(phase>=.43&&beat!==a.beat){
   a.beat=beat;
   if(tool){noise83(k==='pickaxe'?2100:620,.32,.21);soundCue(k==='pickaxe'?358:112,.16,.07,0,'triangle')}
   else if(k==='harvest'){noise83(3400,.47,.18);noise83(980,.31,.19,.07)}
   else for(let j=0;j<6;j++)noise83(2200+160*j,.08,.13,j*.044)
  }
  a.props.slice(-5).forEach((m,i)=>{
   const f=(phase-.45)*2.5;m.setEnabled(f>0&&f<1);
   if(m.isEnabled()){m.position.copyFrom(pos(side+(i-2)*.19*f,.19+.39*Math.sin(Math.PI*f),.95+.11*i*f));m.scaling.setAll((1-f)*(k==='sow'?.48:1))}
  })
 }
 a.beat=k==='picnic'?beat:a.beat;
 const view=k==='picnic'?0:k==='skip'?2.38:1.16;
 const eye=pos(Math.sin(view)*3.25,1.98,Math.cos(view)*3.25);
 const mix=smoothWeight(Math.min(t,a.duration-t)/.55);
 V.LerpToRef(a.eye,eye,mix,camera.position);
 camera.setTarget(V.Lerp(a.focus,pos(0,.72,k==='skip'?2.3:.38),mix));
 if(u>=1)end83(true)
}

let names83;
function landmarks83(){
 if(!names83){
  const el=document.createElement('div');el.id='places83';el.setAttribute('aria-hidden','true');by('hud').prepend(el);
  const list=[
   ['Marigold Cottage',points[3][1],3.75,points[3][2]],['Kitchen Garden',-5.8,1.15,4.8],['Turnip Row',points[7][1],1,points[7][2]],
   ['Deep Bed',deepX,1.12,deepZ],['Eastern Market',18.6,3.6,9.78],['Willow Bend',33,2.7,10.64],
   ['Pip’s Crossroads',.68,3.3,11.7],['Lantern Pond',-5.1,1.16,22.7],
   ['Lantern Row · Noticeboard',4,2.4,23],['Orchard · Apple tree',10,4.38,19,1],['Greenhouse',14,3.08,24,0],
   ['Barn',18,3.08,21,2],['Extra field',8,1.05,22,7],['Rest bench',7,1,25],['Corn field',5.8,1.9,4.8],['East gate',points[11][1],2.6,points[11][2]],['Willow grove',points[12][1],2.4,points[12][2]],
   ['Western Market',0,3,88,null,1],['Wishing Fountain',0,2.85,101,null,1],['Clock Tower',0,6,114,null,1],
   ['Whispering Woods',0,3,88,null,2],['Ancient ruins',0,5.8,114,null,2],['Azure Coast',0,3,88,null,3],
   ...homeX.map((x,i)=>[villagerNames[i]+'’s house',x,3.4,30.7]),
   ...farmSites.slice(1).map(([n,x,z])=>[n,x,1.09,z]),
   ...[1,2,5,6,10,farmStart].map(i=>[points[i][0],points[i][1],2.24,points[i][2]])
  ];
  names83=list.map(([n,x,h,z,bit,region=0])=>{
   const tag=document.createElement('span');el.append(tag);
   return {n,point:new V(x,h,z),bit,region,tag}
  })
 }
 const el=by('places83');
 el.hidden=indoors||screen!=='play'||!by('bubble').hidden||!by('lens').hidden;
 if(el.hidden)return;
 const viewport=camera.viewport.toGlobal(innerWidth,innerHeight),transform=scene.getTransformMatrix(),placed=[];
 const head15=V.Project(new V(player.position.x,player.position.y+1.39,player.position.z),B.Matrix.Identity(),transform,viewport);
 for(const o of names83){o.visible=false;o.distance=V.Distance(o.point,player.position);o.priority=o.bit===0||o.bit===2}
 for(const entry of names83.slice().sort((a,b)=>Number(b.priority)-Number(a.priority)||a.distance-b.distance)){
  const {n,tag,point,bit,region,distance,priority}=entry;
  if(farm.region!==region||distance>(priority?20:10.8)||placed.length>=5)continue;
  const v=V.Project(point,B.Matrix.Identity(),transform,viewport);
  if(priority&&bought(bit)&&camera.position.z<point.z-1.6&&distance<12){
   const door=V.Project(new V(point.x,1.75,point.z-1.37),B.Matrix.Identity(),transform,viewport);
   if(door.z>=0&&door.z<=1&&door.x>85&&door.x<innerWidth-85&&door.y>158&&door.y<innerHeight-125)continue
  }
  if(priority&&v.z>=0&&v.z<=1){
   if(v.x<0||v.x>innerWidth)continue;
   v.x=clamp(v.x,78,innerWidth-78);v.y=clamp(v.y,innerWidth<720?229:169,innerHeight-129)
  }
  if(Math.abs(v.x-innerWidth/2)<116&&Math.abs(v.y-innerHeight*.44)<62)v.y=innerHeight*.44-67;
  if(v.z<0||v.z>1||v.y<105||v.y>innerHeight-128||v.x<65||v.x>innerWidth-65)continue;
  if(!priority&&v.y<200&&(v.x<212||v.x>innerWidth-280))continue;
  const label=n+(bit!=null&&!bought(bit)?' · Locked':'');
  const w=label.length*3.1+10;
  for(let j=0;j<3&&placed.some(([x,y,r])=>Math.abs(x-v.x)<r+w&&Math.abs(y-v.y)<31);j++)v.y-=32;
  if(v.y<105||placed.some(([x,y,r])=>Math.abs(x-v.x)<r+w&&Math.abs(y-v.y)<31))continue;
  // Keep labels clear of the farmer at close zoom.

  if(Math.abs(v.x-head15.x)<w+innerHeight*.13&&Math.abs(v.y-head15.y)<innerHeight*.16)continue;
  placed.push([v.x,v.y,w]);entry.visible=true;
  if(tag.textContent!==label)tag.textContent=label;
  tag.style.left=v.x+'px';tag.style.top=v.y+'px'
 }
 for(const {tag,visible} of names83)if(tag.hidden===visible)tag.hidden=!visible
}
// The optional project photographs are not part of the playable scene.
// Share one background request. On failure, leave project text usable and
// allow the next visit to retry without reloading the farm.
let photos51=null;
function loadPhotos51(){
 if(!photos51)photos51=new Promise(resolve=>{
  const script=document.createElement('script');
  script.src='album83.js?v=380';script.fetchPriority='low';
  script.onload=()=>resolve(album83);
  script.onerror=()=>{photos51=null;script.remove();resolve(null)};
  document.head.append(script)
 });
 return photos51
}
function photo83(el,i){
 const img=document.createElement('img');
 img.className='photo83';img.alt=upgrades[i]+' in Marigold Farm';
 img.hidden=true;el.prepend(img);
 loadPhotos51().then(photos=>{
  if(!photos||!photos[i]){img.remove();return}
  img.src=photos[i];img.hidden=false
 })
}
// Small transient props are owned by the calling activity or outing.
function findProps91(type){
 const parts=[];
 function prop(name,build){
  const w=workshop();build(w);const m=w.finish(name);m.layerMask=0x2fffffff;m.setEnabled(false);parts.push(m);return m
 }
 const prize=prop('Unearthed '+type,w=>{
  if(type==='seed'){
   w.ball(0,0,0,.21,.23,.17,'e0a343');
   for(const s of [-1,1])w.ball(.064*s,.1,0,.15,.086,.069,'78da55')
  }else if(type==='coin'){
   w.ball(0,0,0,.23,.23,.18,'99482a');w.disc(0,.075,0,.14,.054,.14,'ffcf56');
   for(let j=0;j<3;j++)w.disc(.098*j-.09,.1+j*.025,0,.098,.034,.098,'ffd747')
  }else{
   w.disc(0,-.091,0,.27,.182,.27,'d49336');
   for(const y of [-.098,.068])w.disc(0,y,0,.305,.043,.305,'ffe282');
   for(let j=0;j<6;j++)w.ball(.131*Math.sin(j*1.047),0,.131*Math.cos(j*1.047),.069,.094,.069,'53eedb');
   w.ball(0,.086,0,.18,.21,.18,'7bf4fa')
  }
 });
 const soil=Array.from({length:10},(_,i)=>prop('Soil',w=>w.ball(0,0,0,.084,.063,.073,i%2?'744122':'ad7141')));
 return {parts,prize,soil,beat:-1}
}
function uncover91(f,p,yaw,t,duration,show=true){
 const sn=Math.sin(yaw),cs=Math.cos(yaw),u=t/duration;
 const beat=Math.floor(t*5);
 if(t>=0&&u<.72&&beat!==f.beat){f.beat=beat;noise83(850,.11,.08)}
 f.soil.forEach((m,i)=>{
  const a=(t*2.7+i*.38)%1,side=(i%2?1:-1)*(.06+a*(.18+i*.027)),back=a*(.29+.026*i);
  m.setEnabled(t>0&&u<.8&&a>0);
  m.position.set(p.x+cs*side-sn*back,.042+.96*a*(1-a),p.z-sn*side-cs*back);
  m.rotation.x=a*8;m.scaling.setAll(1-a*.66)
 });
 const v=clamp((u-.58)/.27,0,1),m=f.prize;
 m.setEnabled(show&&v>0);m.scaling.setAll(Math.min(v*2,1));
 m.position.set(p.x,.035+.79*smoothWeight(v)+.14*Math.sin(v*Math.PI),p.z);
 m.rotation.y=t*3;m.rotation.z=.24*Math.sin(t*6);
 if(show&&v>.1&&!f.ping){f.ping=true;[440,659,880,1109,1320].forEach((hz,j)=>soundCue(hz,.58,.065-j*.008,j*.093))}
}
function paw91(d,t,strength){
 const beat=Math.sin(t*17);
 d.head.rotation.x=strength*(.76+.118*Math.cos(t*17));d.head.rotation.z=.09*beat*strength;
 d.tail.rotation.y=.72*Math.sin(t*13);
 for(const [leg,sign,end] of d.legs)leg.rotation.x=strength*(end>0?-.32+.84*sign*beat:.17)
}
function search91(i,finish,sites=sites9){
 const [,x,z]=sites[i];
 activity83('search',x,z,finish,true);
 const a=activityNow83;if(!a||a.kind!=='search')return;
 a.duration=i===1||i===4?7.2:5.4;
 a.searchFilm=document.createElement('div');
 a.searchFilm.style.cssText='position:fixed;inset:0;border-block:7vh solid #0c1b21;pointer-events:none;z-index:3;opacity:0';
 a.searchFilm.style.cssText+=';text-align:center;color:#fff4c9;font:600 clamp(11px,2vh,18px) Georgia;letter-spacing:.15em';
 a.searchFilm.textContent=sites[i][0].toUpperCase();
 a.searchFilm.style.lineHeight='5vh';
 document.body.append(a.searchFilm);soundCue(196,.68,.045);
 a.site=i;a.find=findProps91('relic');a.props.push(...a.find.parts);
 by('jobLabel83').textContent=['','Searching the hollow','Sifting river stones','Inspecting crystals','Tracing the sun dial'][i]||'Uncovering the tide lens';
 const p=a.origin,dist=Math.hypot(x-p.x,z-p.z),sn=Math.sin(a.angle),cs=Math.cos(a.angle);
 const spot=(side,fwd)=>new V(p.x+side*cs+fwd*sn,0,p.z+fwd*cs-side*sn);
 a.spot=spot(0,Math.min(.93,dist*.58));
 a.dogs=companions.map((d,j)=>{
  if(resting(j)||!d.root.isEnabled())return null;
  const side=j?1:-1;
  const dest=[spot(side*.71,.43),spot(side*.82,-.18),spot(side*.65,-.44)].find(q=>free(q.x,q.z,false)&&!inWater(q)&&clearPath(d.root.position,q));
  return dest?{d,dest,start:d.root.position.clone(),yaw:d.root.rotation.y}:null
 });
 // Frame the paws from above and stay inside the arch when close to a pillar.
 a.close=spot(-2.65,-.61);a.close.y=2.38;
 if(i===4){
  a.close=spot(-1.56,-1.09);
  if(Math.abs(a.close.z-114)<1.36)a.close.x=clamp(a.close.x,-1.25,1.25);
  a.close.y=3.19
 }
 if(i===11){a.eye.x=clamp(a.eye.x,-1.75,1.75);a.eye.z=clamp(a.eye.z,190,197.9);a.eye.y=Math.min(a.eye.y,3.1);a.close.x=clamp(a.close.x,-1.87,1.87);a.close.z=Math.min(197.9,a.close.z)}
 if(i===3){a.close.x=clamp(a.close.x,16.44,19.56);a.close.z=Math.min(119.86,a.close.z)}
 a.aim=a.spot.clone();a.aim.y=.66
}
function searchFrame91(a,u){
 const t=a.time*4.55/a.duration,fade=smoothWeight(clamp(t/.84,0,1))*smoothWeight(clamp((1-u)*6,0,1));
 const bend=fade*(.71+.05*Math.sin(9*t)),dig=clamp((t-.63)*4,0,1)*clamp((2.77-t)*4,0,1);
 player.rotation.y=a.yaw+shortArc(a.angle-a.yaw)*smoothWeight(Math.min(1,t*2));
 player.position.y=-.33*fade;player.rotation.x=.57*bend;
 petRig[3].rotation.x=-bend;petRig[4].rotation.x=-1.54*bend;
 petRig[5].rotation.x=1.96*bend;petRig[6].rotation.x=1.6*bend;
 petRig[2].rotation.x=-(.98+.32*Math.sin(t*8)*dig+(a.site===4?.73:0))*fade;
 petRig[2].rotation.z=fade*.33*Math.cos(t*5);petRig[1].rotation.x=.32*fade;
 for(const item of a.dogs)if(item){
  const {d,start,yaw,dest}=item,q=d.root.position;
  V.LerpToRef(start,dest,fade,q);
  const face=Math.atan2(a.spot.x-q.x,a.spot.z-q.z);
  d.root.rotation.y=yaw+shortArc(face-yaw)*fade;
  paw91(d,t+(d===companions[0]?0:.15),dig);
  if(!dig)for(const [leg,sign] of d.legs)leg.rotation.x=sign*.42*Math.sin(19*t)*Math.sin(fade*Math.PI)
 }
 uncover91(a.find,a.spot,a.angle,t-.7,2.79);
 a.find.prize.position.y+=(a.site===4?.88:.65)*smoothWeight(clamp((t-2.26)/.65,0,1));
 if(t>3.1)a.find.prize.position.y+=.13*Math.sin((t-3.1)*3);
 a.find.prize.scaling.scaleInPlace(fade);
 const sparkle=clamp((u-.53)*4,0,1);
 if(sparkle>0){
  if(!a.sparks){
   a.sparks=Array.from({length:12},(_,j)=>{
    const w=workshop();w.ball(0,0,0,.034,.11,.034,j%2?'ffcd54':'fffacb');w.ball(0,0,0,.095,.024,.024,'fff3a3');
    const m=w.finish('Sun glint');m.layerMask=camera.layerMask;a.props.push(m);return m
   })
  }
  a.sparks.forEach((m,j)=>{
   const phase=j*2.4+u*3,r=.18+sparkle*.32;
   m.position.copyFrom(a.find.prize.position);m.position.x+=r*Math.cos(phase);m.position.z+=r*Math.sin(phase);m.position.y+=.32*Math.sin(j*7+u*5);
   m.scaling.setAll(Math.sin(sparkle*Math.PI)*(.68+.32*Math.cos(phase*6)))
  })
 }
 // Track from the approach to the paws and follow the find into the light.
 const push=smoothWeight(clamp((u-.16)/.39,0,1)),rise=smoothWeight(clamp((u-.49)/.21,0,1));
 const eye=V.Lerp(a.close,a.spot,.33*push+.14*rise);
 eye.y=a.close.y-.73*push+.68*rise;
 const aim=V.Lerp(a.aim,a.find.prize.position,rise*.93);
 aim.y-=.34*push*(1-rise);
 a.searchFilm.style.opacity=fade;
 if(!a.rustle&&u>.19){a.rustle=true;noise83(a.site===1?460:1360,.49,.12);soundCue(294,.55,.042)}
 V.LerpToRef(a.eye,eye,fade,camera.position);camera.setTarget(V.Lerp(a.focus,aim,fade))
}
