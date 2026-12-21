// Local +Z is the nose. Separate pivots for the neck, tail and diagonal pairs of legs.
const companions=[];
function buildDogs(){
 for(const brown of [true,false]){
  const name=brown?'Pompy':'Evee',root=new B.TransformNode(name,scene);
  const coat=brown?'411b0c':'07090f',ear=brown?'290f06':'030407',tan=brown?'9e4b19':'141822',toes=brown?tan:'fff4dc';
  function part(label,x,y,z,draw){
   const w=workshop();draw(w);
   const mesh=w.finish(name+' '+label);mesh.parent=root;mesh.position.set(x,y,z);return mesh
  }
  const coatMesh=part('coat',0,0,0,w=>{
   w.ball(0,.31,-.035,.37,.39,.87,coat);
   w.ball(0,.31,.215,.395,.44,.47,coat);
   w.ball(0,.47,.304,.346,.43,.36,coat);
   w.ball(0,.37,.427,.152,.234,.062,brown?tan:'f8ebd1');
   w.disc(0,.65,.318,.375,.065,.383,brown?'0d7c72':'c63521');
   w.disc(0,.597,.521,.075,.075,.026,w.gold)
  });
  const head=part('head',0,.827,.39,w=>{
   w.ball(0,-.174,0,.456,.41,.418,coat);
   w.ball(0,-.145,.202,.25,.18,.285,tan);
   w.ball(0,-.133,.32,.148,.11,.1,'030305');
   w.ball(0,-.175,.226,.164,.04,.178,ear);
   w.ball(0,-.217,.264,.085,.076,.097,'eb6455');
   for(const d of [-1,1]){
    if(brown){
     w.ball(d*.214,-.188,-.028,.163,.325,.21,ear);
     w.ball(d*.234,-.196,.01,.132,.269,.14,'361508');
     w.ball(d*.091,-.003,.114,.081,.039,.063,tan)
    }else{
     const earShape=[[0,.93],[.28,1],[.72,.55],[.95,.21],[1,.07]];
     w.solid(d*.164,.081,-.05,.212,.324,.153,ear,earShape,true);
     w.solid(d*.164,.13,.003,.117,.209,.063,'291216',earShape,true)
    }
    w.ball(d*.104,-.036,.17,.083,.087,.059,'0a0402');
    w.ball(d*.104,-.021,.192,.053,.057,.033,'020102');
    w.ball(d*.095,.011,.208,.018,.019,.01,'ffffff')
   }
  });
  const legs=[];
  for(const d of [-1,1])for(const end of [-1,1]){
   const leg=part('paw',d*.115,.51,end*.264,w=>{
    w.ball(0,-.31,0,.147,.365,end<0?.225:.163,coat);
    w.disc(0,-.461,0,.083,.26,.098,brown?tan:coat);
    w.ball(0,-.51,.027,.117,.1,.172,end>0?toes:brown?tan:coat)
   });
   legs.push([leg,d*end,end])
  }
  const tail=part('tail',0,.574,-.365,w=>{
   for(let i=0;i<16;i++){
    const r=(brown?.129:.095)-i*.0039;
    w.ball(0,.012*i+.0006*i*i,-i*.024,r,r*1.29,r,i>6&&brown?tan:coat)
   }
  });
  root.scaling.setAll(brown?.87:.83);
  root.setEnabled(false);
  companions.push({name,root,coat:coatMesh,head,legs,tail,path:[],gait:0,time:brown?0:1,joy:0})
 }
}
let lastPaw=null,dogStage=-1;
function clearPath(a,b){
 const n=Math.ceil(V.Distance(a,b)/.09);
 for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,false))return false;
 return true
}
// Only follow traversed ground. On reload, door changes and festival moves,
// choose a clear start beside the player and discard the previous trail.
function placeDogs(){
 const p=new V(player.position.x,0,player.position.z);
 lastPaw=p.clone();dogStage=farm.stage;
 for(const [i,dog] of companions.entries()){
  const q=dog.root.position;dog.path.length=0;
  for(let k=0;k<36;k++){
   const a=(i?1:-1)*(1.28+k*.53),r=k<12?1.15:k<24?.86:.53;
   q.set(p.x+Math.sin(a)*r,0,p.z+Math.cos(a)*r);
   if(clearPath(p,q)&&(!i||V.Distance(q,companions[0].root.position)>.7))break
  }
  if(resting(i))q.set(kennels[i][0],0,kennels[i][1]);
  sitDog(dog,resting(i));dog.side=V.Zero();dog.speed=0;dog.stall=0;dog.heading=undefined;
  dog.centre=q.clone();
  dog.root.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);
  dog.root.setEnabled(!farm.region||!resting(i));dog.joy=0
 }
}
const dogDefaults=()=>({stay:0,pompyXP:0,eveeXP:0});
const bondKey=i=>i?'eveeXP':'pompyXP';
const resting=i=>!!(farm.stay&(1<<i));
const kennels=[[-2.48,-4.85],[-1.32,-4.85]];
const rank=i=>Math.min(5,1+Math.floor(farm[bondKey(i)]/25));

