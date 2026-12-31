// Presentation state only. Never persist transient poses, tracks or audio.
const sun454=new B.Vector4();
const air87=new B.Vector4(),wake87=new B.Vector4(0,0,2,0),season87=new B.Vector4(),actor87=new B.Vector4(),paws87=new B.Vector4();
let time87=0,blend87=null,nextRipple87=0;
function transition87(clip){
 const poses=[];
 for(const o of clip.targetedAnimations){
  const k=o.animation.targetProperty,t=o.target;
  if(['rotationQuaternion','scaling','position'].includes(k)&&t[k]?.clone)poses.push([t,k,t[k].clone()])
 }
 blend87={start:performance.now(),poses}
}
scene.onAfterAnimationsObservable.add(()=>{
 if(!blend87)return;
 const u=(performance.now()-blend87.start)/185;
 if(u>=1||!playing||screen!=='play'||ride||inWater()){blend87=null;return}
 for(const [t,k,old] of blend87.poses)if(t[k]){
  const m=smoothWeight(u);
  if(k==='rotationQuaternion')B.Quaternion.SlerpToRef(old,t[k],m,t[k]);
  else V.LerpToRef(old,t[k],m,t[k])
 }
});
function ripple87(p){wake87.set(p.x,p.z,0,1)}
function dog87(d,i,t,dt,stride){
 const wet=inWater(d.root.position);
 if(d.wet87&&!wet&&d.root.position.z<40)d.dry87=t+.9;
 d.wet87=wet;
 const shake=clamp(((d.dry87||0)-t)/.9,0,1);
 const wiggle=Math.sin(shake*Math.PI)*Math.sin(shake*31);
 d.coat.rotation.z=.22*wiggle;
 d.head.rotation.z+=.44*wiggle;
 if(shake>.4&&t>(d.drop87||0)){d.drop87=t+.25;splash(d.root.position,'92e1ef')}
 const idle=1-clamp(stride*3,0,1);
 const sniff=idle*Math.pow(Math.max(0,Math.sin(.61*t+2*i)),8);
 d.head.rotation.x+=wet?-.22:sniff*(.57+.07*Math.cos(t*12));
 d.head.rotation.y=idle*.24*Math.sin(t*1.4+i);
 if(!(reduced.matches||ui34.quiet)){
  const perk=idle*Math.max(0,Math.sin(t*1.12+i*2))**7;
  d.head.rotation.z+=(i?-.16:.13)*perk;
  d.tail.rotation.y+=.12*Math.sin(t*9+i)*perk
 }
 d.coat.scaling.y=1+.018*Math.sin(t*(stride>.21?9:3.4));
 if(wet&&!resting(i)){
  for(const [leg,sign] of d.legs)leg.rotation.x=sign*.56*Math.sin(10*t+i);
  if(time87>nextRipple87&&stride>.1){ripple87(d.root.position);nextRipple87=time87+.72}
 }
}
const tracks87=[];
let foot87=0;
function print87(p){
 if(!playing||indoors||jumping||inWater()||farm.region===1)return;
 const snow=weather()===6,sand=farm.region===3;
 if(!snow&&!sand&&!rainy(weather())&&farm.region!==2)return;
 const i=foot87++%14;
 let mark=tracks87[i];
 if(!mark){
  const w=workshop();w.ball(0,0,0,.116,.008,.167,'8e6242');w.ball(0,0,-.111,.096,.009,.09,'8e6242');
  mark=tracks87[i]=w.finish('Trail impression');mark.isPickable=false
 }
 const a=player.rotation.y,s=i%2?1:-1;
 mark.position.set(p.x+.124*s*Math.cos(a),farm.region===2?.073:.016,p.z-.124*s*Math.sin(a));
 mark.rotation.y=a+.09*s;mark.layerMask=farm.region?portMask:0x0fffffff;
 mark.region87=farm.region;mark.born87=time87;mark.setEnabled(true)
}
function render87(dt){
 if(!suspended&&(!playing||['play','working','petting','travel','opening','chapter'].includes(screen)))time87+=dt;
 const f=playing?clock.read().fraction:.42,a=(f-.25)*Math.PI*2,w=playing?weather():0;
 const p=player.position,z=indoors?0:w===3?.87:rainy(w)?(w===4?1:.63):w===6?.4:0;
 air87.set(time87,a,z,indoors?0:farm.region);
 actor87.set(p.x,p.y,p.z,(reduced.matches||ui34.quiet)?0:w===2||w===4?1.85:1);
 wake87.z=Math.min(2,wake87.z+dt);
 if(playing&&screen==='play'&&inWater()&&pace>.15&&time87>nextRipple87){ripple87(p);nextRipple87=time87+.68}
 season87.set(time87,-1.18*Math.cos(a),.61,playing&&rainy(w)?1:0);
 const dog=i=>companions[i]?.root.isEnabled()?companions[i].root.position:{x:80,z:80};
 const l=dog(0),r=dog(1);paws87.set(l.x,l.z,r.x,r.z);
 const strength=indoors||farm.region?0:[0,0,.52,.78][prefs.shadows]*(1-.73*z)*clamp((Math.sin(a)+.24)*2.9,0,1);
 sun454.set(actor87.w?time87:0,Math.cos(a),strength,season87.w);
 terrain.setVector4('sun454',sun454);
 skyLight.setVector4('air87',air87);terrain.setVector4('season87',season87);terrain.setVector4('paws87',paws87);
 for(const mat of mats){
  mat.setVector4('sun454',sun454);mat.setVector4('paws87',paws87);mat.setVector4('actor87',actor87);mat.setVector4('air87',air87);mat.setVector4('wake87',wake87)
 }
 for(const m of tracks87){
  const age=time87-m.born87;
  if(age>6||m.region87!==farm.region||indoors)m.setEnabled(false);
  else m.scaling.setAll(1-smoothWeight((age-3)/3))
 }
 if(playing&&screen==='play'&&!indoors){
  for(const [id,s] of speakers){
   if(s.blend>0||s.root.isEnabled()===false)continue;
   const q=s.root.position,dist=Math.hypot(p.x-q.x,p.z-q.z);
   const angle=shortArc(Math.atan2(p.x-q.x,p.z-q.z)-s.root.rotation.y);
   const watch=(1-smoothWeight((dist-1.35)/3.4))*(1-smoothWeight((Math.abs(angle)-1.4)/1.1));
   s.neck.rotation.y+=(clamp(angle,-.55,.55)*watch+.05*Math.sin(time87+id)-s.neck.rotation.y)*(1-Math.exp(-dt*4));
   s.neck.rotation.x=.028*Math.sin(2.1*time87+id)+.025*watch
  }
 }
 wildlife87(f);score87(f,w)
}

