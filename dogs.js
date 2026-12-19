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
  part('coat',0,0,0,w=>{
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
     w.ball(d*.102,.053,.166,.086,.035,.042,tan)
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
   legs.push([leg,d*end])
  }
  const tail=part('tail',0,.574,-.365,w=>{
   for(let i=0;i<16;i++){
    const r=(brown?.129:.095)-i*.0039;
    w.ball(0,.012*i+.0006*i*i,-i*.024,r,r*1.29,r,i>6&&brown?tan:coat)
   }
  });
  root.scaling.setAll(brown?.87:.83);
  root.setEnabled(false);
  companions.push({name,root,head,legs,tail,path:[],gait:0,time:brown?0:1,joy:0})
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
 const p=player.position;
 lastPaw=p.clone();dogStage=farm.stage;
 for(const [i,dog] of companions.entries()){
  const q=dog.root.position;dog.path.length=0;
  for(let k=0;k<36;k++){
   const a=(i?1:-1)*(1.28+k*.53),r=k<12?1.15:k<24?.86:.53;
   q.set(p.x+Math.sin(a)*r,0,p.z+Math.cos(a)*r);
   if(clearPath(p,q)&&(!i||V.Distance(q,companions[0].root.position)>.7))break
  }
  dog.centre=q.clone();
  dog.root.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);
  dog.root.setEnabled(true);dog.joy=0
 }
}
function dogTick(dt){
 const active=playing&&!indoors&&['play','opening','chapter','journal','counter','pause','options','homecoming'].includes(screen)&&!meetingActive;
 if(!active){
  if(lastPaw){for(const d of companions)d.root.setEnabled(false);lastPaw=null}
  return
 }
 const p=player.position;
 if(!lastPaw||V.Distance(lastPaw,p)>.7||atFestival(farm.stage)!==atFestival(dogStage))placeDogs();
 if(suspended||!['play','opening','chapter'].includes(screen))return;
 if(V.Distance(p,lastPaw)>.074){
  for(const dog of companions)dog.path.push(p.clone());
  lastPaw.copyFrom(p)
 }
 for(const [i,dog] of companions.entries()){
  const {root,head,tail,legs,path,centre:q}=dog;
  let left=0;
  for(let k=path.length-1;k>=0;k--)left+=V.Distance(path[k],k?path[k-1]:q);
  let budget=Math.min(5.55*dt,Math.max(0,left-(i?1.9:1.02))),moved=0;
  const origin=q.clone();
  while(path.length&&budget>0){
   const to=path[0],distance=V.Distance(q,to);
   if(distance>budget){V.LerpToRef(q,to,budget/distance,q);moved+=budget;break}
   q.copyFrom(to);path.shift();budget-=distance;moved+=distance
  }
  // Spread out on clear stretches so both companions stay in view.
  // Keep the travelled centreline as the fallback through narrow gaps.
  if(moved>.001){
   const v=q.subtract(origin).normalize(),side=i?-.81:.81;
   const flank=new V(q.x+side*v.z,0,q.z-side*v.x);
   const next=V.Lerp(root.position,flank,1-Math.exp(-dt*8));
   const clear=clearPath(q,next)&&clearPath(root.position,next);
   root.position.copyFrom(clear?next:q)
  }
  const target=moved>.001?q:p,from=moved>.001?origin:q;
  if(screen!=='opening')root.rotation.y+=shortArc(Math.atan2(target.x-from.x,target.z-from.z)-root.rotation.y)*(1-Math.exp(-10*dt));
  dog.gait+=moved*6.3;dog.time+=dt;dog.joy=Math.max(0,dog.joy-dt);
  const t=dog.time,step=Math.sin(dog.gait)*Math.min(.63,moved*3/(dt||1));
  for(const [leg,sign] of legs)leg.rotation.x+=(sign*step-leg.rotation.x)*(1-Math.exp(-26*dt));
  head.rotation.z=(dog.joy?.32:.084)*Math.sin(t*2.2);
  head.rotation.x=(moved?.09:-.1)+.07*Math.sin(t*2.7);
  tail.rotation.y=(dog.joy?.92:.55)*Math.sin(t*(dog.joy?15:7));
  root.position.y=.018*Math.abs(step)
 }
}
function petDogs(){
 if(screen!=='play'||indoors||!by('bubble').hidden)return;
 walk(0);speakerId=-1;
 panel('MARIGOLD FARM   /   COMPANIONS','Two familiar faces','Pompy and Evee will follow you outdoors and wait by the door while you’re inside.',
  companions.map((d,i)=>['Pet '+d.name,()=>{
   d.joy=4;
   say(d.name,i?'Evee tilts those tall ears and offers a white-tipped paw.':'Pompy leans into the scratch behind one floppy ear. That tail has a mind of its own!')
  },'pet'+i]))
}
by('dogs').onclick=petDogs;