function sitDog(d,on){
 const h=on?1:0;
 d.coat.rotation.x=-.55*h;d.coat.position.set(0,-.12*h,.23*h);
 d.head.position.set(0,.827+.008*h,.39-.12*h);
 d.tail.position.set(0,.574-.45*h,-.365-.04*h);
 d.tail.rotation.x=-.38*h;
 for(const [leg,,end] of d.legs){
  leg.rotation.x=end<0?-1.14*h:0;
  leg.position.y=end<0?.51-.27*h:.51;
  leg.position.z=end<0?-.264-.04*h:.264-.08*h
 }
}
function dogTick(dt){
 if(activityNow83)return;
 if(screen==='petting')return;
 const active=playing&&!indoors&&['play','travel','opening','chapter','journal','counter','pause','options','homecoming'].includes(screen)&&!meetingActive;
 if(!active){stopGame();
  if(lastPaw){for(const d of companions)d.root.setEnabled(false);lastPaw=null}
  return
 }
 const p=new V(player.position.x,0,player.position.z);
 if(!lastPaw||V.Distance(lastPaw,p)>.7||atFestival(farm.stage)!==atFestival(dogStage))placeDogs();
 if(suspended||!['play','opening','chapter'].includes(screen)||!dt)return;
 const travelled=V.Distance(p,lastPaw);
 lastPaw.copyFrom(p);
 for(const [i,d] of companions.entries()){
  const {root,head,tail,legs,path,centre:q}=d;

  if(outing?.i===i&&['fetch','hunt','roll'].includes(outing.kind))continue;
  const prev=root.position.clone();prev.y=0;
  if(!resting(i)){
   // Chase the furthest visible breadcrumb within the trailing distance.
   // Never require a line of sight to an invisible target beyond a corner.
   if(travelled>.00001){
    const last=path.at(-1)||prev;
    if(V.Distance(last,p)>.05)path.push(p.clone())
   }
   const gap=i&&!resting(0)?1.68:1.04;
   let trail=0,index=path.length-1;
   while(index>0&&trail+V.Distance(path[index],path[index-1])<gap){
    trail+=V.Distance(path[index],path[index-1]);index--
   }
   let target=null;
   for(let j=index;j>=0;j--){
    if(!clearPath(prev,path[j]))continue;
    target=path[j];path.splice(0,j);break
   }
   const distance=V.Distance(prev,p);
   if(target&&path.length>1&&V.Distance(prev,target)<.12&&index>0)path.shift();
   if(distance<gap+.1&&clearPath(prev,p)){target=null;path.length=0}
   if(!target&&distance>gap&&clearPath(prev,p))target=p;
   if(target){
    const dir=target.subtract(prev);dir.y=0;
    if(dir.length()>.001){
     const v=path.length>1?path.at(-1).subtract(path[0]).normalize():dir.normalizeToNew();
     const side=i?-.61:.61;
     const flank=new V(target.x+side*v.z,0,target.z-side*v.x);
     const useSide=clearPath(prev,flank)&&clearPath(flank,p)&&distance<3&&clearPath(prev,p);
     const aim=useSide?flank:target;
     const delta=aim.subtract(prev);delta.y=0;
     const len=delta.length();
     const speed=Math.min(6.1,Math.max(.45,(distance-gap)*10),len*13);
     if(len>.001)root.position.copyFrom(prev.add(delta.scale(Math.min(1,dt*speed/len))))
    }
   }
   const behind=distance>gap+.42;
   d.stall=behind&&V.Distance(prev,root.position)<.005?(d.stall||0)+dt:0;
   // Last resort after a map change or a cut corner. Rejoin on verified ground.
   if(d.stall>.52||distance>6.8||path.length>200){
    const safe=path.slice().reverse().find(v=>V.Distance(v,p)>.68&&V.Distance(v,p)<1.8&&free(v.x,v.z)&&clearPath(v,p));
    root.position.copyFrom(safe||p);path.length=0;d.stall=0
   }
  }
  chase10(d,i,p,dt);
  const pos=root.position;
  const dx=pos.x-prev.x,dz=pos.z-prev.z,dist=Math.hypot(dx,dz);
  d.speed+=(dist/dt-d.speed)*(1-Math.exp(-dt*12));
  const moving=d.speed>.12;
  if(moving&&dist>.0001)d.heading=Math.atan2(dx,dz);
  if(screen!=='opening'){
   const yaw=moving&&d.heading!==undefined?d.heading:resting(i)?0:Math.atan2(p.x-pos.x,p.z-pos.z);
   root.rotation.y+=shortArc(yaw-root.rotation.y)*(1-Math.exp(-dt*(moving?9:4)))
  }
  d.gait+=Math.min(.25,dist)*5.1;d.time+=dt;d.joy=Math.max(0,d.joy-dt);
  const stride=Math.min(.56,d.speed*.21),t=d.time;
  if(!resting(i))for(const [leg,sign] of legs)leg.rotation.x=sign*Math.sin(d.gait)*stride;
  head.rotation.z=(d.joy?.32:.084)*Math.sin(t*2.2);
  head.rotation.x=-.1+.3*stride+.07*Math.sin(t*2.7);
  tail.rotation.y=(d.joy?.92:.55)*Math.sin(t*(d.joy?15:7));
  dog87(d,i,t,dt,stride);character88(d,i,t,stride);pos.y=(farm.region===3?height10(pos.x,pos.z):0)+.012*stride*(1-Math.cos(2*d.gait))
 }
}