// Short phrases share a cadence. Schedule on the audio clock, independently of FPS.
function voice87(bus,hz,when,len,amp,tone='sine',to=hz){
 const c=sound.ctx,v=c.createOscillator(),g=c.createGain();
 v.type=tone;v.frequency.setValueAtTime(hz,when);v.frequency.exponentialRampToValueAtTime(to,when+len);
 g.gain.setValueAtTime(.00001,when);g.gain.linearRampToValueAtTime(amp,when+Math.min(.055,len*.19));
 g.gain.exponentialRampToValueAtTime(.00001,when+len);
 v.connect(g).connect(bus);v.start(when);v.stop(when+len+.02)
}
function init87(c){
 const env=c.createGain();env.gain.value=0;env.connect(c.destination);
 const bed=c.createBufferSource(),filter=c.createBiquadFilter(),volume=c.createGain();
 volume.gain.value=0;filter.type='lowpass';bed.buffer=sound.noise;bed.loop=true;bed.connect(filter).connect(volume).connect(env);bed.start();
 const white=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=white.getChannelData(0);
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
 const drops=c.createBufferSource(),rain=c.createGain(),roof=c.createBiquadFilter();
 rain.gain.value=0;drops.buffer=white;drops.loop=true;roof.type='lowpass';drops.connect(roof).connect(rain).connect(env);drops.start();
 const pre=c.createGain();pre.connect(sound.music);
 return {white,env,pre,filter,volume,rain,roof,beat:0,next:0,event:0,update:0}
}
const songs87=[
 [2,9,14,16,18,16,14,9,4,11,14,18,21,18,16,14],
 [7,11,14,19,16,19,14,11,5,9,12,17,14,17,12,9],
 [0,7,14,12,15,10,7,5,-2,5,12,14,17,12,10,5],
 [5,12,17,21,19,17,12,14,0,7,12,16,19,16,14,12],
 [2,9,14,18,16,14,9,6,-3,4,9,14,16,14,9,4]
];
function score87(f,w){
 const c=sound.ctx,s=sound.valley87;if(!c||!s||suspended||c.state!=='running')return;
 roomSound47();
 const now=c.currentTime,night=f<.235||f>.79,r=indoors?4:farm.region;
 if(now>=s.update||s.region!==r){
  s.update=now+.12;
  const fade=(p,v)=>p.setTargetAtTime(v,now,.32);
  fade(s.pre.gain,playing?0:1);
  const depth=r===2?clamp((player.position.z-87)/26,0,1):0;
  const {x,z}=player.position;
  const grove=r===0?clamp(1-Math.hypot(x-10,z-19)/11,0,1):0;
  const market=r===1?clamp(1-Math.hypot(x,z-99)/14,0,1):r===0?clamp(1-Math.hypot(x-points[6][1],z-points[6][2])/7,0,1):0;
  const surge=.5+.32*Math.sin(.91*now)+.18*Math.sin(1.44*now);
  const shore=clamp(1-Math.max(0,128-z,z-184)/18,0,1);
  const sea=(.032+shore*(.067+.105*surge))*(trip7?.first&&!trip7.mode?clamp(trip7.time/9,.15,1):1);
  fade(s.volume.gain,r===3?sea:indoors?.012:.045+grove*.049+market*.032+depth*.086+(w===2?.09:0));
  fade(s.filter.frequency,r===3?510+shore*(465+790*surge):indoors?310:810-depth*370+grove*720-market*410);
  fade(s.rain.gain,rainy(w)?(w===4?.047:.026):0);fade(s.roof.frequency,indoors?870:5400)
 }
 if(!playing)return;
 if(s.region!==r){
  if(s.theme){
   // Retire the previous crossfade quickly on another crossing.
   if(s.tail55){
    const tail=s.tail55;tail.gain.setTargetAtTime(0,now,.026);
    setTimeout(()=>tail.disconnect(),240)
   }
   const old=s.tail55=s.theme;
   old.gain.setTargetAtTime(0,now,.4);
   setTimeout(()=>{old.disconnect();if(s.tail55===old)s.tail55=null},3300)
  }
  s.event=now+2.3;s.region=r;s.theme=c.createGain();s.theme.gain.value=0;s.theme.connect(sound.music);
  s.beat=0;s.next=now+.62;s.phrase=0
 }
 if(now+.1>=s.next){
  const t=Math.max(now+.015,s.next),i=s.beat++%32,j=i%16,part=songs87[r];
  const wet=rainy(w),step=(night?.48:r===1?.265:r===2?.42:.345)*(wet?1.12:1);
  const base=(night?110:164.814)*2**((i>=16?-5:0)/12);
  const bus=s.theme;
  bus.gain.setTargetAtTime((wet?.62:1)*(night?.68:1)*(screen==='festival38'?.25:1),now,.62);
  if(i%8===0)voice87(bus,base*.5*2**(part[j]/12),t,step*11,.095);
  if(i<28&&(!night||j%2===0)){
   const hz=base*2**(part[j]/12);
   voice87(bus,hz,t,step*5,.089,r===2||night?'sine':'triangle');
   voice87(bus,hz*2.002,t+.017,step*2,.018);
   if(s.phrase%2&&j%4===2&&!wet)voice87(bus,hz*1.5,t+step*.5,step*4,.032)
  }
  s.next=t+step;
  if(i===31&&++s.phrase%3===0)s.next+=(night?15:8)+Math.random()*4
 }
 if(((prefs.muted||!prefs.ambience)&&!prefs.captions55)||sound.focus47==='talk')return;
 if(screen==='festival38'){
  if(now>=(s.crowd||0)){
   s.crowd=now+5.2+Math.random()*3.1;
   for(let i=0;i<7;i++)voice87(s.env,145+Math.random()*195,now+i*.105,.29,.009,'triangle',130+Math.random()*150)
  }
  return
 }
 if(screen!=='play'||!by('bubble').hidden)return;
 if(now<s.event)return;
 s.event=now+(night?9:6)+Math.random()*5;
 const shift=.93+Math.random()*.14;
 const cue=(f,d,v,delay=0,to=f)=>voice87(sound.animals47,f*shift,now+delay,d,v,'sine',to*shift);
 if(indoors){if(fireBright&&!farm.shop&&!farm.home&&!farm.shed85){voice87(s.env,130,now,.08,.04,'sine',64);voice87(s.env,390,now+.12,.043,.016,'sine',110)}}
 else if(!r&&!night&&call39(sound.animals47,now))return;
 else if(r===1&&!night&&Math.hypot(player.position.x,player.position.z-99)<14){for(let i=0;i<5;i++)voice87(s.env,175+i%3*29,now+.13*i,.165,.016,'sine',154+i%2*63)}
 else if(r===3){cue(910,.39,.024,0,540);cue(780,.25,.018,.42,590)}
 else if(night){for(let j=0;j<4;j++)cue(3140,.069,.008,.085*j,3250)}
 else if(!rainy(w)){const freq=r===2?1360:1830;cue(freq,.14,.033,0,freq*1.41);cue(freq*1.22,.18,.023,.17,freq*.91)}
 if(!indoors&&now>=(s.bark47||0)&&now>=(sound.gap55||0)){
  const near=Math.min(...companions.filter(d=>d.joy>1&&d.root.isEnabled()).map(d=>Math.hypot(d.root.position.x-player.position.x,d.root.position.z-player.position.z)));
  if(near<7){
   const v=1-near/7;s.bark47=now+28+Math.random()*11;sound.gap55=now+9;
   caption55('Dog barks nearby',true);cue(386,.142,.038*v,.66,166);cue(344,.12,.028*v,.88,172)
  }
 }
}
function step87(strength){
 print87(player.position);
 foot47(strength)
}

