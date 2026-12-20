// Temporary motions never enter a save. Commit the effect only after the last beat.
let activityNow83=null;
const workTimes83={axe:[10,8,6,5],pickaxe:[18,12,8,4],shovel:[22,16,10,6]};
const duration83=k=>workTimes83[k]?.[farm[k]]??({sow:3.4,harvest:4.1,picnic:7,skip:2.7}[k]||1);
function noise83(freq,len,level,delay=0){
 const c=sound.ctx;if(!c||!sound.sfx)return;
 const buf=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate),data=buf.getChannelData(0);
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
 const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime+delay;
 src.buffer=buf;filter.type='bandpass';filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(freq*.46,t+len);
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+len);
 src.connect(filter).connect(gain).connect(sound.sfx);src.start(t)
}
function water83(light=false){
 noise83(1800+Math.random()*650,light?.32:.6,light?.095:.2);
 noise83(550,.33,.13);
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
 if(a.job86){if(a.tool&&a.score>=100)done=true;cleanup86(a)}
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
 for(const o of names83){o.tag.hidden=true;o.distance=V.Distance(o.point,player.position);o.priority=o.bit===0||o.bit===2}
 for(const {n,tag,point,bit,region,distance,priority} of names83.slice().sort((a,b)=>Number(b.priority)-Number(a.priority)||a.distance-b.distance)){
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
  placed.push([v.x,v.y,w]);tag.hidden=false;
  if(tag.textContent!==label)tag.textContent=label;
  tag.style.left=v.x+'px';tag.style.top=v.y+'px'
 }
}
function photo83(el,i){
 const img=document.createElement('img');img.className='photo83';img.alt=upgrades[i]+' in Marigold Farm';img.src=album83[i];el.prepend(img)
}
