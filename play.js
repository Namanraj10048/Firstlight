// Movement, companion play and field actions. Temporary activities never change a story stage.
let jumping=0,ride='',pace=0,gameTime=0,outing=null,stick,boat,horse,swimRig,playNote=0;
const pond=(x,z)=>z>=80&&farm.region===3?x>51&&x<81&&z>130&&z<145:z>=80?pool9(x,z)<1:((x+5.1)/4.5)**2+((z-22.7)/3.65)**2<1;
function inWater(p=player.position){return !indoors&&pond(p.x,p.z)}
function hintLife(line){
 by('news').textContent=line;by('news').hidden=false;playNote=5
}
function hop(){
 if(screen!=='play'||indoors||jumping||!by('bubble').hidden)return;
 if(inWater()){splash(player.position,'74ddea');return}
 jumping=.001;sound.step(.42)
}
function travelSpeed(dt,run,walking){
 const fast=ride==='horse'?6.05:run?worldRules.run:worldRules.walk;
 const speed=indoors?worldRules.walk:inWater()?ride==='boat'?(row86>gameTime?4.8:3.2):1.57:fast;
 pace=walking?Math.min(speed,pace+dt*14):0;
 return pace
}
function fieldPlay(dt){
 gameTime+=dt;
 if(playNote>0&&(playNote-=dt)<=0)by('news').hidden=true;
 const p=player.position,wet=inWater();
 if(indoors||wet&&ride!=='boat'||!wet&&ride==='boat')ride='';
 if(jumping)jumping+=dt;
 if(jumping>=.74||wet||indoors)jumping=0;
 const jump=jumping?Math.sin(jumping/.74*Math.PI)*.73:0;
 const swim=wet&&ride!=='boat';
 player.position.y=(farm.region===3?height10(p.x,p.z):0)+jump+(swim?-.81+.05*Math.sin(gameTime*5):ride==='horse'?.78:ride==='boat'?.08:0);
 if(!swimRig){
  swimRig=['ArmL','ArmR','ThighL','ThighR'].map(name=>{
   const n=player.getDescendants().find(m=>m.name===name);
   const pivot=new B.TransformNode('Outing '+name,scene);
   pivot.parent=n.parent;pivot.setPivotPoint(n.position.clone());n.parent=pivot;return pivot
  })
 }
 swimRig.forEach((n,j)=>{
  const phase=gameTime*5+(j%2)*Math.PI+(j>=2?.68:0);
  const pull33=.37+.63*smoothWeight(stroke84);
  n.rotation.x=swim?(j<2?-1.26+pull33*(Math.sin(phase)+.14*Math.sin(2*phase)):.56*pull33*Math.cos(phase)):ride?(j<2?-.98:-.95):-.48*jump;
  n.rotation.y=0;
  if(ride==="boat"&&row86>gameTime&&j<2)n.rotation.x+=(j?1:-1)*rowSide86*.7*Math.sin((row86-gameTime)*7.85);
  n.rotation.z=swim&&j<2?(j?-.81:.81)*Math.cos(phase)*pull33:0
 });
 for(const [leg,sign] of gait85)leg.rotation.x=ride==='horse'&&mode?sign*.52*Math.sin(gameTime*11):0;
 for(const [id,m] of [['horse',horse],['boat',boat]]){
  m.setEnabled(ride===id);
  if(ride===id){
   m.position.set(p.x,jump+(id==='horse'&&mode ? .04*Math.abs(Math.sin(gameTime*10)):0),p.z);
   m.rotation.y=player.rotation.y
  }
 }
 crawl84(swim,dt);
 if(outing)outdoorGame(dt);
 else if(!indoors)for(const [i,d] of companions.entries()){
  if(!resting(i)&&inWater(d.root.position))d.root.position.y=-.31+.038*Math.sin(gameTime*6+i)
 }
}
function mount(id){
 ride=ride===id?'':id;hintLife(ride?'Press R to dismount.':'Back on foot.')
}
function soundCue(f,h=.105,v=.032,delay=0,shape='sine',bus=sound.effects47||sound.sfx){
 if(!sound.ctx||!bus||prefs.muted)return;
 const ctx=sound.ctx,t=ctx.currentTime+delay,n=ctx.createOscillator(),g=ctx.createGain();
 n.type=shape;n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(f*.81,t+h);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+h);
 n.connect(g).connect(bus);n.start(t);n.stop(t+h+.02)
}
function murmur(id,text){
 const j=castIds.indexOf(id);if(j<0)return;
 const pitch=[330,158,232,191][j],line=lineBus47();if(!line)return;
 for(let i=0;i<Math.min(8,Math.ceil(text.length/6));i++){
  const a=pitch*(.91+(text.charCodeAt(i*3)%9)*.033);
  soundCue(a,.105,.05,i*.098,'triangle',line);soundCue(a*2.1,.09,.013,i*.098,'sine',line)
 }
}
const motes=[];
function splash(p,c='ba723b'){
 if(pond(p.x,p.z))ripple87(p);
 if(['74ddea','85d8ea','83d5dc','92e1ef','67d6f4'].includes(c))water83(c==='83d5dc'||c==='92e1ef');
 const w=workshop();
 for(let i=0;i<11;i++)w.ball(Math.sin(i*4)*.27,i*.022,Math.cos(i*4)*.26,.055,.08,.055,c);
 const mesh=w.finish('Scatter');if(farm.region)mesh.layerMask=portMask;mesh.position.set(p.x,.08,p.z);motes.push({mesh,t:0})
}
function actionDust(k){
 const a=player.rotation.y,p=player.position;
 const target=new V(p.x+Math.sin(a)*.8,0,p.z+Math.cos(a)*.8);
 splash(target,k==='water'?'67d6f4':k==='pickaxe'?'a2a7ad':k==='crop'?'ffce47':'ae6331');
 noise83(k==='water'?2800:k==='pickaxe'?3700:680,k==='water'?.32:.105,.085,.06);
 soundCue(k==='water'?490:k==='pickaxe'?215:130,.18,.045,.06,'triangle')
}
function tickDust(dt){
 for(let i=motes.length-1;i>=0;i--){
  const m=motes[i];m.t+=dt*1.6;
  m.mesh.position.y=.08+Math.sin(Math.PI*m.t)*.45;
  m.mesh.scaling.setAll(.62+m.t*1.7);
  if(m.t>=1){m.mesh.dispose();motes.splice(i,1)}
 }
}
function dogGames(i){
 const d=companions[i],lv=rank(i);
 farmPanel(d.name+' · Play',i?'Evee follows scents and spots hidden tracks.':'Pompy loves chasing a stick and digging up treasures.',[
  ['Throw a stick',()=>begin86('fetch',0,0,(aim,power)=>startGame(i,'fetch',aim,power)),'fetch'],
  ['Hide and seek',()=>startGame(i,'hide'),'hideSeek'],
  ['Race together',()=>startGame(i,'race'),'race'],
  ['Roll over · Lv. 2',lv>=2?()=>startGame(i,'roll'):null,'roll'],
  ['Find a treasure · Lv. 3',lv>=3?()=>startGame(i,'hunt'):null,'hunt'],
  ['Share a bread roll',farm.rolls?()=>{farm.rolls--;earnBond(i,6);say(d.name,'A happy crunch and a very fast tail. +6 friendship.')} :null,'dogTreat']
 ],petDogs)
}
function earnBond(i,n){
 const k=bondKey(i);farm[k]=Math.min(100,farm[k]+n);markLife(2)
}
function startGame(i,kind,aim=.5,power=.55){
 const distance=kind==="fetch"?2.1+power*3.8:4.2;
 if(outing||resting(i))return;
 const dog=companions[i],q=dog.root.position,p=player.position;
 let dest=null;
 for(let j=0;j<18;j++){
  const a=goal[3]+Math.PI+(aim-.5)*1.8+(j%2?-1:1)*Math.ceil(j/2)*.35;
  const t=new V(p.x+Math.sin(a)*distance,0,p.z+Math.cos(a)*distance);
  if((kind!=='hunt'||!inWater(t))&&clearPath(q,t)&&clearPath(p,t)){dest=t;break}
 }
 if(!dest&&['fetch','hunt'].includes(kind))return say(dog.name,'Let’s try the open grass near the pond.');
 outing={i,kind,from:q.clone(),start:p.clone(),dest,t:0};
 hintLife(({fetch:'Go get it!',race:'Run 10 metres before the bell!',hide:'Quick! Hide 5 metres away in 6 seconds.',roll:'Roll over!',hunt:'Follow that nose…'})[kind])
}
function stopGame(){
 if(outing){
  if(outing.find)for(const m of outing.find.parts)m.dispose();
  if(outing.kind==='fetch'){stick.rotation.setAll(0);if(swimRig)swimRig[1].rotation.setAll(0)}
  const d=companions[outing.i];d.root.rotation.z=0;d.root.position.y=0;if(outing.kind!=='race')d.path.length=0;
  d.head.rotation.x=0;stick.setEnabled(false);outing=null
 }
}
function outdoorGame(dt){
 const o=outing,{i,kind,from,start,dest}=o,d=companions[i],r=d.root,p=player.position;
 const t=o.t+=dt;
 if(indoors||resting(i)){stopGame();return}
 let end=3.3,reward=4,msg='Good game!';
 if(kind==='race'||kind==='hide'){
  end=kind==='race'?5:7;
  const distance=V.Distance(start,p);
  if(kind==='hide'&&t<5){r.position.copyFrom(from);r.rotation.y=0;for(const [leg] of d.legs)leg.rotation.x=0}
  if(distance>=(kind==='race'?10:5))o.won=true;
  if(!o.won){reward=1;msg='Almost! Try another round.'}
  else msg=kind==='race'?'You won the race!':'Found you!'
 }else if(kind==='roll'){
  end=2;r.rotation.z=2*Math.PI*smoothWeight(t/end);r.position.y=.29*Math.sin(t/end*Math.PI)
 }else{
  const fetch=kind==='fetch',turn=fetch?2.45:4.45,back=t>turn,amount=smoothWeight(back?(t-turn)/1.4:(t-(fetch?.75:.35))/1.4);
  end=fetch?4.1:5.85;
  V.LerpToRef(back?dest:from,back?from:dest,amount,r.position);
  r.rotation.y=Math.atan2(dest.x-from.x,dest.z-from.z)+Math.PI*smoothWeight((t-turn+.19)/.42);
  if(inWater(r.position))r.position.y=-.32;
  for(const [leg,sign] of d.legs)leg.rotation.x=.49*sign*Math.sin(t*18);
  if(kind==='fetch'){
   stick.setEnabled(true);
   const yaw=Math.atan2(dest.x-start.x,dest.z-start.z),sn=Math.sin(yaw),cs=Math.cos(yaw);
   const lift=smoothWeight(t/.38),release=smoothWeight((t-.38)/.32),rest=smoothWeight((t-.7)/.52);
   if(t<1.2){
    player.rotation.y+=shortArc(yaw-player.rotation.y)*Math.min(1,dt*13);
    swimRig[1].rotation.x=(1.14*lift-3.07*release)*(1-rest);
    swimRig[1].rotation.z=-.67*lift*(1-rest);heldTool?.setEnabled(false)
   }
   if(t<.68){
    const reach=-.43*lift+.87*release;
    stick.position.set(start.x-.32*cs+sn*reach,.67+.46*lift,start.z+.32*sn+cs*reach);
    stick.rotation.y=yaw
   }else if(t<2.06){
    if(!o.thrown){o.thrown=true;noise83(1200,.29,.11)}
    const f=Math.min(1,(t-.68)/1.22);
    V.LerpToRef(new V(start.x-.32*cs+.44*sn,0,start.z+.32*sn+.44*cs),dest,f,stick.position);
    stick.position.y=.09+(1-f)*1.04+1.42*Math.sin(Math.PI*f);
    stick.rotation.y=yaw+Math.PI*2*f
   }
   d.tail.rotation.y=.59*Math.sin(t*15);
   d.head.rotation.x=.83*Math.max(0,1-Math.abs(t-2.26)/.31);
   if(t>=2.06){
    const f=smoothWeight((t-2.06)/.36);
    V.LerpToRef(new V(dest.x,.09,dest.z),new V(r.position.x+.67*Math.sin(r.rotation.y),r.position.y+.66-.48*d.head.rotation.x,r.position.z+.67*Math.cos(r.rotation.y)),f,stick.position);
    stick.rotation.y=r.rotation.y;
    if(!o.caught){o.caught=true;noise83(750,.19,.1)}
   }
   if(!inWater(r.position))r.position.y=.066*Math.abs(Math.sin(t*12))*Math.sin(amount*Math.PI);
   for(const [leg,sign] of d.legs)leg.rotation.x=.65*sign*Math.sin(t*18)*Math.sin(amount*Math.PI)
   }else{
   const yaw=Math.atan2(dest.x-from.x,dest.z-from.z),v=t-1.74;
   if(!o.find)o.find=findProps91('seed');
   if(v>=0&&t<turn) paw91(d,v,Math.min(1,v*5,Math.max(0,(1.98-v)*4)));
   else d.head.rotation.x=.12;
   const q=dest.add(new V(.49*Math.sin(yaw),0,.49*Math.cos(yaw)));
   uncover91(o.find,q,yaw,v,2.51,farm.findDay!==day69());
   if(back)o.find.prize.position.set(r.position.x+.66*Math.sin(r.rotation.y),.56,r.position.z+.66*Math.cos(r.rotation.y))
  }
 }
 if(t>=end){
  stopGame();earnBond(i,reward);d.joy=3;
  if(kind==='hunt')msg=digFind(i);
  hintLife(d.name+' · '+msg+'  +'+reward+' friendship');soundCue(620);save()
 }
}
function buildRides(){
 const w=workshop();
 w.box(0,0,0,.58,.06,.065,w.oak);stick=w.finish('Fetch');
 horse=chestnut85();

 const g=workshop();
 g.disc(0,.07,0,1.42,.29,2.52,w.oak);g.disc(0,.36,0,1.27,.03,2.33,w.timber);g.box(0,.4,0,1.39,.1,.52,w.cream);boat=g.finish('Skiff');
 for(const m of [stick,boat,horse])m.setEnabled(false)
}
function peopleFree(x,z){
 if(indoors&&room37)return floor37(x,z)&&clear37(x,z);
 if(!free(x,z)||!indoors&&inWater()!==pond(x,z))return false;
 const apart=(a,b,r)=>Math.hypot(x-a,z-b)>=r||Math.hypot(x-a,z-b)>Math.hypot(player.position.x-a,player.position.z-b);
 if(!indoors&&!farm.region&&Math.abs(x+3)<2.45&&Math.abs(z-29.4)<1.02&&Math.min(1.02-Math.abs(z-29.4),2.45-Math.abs(x+3))>=Math.min(1.02-Math.abs(player.position.z-29.4),2.45-Math.abs(player.position.x+3)))return false;
 if(!indoors&&!farm.region&&x>16&&z>22.8&&yard35.some(([a,b],i)=>i===10?[-.76,0,.76].some(t=>!apart(a+t,b,.69)):!apart(a,b,.7)))return false;
 if(sites19.some(([a,b],i)=>solid19(i,farm["site19_"+i],x,z)&&!apart(a,b,.72)))return false;
 if(!indoors&&!farm.region&&progress11()>=16){
  if(!apart(2.85,27.94,.59))return false;
  if(progress11()<24){
   if(!party11.every(([,a,b])=>apart(a,b,.62)))return false;
   const gap=(a,b)=>Math.hypot(Math.max(0,Math.abs(a-2.86)-3.96),Math.max(0,Math.abs(b-26.9)-.67));
   if(gap(x,z)<.29&&gap(x,z)<=gap(player.position.x,player.position.z))return false
  }
 }
 if(!indoors&&farm.region===1)return people8.every(m=>apart(m.position.x,m.position.z,.62));
 return indoors?!farm.home||apart(.84,-1.21,.62):towns.every(({actor:{root}})=>!root.isEnabled()||apart(root.position.x,root.position.z,.69))
}