// Suspended planters, window trim and a woven sunrise.
function interior87(w,green){
 const wood=green?'326650':'68361f',rim=green?'8ee0bd':'f1b664';
 for(const side of [-1,1]){
  const x=side*2.71;
  for(let i=0;i<3;i++){
   const z=-2.2+i*1.41;
   w.disc(x,2.41,z,.38,.23,.38,green?'bd5931':'ae7134');
   for(const a of [-1,1])w.disc(x+.138*a,2.6,z,.018,1.03,.018,wood);
   w.disc(x,2.6,z,.44,.07,.44,rim);
   for(let j=0;j<7;j++){
    const r=j*.898;
    w.ball(x+.14*Math.cos(r),2.62+.035*(j%2),z+.15*Math.sin(r),.23,.22,.23,j%2?'56a339':'30854b');
    if(green)w.ball(x+.19*Math.cos(r),2.77,z+.17*Math.sin(r),.079,.086,.081,i%2?'ff9bb2':'fff275')
   }
  }
  for(let j=0;j<4;j++){
   const z=-2.37+1.42*j;
   w.box(side*4.26,1.73,z,.06,1.22,1.12,'b8e8e2');
   for(const t of [-.61,0,.61]){w.box(side*4.21,1.7,z+t,.084,1.31,.055,wood);w.box(side*4.21,2.32+t,z,.084,.058,1.27,wood)}
  }
  for(let i=0;i<3;i++){
   const z=.02+.61*i;
   w.box(side*.91,.022,z,.045,.018,.61,rim)
  }
 }
 const c=green?'20715a':'983d26';
 for(let i=-9;i<=9;i++)w.box(i*.097,2.17,-2.87,.096,.79-.032*Math.abs(i),.054,c);
 w.disc(0,2.39,-2.808,.4,.32,.079,'ffd365');
 for(let j=0;j<9;j++)w.box(0,2.33-.05*j,-2.76,1.12-.105*j,.034,.04,j%2?rim:'fff1b1')
}
let flock87;
const wings87=[];
function skyBirds87(){
 flock87=new B.TransformNode('Swallows',scene);
 const w=workshop();
 for(let j=0;j<5;j++){
  const x=(j-2)*1.62,y=.26*Math.cos(j*1.8),z=-Math.abs(j-2)*1.48;
  w.ball(x,y,z,.23,.17,.68,'2d4051');
  w.ball(x,y+.04,z+.23,.15,.16,.3,'feefcf');
  for(const side of [-1,1]){
   const v=workshop();
   for(let n=1;n<6;n++)v.ball(side*n*.161,.18*Math.sin(n*.63),-.031*n,.29,.08,.31-.025*n,'28374b');
   const wing=v.finish('Flight feathers');wing.layerMask=portMask|0x0fffffff;wing.parent=flock87;
   wing.position.set(x,y,z);wings87.push([wing,side,j])
  }
 }
 const bodies=w.finish('Flock');bodies.layerMask=portMask|0x0fffffff;bodies.parent=flock87
}
function wildlife87(day){
 if(!flock87)skyBirds87();
 const visible=!!playing&&!indoors&&day>.24&&day<.79&&prefs.quality>0;
 flock87.setEnabled(visible);
 if(!visible)return;
 const t=time87*.114;
 flock87.position.set(25*Math.cos(t),6.8+1.45*Math.sin(1.9*t), (farm.region?100:6)+21*Math.sin(t));
 flock87.rotation.y=-t;flock87.rotation.z=.13*Math.sin(t);for(const [wing,side,j] of wings87)wing.rotation.z=side*(.12+.64*Math.sin(9.5*time87+.72*j)*smoothWeight(.5+Math.sin(time87+j*.4)));
}