function dogCommand(mask){
 farm.stay=mask;placeDogs();save();petDogs()
}
function petDogs(){stopGame();
 if(screen!=='play'||indoors||!by('bubble').hidden)return;
 walk(0);speakerId=-1;
 const choices=[];
 for(const [i,d] of companions.entries()){
  const away=resting(i)&&V.Distance(player.position,d.root.position)>2.3;
  choices.push([away?'At the farm':'Pet '+d.name,away?null:()=>startPet(i),'pet'+i],
   [resting(i)?'Follow me':'Stay at farm',()=>dogCommand(farm.stay^(1<<i)),'stay'+i],['Play with '+d.name,resting(i)?null:()=>dogGames(i),'games'+i])
 }
 choices.push(['Feed fish · '+farm.fish10+' stored',basket10,'fishDogs10']);
 choices.push(['Both follow',farm.stay?()=>dogCommand(0):null,'bothFollow'],['Both stay',farm.stay!==3?()=>dogCommand(3):null,'bothStay']);
 panel('MARIGOLD FARM   /   COMPANIONS','Pompy & Evee','Stroke your dogs to build friendship. Pompy sniffs out seeds by the orchard or pond. Evee searches the woods and coast for coins. Each can find something once a day.',choices);
 for(const [i,d] of companions.entries()){
  const xp=farm[bondKey(i)],level=rank(i);
  const card=document.createElement('div');card.className='bond';
  card.innerHTML='<strong>'+d.name+'</strong> · '+(resting(i)?'At home':'Following')+'<span>Lv. '+level+' / 5 · '+['Curious','Friendly','Trusting','Devoted','Inseparable'][level-1]+'</span><progress max="100" value="'+xp+'" aria-label="'+d.name+' friendship"></progress>';
  by('pet'+i).before(card)
 }
}
by('dogs').onclick=petDogs;