by('choosePath').onclick=()=>{openMenu('play');pathsMenu()};
let weatherTime88=0;
function weatherTick(dt){
 if(playing&&!suspended)weatherTime88+=dt;
 const c=by('weatherFx'),on=playing&&!indoors&&['play','working','petting','counter','journal','options','pause'].includes(screen)&&!suspended&&by('lens').hidden;
 c.hidden=!on;
 if(indoors)by("news").hidden=true;
 if(!on)return;
 const w=weather(),day=day69();
 if(screen==='play'&&(weatherKind!==w||lastHour!==day)){
  by('date').title=seasons69[w];
  if(!farm.region&&lastHour!==day){if(!guided46())hintLife(dayEvent()[0]+' · G → Lantern Row')}
  else if(w!==weatherKind)hintLife(seasons69[w]+(rainy(w)?' · Growing crops watered':' · Take a break with Pompy and Evee'));
  weatherKind=w;lastHour=day
 }
 if(screen==='play')waterPlots();
 if(!w){c.hidden=true;return}
 const ctx=c.getContext('2d'),t=weatherTime88;
 ctx.clearRect(0,0,900,540);
 ctx.fillStyle=['','#235b881d','#fff5cf09','#dfedea4a','#213f6040','#ffc56517','#bedfef22'][w];
 ctx.fillRect(0,0,900,540);
 if(w===3)return;
 ctx.strokeStyle=w===2?'#f6c868b0':'#f4fcffc0';ctx.lineWidth=w===6?3:1;
 ctx.beginPath();
 for(let j=0;j<(w===4?210:w===2?21:89);j++){
  const x=(j*173.73+t*(w===2?122:25)+11*Math.cos(t+j)+900)%900,y=(j*47.3+t*(rainy(w)?430:23+j%21))%540;
  ctx.moveTo(x,y);ctx.lineTo(x+(w===2?6:2),y+(rainy(w)?11:2))
 }
 ctx.stroke()
}
