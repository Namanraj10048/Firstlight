const lessons8=['',
 'Move with WASD. Follow the compass to Pip and press E to talk. Try B with the dogs, then meet your neighbours and light the lamps.',
 'Ask Elias for seeds. Use E to plant, water and harvest turnips. Sell to Martha, then share your first meal. F opens food and farm upgrades.',
 'Agree prices with Martha. Open G to track the west arch. Select tools with 1–5. Try the wheat plot, care for animals and help Pip repair the lamps.',
 'Meet Rowan and fit the rack. Follow the east gate to Willow Bend. Gather willow, then visit the forest bridge. Select 3 and press E at a tree to chop.',
 'Choose a repair plan, gather help and raise the arch. Visit Arthur for upgrades. The blue arch northeast of Martha leads to Azure Coast.',
 'Follow the compass to each guest. Bring the flame home, choose your dedication and sit with the village. After supper you can explore freely.'
];
const keys8=['shovel','pickaxe','axe','bucket','shears'];
const glyphs8=[
 '<path d="M21 8h6v21h-6z" fill="#c48542"/><path d="M16 27h16v8l-8 8-8-8z M18 5h12v7H18z"/>',
 '<path d="M21 12h6v31h-6z" fill="#c48542"/><path d="M3 21Q19 -4 45 21L27 15h-6Z"/>',
 '<path d="M19 6h6v37h-6z" fill="#c48542"/><path d="M13 8h13l11-5q8 11 0 22l-11-6H13z"/>',
 '<path d="M11 21Q23-8 37 21" fill="none" stroke-width="3"/><path d="M8 18h32l-5 23H13z"/><path d="M12 20h24" stroke="#61bed9" stroke-width="4"/>',
 '<path d="M15 35L36 4l-4 17-12 14zm18 0L12 4l4 17 12 14z"/><g fill="none" stroke="#fa795c" stroke-width="4"><circle cx="14" cy="36" r="6"/><circle cx="34" cy="36" r="6"/></g>'
];
let slotStamp='',treeStart8;
const forest8=[];
function select8(i){
 if(screen!=='play'||indoors||!by('bubble').hidden||!by('lens').hidden)return;
 farm.slot8=farm.slot8===i+1?0:i+1;
 if(farm.slot8)useTool(keys8[i],true);
 else{heldTool?.dispose();heldTool=null;if(farmArm)farmArm.rotation.x=0}
 slotStamp='';drawSlots();save()
}
function drawSlots(){
 const el=by('slots8'),active=playing&&screen==='play'&&!indoors&&by('bubble').hidden&&by('lens').hidden;
 el.hidden=!active;
 if(!active)return;
 const stamp=[farm.slot8,...keys8.map(k=>farm[k])].join('/');
 if(stamp!==slotStamp){
  slotStamp=stamp;el.replaceChildren();
  keys8.forEach((k,j)=>{
   const b=document.createElement('button');b.style.setProperty('--material','#'+['e3a962','a7adb5','e1e7ed','49edd4'][farm[k]]);
   b.title=toolName(k);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',farm.slot8===j+1);
   b.innerHTML='<b>'+(j+1)+'</b><svg viewBox="0 0 48 48" stroke="#352a27" stroke-width="1.6" fill="#'+['e3a962','a7adb5','e1e7ed','49edd4'][farm[k]]+'"><g transform="rotate(28 24 24)">'+glyphs8[j]+'</g></svg><small>'+farmTools[k]+'</small>';
   b.onclick=()=>select8(j);el.append(b)
  })
 }
 if(farm.slot8&&(!heldTool||heldTool.name!==keys8[farm.slot8-1]))useTool(keys8[farm.slot8-1],true);
 if(heldTool)heldTool.setEnabled(!ride&&!inWater());
 const id=objective()[3],at=near===id;
 const tip=by('coach8');tip.hidden=!!(farm.finished||farm.quiet||focusRoad>=0||farm.region||!by('news').hidden);
 if(!tip.hidden){
  const msg=(at?'E · ':'')+objective()[2];
  if(tip.textContent!==msg)tip.textContent=msg
 }
}
function tree8(x,z,i){
 const w=workshop(),base=workshop();
 base.disc(0,0,0,1.09,.49,1.09,w.timber);base.disc(0,.488,0,.96,.025,.96,w.edge);base.disc(0,.511,0,.63,.012,.63,w.oak);
 const stump=base.finish('Root '+i);stump.layerMask=portMask;stump.position.set(x,0,z);
 w.disc(0,0,0,.98,5.36,.98,w.timber);
 for(let j=0;j<3;j++)w.ball(0,2.5+j*1.43,0,4.8-j,4.1,4.8-j,['285946','39795a','619652'][j]);
 const trunk=w.finish('Forest pine '+i);trunk.position.set(x,.5,z);trunk.layerMask=portMask;
 layers8.push(stump,trunk);forest8.push({trunk,x,z,hits:0,t:-1});
 trunk.setEnabled(farm['pine'+i]<=day69())
}
function forestNear(){
 let id=-1,d=1.97;
 forest8.forEach(({x,z},i)=>{
  const gap=Math.hypot(x-player.position.x,z-player.position.z);
  if(gap<d){id=treeStart8+i;d=gap}
 });
 if(id>=0){
  const i=id-treeStart8;
  points[id][4]=farm['pine'+i]>day69()?'Inspect stump':farm.slot8!==3?'Choose axe · 3':'Chop tree · '+(forest8[i].hits+1)+' / '+Math.max(1,3-farm.axe)
 }
 return id
}
function fell8(i){
 const a=forest8[i],p=player.position,k='pine'+i;
 if(a.t>=0)return;
 if(farm[k]>day69())return hintLife('A new tree will grow in '+(farm[k]-day69())+' days.');
 if(farm.slot8!==3)return hintLife('Select your axe with 3, then press E to chop.');
 if(ride)return hintLife('Press R to dismount first.');
 if(farm.wood>=24)return hintLife('Wood storage is full. Sell a stack to Martha.');
 if(gameTime<(a.next||0)||!canWork(2))return;
 a.next=gameTime+.58;energy-=staminaCost(2);
 player.rotation.y=Math.atan2(a.x-p.x,a.z-p.z);useTool('axe');soundCue(98,.22,.075,.08,'triangle');
 if(++a.hits>=Math.max(1,3-farm.axe)){
  a.t=0;a.angle=player.rotation.y;
  const n=Math.min(24-farm.wood,3+farm.axe);farm.wood+=n;farm[k]=day69()+3;markLife(8);hintLife('+'+n+' wood · Replanting takes three days.');task()
 }
 save()
}
function fallFrame8(dt){
 if(farm.region!==2||screen!=='play'||suspended)return;
 forest8.forEach((a,i)=>{
  const m=a.trunk;
  if(a.t<0){
   if(!m.isEnabled()&&farm['pine'+i]<=day69()){m.rotationQuaternion=null;m.rotation.setAll(0);m.scaling.setAll(1);m.setEnabled(true);a.hits=0}
   return
  }
  const t=a.t+=dt;
  const theta=1.43*Math.min(1,Math.pow(t/1.85,2.5));
  m.rotationQuaternion=B.Quaternion.RotationAxis(new V(Math.cos(a.angle),0,-Math.sin(a.angle)),theta);
  if(t>=1.85&&t-dt<1.85){soundCue(64,.68,.1,0,'triangle');splash(new V(a.x+3*Math.sin(a.angle),0,a.z+3*Math.cos(a.angle)))}
  if(t>2.45)m.scaling.setAll(1-smoothWeight((t-2.45)/.55));
  if(t>=3){a.t=-1;m.setEnabled(false)}
 })
}