// Calls follow the visible animals, with falloff across the pasture.
function call39(bus,t){
 const {x,z}=player.position;
 const nearest=[lib.Buttercup.root,lib.Clover.root,sheep84].map((m,i)=>
  [m?.isEnabled()?Math.hypot(x-m.position.x,z-m.position.z):Infinity,i]).sort((a,b)=>a[0]-b[0]);
 if(t<(sound.gap55||0))return false;
 const ready=nearest.filter(([d,i])=>d<9&&t>=sound.calls47[i]);
 if(!ready.length)return false;
 const [d,i]=ready.find(([,i])=>i!==sound.lastCall47)||ready[0];
 sound.calls47[i]=t+26+Math.random()*13;sound.lastCall47=i;sound.gap55=t+10;
 caption55(['Cow lows nearby','Hen clucks nearby','Sheep bleats nearby'][i],true);
 const volume=.055*(1-d/9)**1.35,shift=.91+.18*Math.random();
 const count=[1,2+Math.floor(Math.random()*2),3+Math.floor(Math.random()*2)][i];
 for(let k=0;k<count;k++){
  const f=[132,590,283][i]*shift*(1+.065*Math.sin(k)),start=t+k*(i===1?.16:.093)/shift;
  for(const h of [1,2,3])voice87(bus,f*h,start,[1.12,.145,.26][i]/shift,volume/h,'triangle',f*h*[.69,.63,.89][i])
 }
 return true
}

// Observe jobs before automatic packing clears them. Combine simultaneous completions.
function batches39(dt=0){
 if(!playing)return;
 const finished=[];
 machines20.forEach((name,i)=>{
  const job=farm['job20_'+i],due=farm['end20_'+i];
  if(job&&due&&!dueIn('end20_'+i)){
   if(batches39.last[i]!==due)finished.push(name);
   batches39.last[i]=due
  }else batches39.last[i]=0
 });
 batchNotice47(finished,dt);
}
batches39.last=[];