// Additive pivots retain the imported idle and walk tracks.
let petRig,petScene;
function preparePetRig(){
 const nodes=player.getDescendants();
 function wrap(name,point){
  const n=nodes.find(x=>x.name===name);
  const pivot=new B.TransformNode('Pet '+name,scene);
  pivot.parent=n.parent;pivot.setPivotPoint(point||n.position.clone());n.parent=pivot;
  return pivot
 }
 return [wrap('Chest'),wrap('Harvest hat',new V(0,.67,0)),wrap('ArmR'),wrap('ThighL'),wrap('ThighR'),wrap('KneeL'),wrap('KneeR')]
}
function startPet(i){
 if(inWater()||ride||jumping)return say(companions[i].name,'Let’s cuddle on foot on dry ground.');
 const dog=companions[i],p=player.position,q=dog.root.position;
 let yaw=Math.atan2(q.x-p.x,q.z-p.z),dest;
 // Choose a reachable patch with room for the dog and a side view.
 for(let j=0;j<24;j++){
  const a=yaw+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/12;
  const end=new V(p.x+.84*Math.sin(a),0,p.z+.84*Math.cos(a));
  if(clearPath(p,end)&&clearPath(q,end)){
   dest=end;yaw=a;break
  }
 }
 if(!dest)return say(dog.name,'Let’s find an open patch of grass for a cuddle.');
 if(!petRig)petRig=preparePetRig();
 const eye=camera.position.clone(),focus=new V(p.x,1.04,p.z);
 petScene={i,dog,yaw,dest,from:q.clone(),turn:dog.root.rotation.y,start:player.rotation.y,t:0,eye,focus};
 sitDog(dog,false);openMenu('petting');by('hud').hidden=true;
 Object.assign(petScene,{need:3,score:0,stroke88:0});start88(petScene,'pet')
}
function petFrame(dt){
 const s=petScene,{dog:d,i,yaw,dest,from}=s,p=player.position;
 if(!suspended){
  s.t=s.score<3&&!s.aborted?Math.min(1.32,s.t+dt):Math.max(2.88,s.t)+dt;
  s.ready88=s.t>=1.25&&s.score<3&&!s.aborted
 }
 const t=s.t,approach=smoothWeight(t/.9),bend=smoothWeight((t-.55)/.65)*smoothWeight((3.6-t)/.62);
 const stroke=Math.sin(s.stroke88)*bend;
 const exit=smoothWeight((t-3.45)/.65);
 const weight=smoothWeight(t/.86)*(1-exit);
 player.rotation.y=s.start+shortArc(yaw+.23-s.start)*approach*(1-exit);
 const a=yaw+Math.PI;
 d.root.rotation.y=s.turn+shortArc(a-s.turn)*approach;
 V.LerpToRef(from,dest,approach,d.root.position);
 for(const [leg,sign] of d.legs)leg.rotation.x=sign*Math.sin(approach*10)*.32*Math.sin(Math.PI*approach);
 d.head.rotation.z=.16*stroke;d.head.rotation.x=-.13*bend;
 d.tail.rotation.y=.87*Math.sin(t*14);
 const angles=[ .46,.46,-1.985+.105*stroke,-.72,-.72,1.23,1.23];
 petRig.forEach((n,k)=>n.rotation.x=angles[k]*bend);
 player.position.y=-.12*bend;
 const centre=new V((p.x+dest.x)/2,.7,(p.z+dest.z)/2);
 const r=2.6*Math.max(1,.88*innerHeight/innerWidth);
 const side=new V(centre.x-r*Math.cos(yaw),1.42,centre.z+r*Math.sin(yaw));
 V.LerpToRef(s.eye,side,weight,camera.position);
 camera.setTarget(V.Lerp(s.focus,centre,weight));
 if(t<4.1)return;
 player.position.y=0;player.rotation.y=s.start;
 d.centre=dest.clone();d.side.setAll(0);d.path.length=0;d.speed=0;d.joy=3;
 if(resting(i)){
  d.root.position.copyFrom(from);d.root.rotation.y=0;sitDog(d,true)
 }
 stop88();if(s.aborted){petScene=null;openMenu('play');return}
 markLife(2);const key=bondKey(i),old=rank(i),gain=Math.min(farm.vow11===2?8:5,100-farm[key]);
 farm[key]+=gain;
 petScene=null;openMenu('play');save();
 say(d.name+'  ·  '+(old<rank(i)?'Level up!  ':'')+'Friendship '+rank(i)+'/5'+(gain?'  (+'+gain+')':''),i?'Evee lifts a white paw and leans against you.':'Pompy leans into the scratch behind one floppy ear. That tail has a mind of its own!')
}
