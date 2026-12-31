// Presentation only. All purchases, timers and rewards use their existing handlers.
const saved34=new Map(),ui34={big:false,contrast:false,quiet:false,brief:false};
try{const old=JSON.parse(localStorage.getItem(keyName+'.display34'));for(const k in ui34)ui34[k]=old?.[k]===true}catch{}
function apply34(){
 for(const k in ui34)document.documentElement.classList.toggle(k+'34',ui34[k]);
 try{localStorage.setItem(keyName+'.display34',JSON.stringify(ui34))}catch{}
}
apply34();
function focus34(title){
 const el=by('counter'),heading=el.querySelector('h2');
 heading.tabIndex=-1;
 requestAnimationFrame(()=>{
  if(!heading.isConnected||screen!=='counter'||el.contains(document.activeElement))return;
  const entry=saved34.get(title),target=entry&&by(entry.id);
  (target&&el.contains(target)&&!target.disabled?target:heading).focus({preventScroll:true});
  el.scrollTop=entry?.scroll||0;const list=el.querySelector(".pages82");if(list)list.scrollTop=entry?.inner||0
 })
}
by('counter').addEventListener('click',e=>{
 const b=e.target.closest('button'),el=by('counter'),title=el.querySelector('h2')?.textContent;
 if(b?.id&&title&&el.classList.contains('book34')||b?.id&&title&&el.querySelector('.pages82')){
  if(saved34.size>60)saved34.clear();
  saved34.set(title,{id:b.id,scroll:el.scrollTop,inner:el.querySelector(".pages82")?.scrollTop||0})
 }
},true);
function tabs34(labels,groups,initial,remember){
 const el=by('counter'),end=el.lastElementChild,buttons=[...el.querySelectorAll('button')].filter(b=>b!==end);
 const bar=document.createElement('nav');bar.className='tabs34';bar.ariaLabel='Activity';
 const list=document.createElement('div');list.className='pages82 list34';
 el.classList.add('book34');end.before(bar,list);list.append(...buttons);
 function show(i){
  [...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  buttons.forEach((b,j)=>b.hidden=groups[j]!==i);
  el.scrollTop=0;list.scrollTop=0;remember(i)
 }
 labels.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>show(i);bar.append(b)});
 show(initial)
}
let section34=0,filter34=0;
function almanac34(title,body,choices){
 const ready=plots83.filter(s=>farm['crop17'+s]&&!dueIn('grainTime'+s)).length;
 if(ready)choices.find(row=>row[2]==='seasonal17')[0]='Ripe fields · '+ready+' — Fields & crates';
 const categories=[3,0,0,1,1,2,2,0,2,0,0,2,0,1,3,3,1,0,1,1,3,3];
 choices.push(['Recipe book · ingredients',recipes34,'recipes34'],['Reading & motion',access34,'access34'],['Storage · '+binding85('KeyI'),bag,'inventory34']);
 farmPanel(title,ready+' ripe fields  •  '+Math.round(energy)+' / '+capacity86()+' stamina',choices);
 const note=by('counter').querySelector('p'),summary=note.textContent;
 tabs34(['Farm','Workshop','Village','Explore'],[...categories.slice(0,choices.length-3),1,3,0],section34,i=>{section34=i;note.textContent=i===1?'Follow the lane behind the barn to the workshop and shop.':summary})
}
function access34(){
 book82('Reading & motion','Key bindings are in Pause → Settings → Controls.',Object.entries({big:'Larger text',contrast:'High contrast',quiet:'Reduced motion'}).map(([k,label])=>[label+' · '+(ui34[k]?'On':'Off'),()=>{ui34[k]=!ui34[k];apply34();access34()},'toggle34'+k]),farmBook)
}
function recipes34(){
 book82('Recipe book','Owned / needed • Select a recipe to visit its station.',recipes20.map(([n,i,cost],r)=>{
  const items=Object.entries(cost).map(([item,q])=>item+' '+bins20(item).reduce((v,k)=>v+farm[k],0)+'/'+q);
  return [(plan25(r)?'✓ ':'')+n+' · '+machines20[i]+' — '+items.join(', '),()=>station20(i,recipes34),'recipe34_'+r]
 }),farmBook)
}
function inventory34(k,title,summary,choices){
 const groups=[0,0],rows=[...choices];
 for(const [i,[key,name]] of stock21.entries()){
  const held=[0,1,2,3].filter(j=>farm['item21_'+j]===i+1).length;
  if(!farm[key]&&!held)continue;
  groups.push(key.startsWith('made20_')?3:i===1||i===2||i===5||key.startsWith('stock18_')?2:1);
  rows.push([name+' × '+farm[key]+' / 24'+(held?' · '+held+' listed':''),()=>storage54(key,name,held),'stack34_'+i])
 }
 crops17.forEach((c,i)=>{if(i)grades17.forEach((g,j)=>{
  const n=farm['crate17_'+i+'_'+j],held=farm['store56_'+i+'_'+j];if(n||held){rows.push([c[0]+' · '+g+' × '+n+' / 24'+(held?' · '+held+' in store':''),()=>storage54('crate17_'+i+'_'+j,c[0]+' · '+g),'crate34_'+i+'_'+j]);groups.push(1)}
 })});
 for(let i=1;i<=3;i++)if(!groups.includes(i)){rows.push(['Nothing stored yet',null,'empty34_'+i]);groups.push(i)}
 panel(k,title,summary,rows);
 const body=by('counter').querySelector('p');
 tabs34(['Summary','Crops','Animals','Crafts'],groups,filter34,i=>{filter34=i;body.hidden=!!i})
}

const yard35=machines20.map((_,i)=>[i<5?17.25:20.6,23.36+i%5*1.32]).concat([[18.92,30.58]]);
const units35=[],goods35=[];
let buyer35,arrival35=-1,clock35=-1,work35;
function near35(){
 if(indoors||farm.region||!playing)return -1;
 const {x,z}=player.position;
 if(x<15.9||z<22.5||Math.abs(x-17)<.72&&z>=29.48)return -1;
 let best=1.45,index=-1;
 yard35.forEach(([a,b],i)=>{const d=Math.hypot(x-a,z-b);if(d<best){best=d;index=i}});
 return index
}
function state35(i){
 if(i===10){
  let open=false;
  for(let j=0;j<farm.level21;j++)if(farm['item21_'+j]){
   if(!dueIn('end21_'+j))return 'Paid';
   open=true
  }
  return open?'Listed':'Stock shelves'
 }
 const job=farm['job20_'+i];
 if(!farm['built20_'+i])return 'Build';
 if(!job)return farm['repeat24_'+i]?status25(i):'Idle';
 if(dueIn('end20_'+i))return 'Working';
 return farm['made20_'+(job-1)]>=24?'Storage full':'Ready'
}
function label35(i){return (machines20[i]||names21[farm.shopName21])+' · '+state35(i)}
function open35(i){if(i===10)return shop21();station20(i,()=>{})}
function make35(i){
 const [x,z]=yard35[i],w=workshop(),{disc,box,ball,beam,solid,oak,timber,cream,ink,gold}=w;
 const red='b44a32',sea='287469',iron='394754',copper='c46e36';
 const width=i===10?2.28:1.22;
 for(const a of [-1,1])for(const b of [-1,1])box(a*(width/2-.12),0,b*.34,.12,.61,.12,timber);
 for(let j=-2;j<=2;j++)box(0,.52,j*.19,width,.12,.18,j%2?oak:'ae6734');
 box(0,.39,.402,width,.13,.07,timber);
 for(const a of [-1,1])ball(a*(width/2-.12),.455,.445,.05,.05,.03,gold);
 if(i===0){
  for(const y of [.64,.84])disc(0,y,0,.94,.18,.94,'958978');
  disc(0,1,0,.37,.4,.37,timber);
  solid(0,1.15,0,.73,.38,.73,oak,[[0,.38],[1,1]]);
  box(.3,.94,.15,.1,.38,.1,copper)
 }else if(i===1){
  box(.32,.65,-.24,.25,1,.26,red);
  box(.32,1.59,-.24,.32,.09,.32,cream);
  ball(0,.75,0,1.19,1.26,.98,red);
  for(let k=0;k<=10;k++){const a=k*Math.PI/10;ball(.38*Math.cos(a),.75+.39*Math.sin(a),.419,.146,.15,.14,'e2a96c')}
  ball(0,.775,.46,.68,.64,.09,ink);
  for(let k=-1;k<=1;k++)ball(k*.13,.72,.52,.14,.15+.12*(1-Math.abs(k)),.08,'ffb32e')
 }else if(i===2){
  for(const s of [-1,1])box(.44*s,.62,0,.1,.94,.16,timber);
  box(0,1.48,0,1.05,.12,.21,oak);disc(0,.8,0,.12,.97,.12,iron);
  box(0,1.73,0,.64,.07,.08,iron);
  for(let j=0;j<3;j++)disc(0,.64+j*.14,0,.69,.13,.69,j===2?oak:'ffd46d')
 }else if(i===3){
  for(let j=0;j<12;j++)disc(0,.64+j*.067,0,.74+.16*Math.sin(j*.29),.07,.74+.16*Math.sin(j*.29),[1,9].includes(j)?iron:oak);
  disc(0,.84,.46,.09,.18,.09,gold);box(0,.94,.415,.14,.08,.22,gold)
 }else if(i===4){
  for(const a of [-.48,.48])box(a,.64,0,.09,1,.13,timber);
  for(let j=-8;j<=8;j++)box(j*.05,.74,0,.023,.84,.03,cream);
  for(let j=0;j<11;j++)box(0,.72+j*.046,.03,.84,.045,.035,[red,sea,cream][Math.floor(j/2)%3]);
  box(0,1.57,0,1.12,.1,.14,oak)
 }else if(i===5){
  for(let j=0;j<3;j++)box(0,.64+j*.11,0,1.3,.1,.34,oak);
  beam(-.42,.89,0,.35,1.26,0,.19,'b7c5cb',.045);
  beam(.33,1.24,0,.54,1.34,0,.22,red);
  for(let j=0;j<8;j++)ball(-.33+.08*j,.84+.039*j,0,.09,.13,.04,iron)
 }else if(i===6||i===7){
  const color=i===6?copper:sea;
  solid(0,.64,0,.87,.55,.74,color,[[0,.71],[.25,1],[.9,.97],[1,1]]);
  for(const a of [-1,1])ball(a*.45,1,0,.24,.08,.12,gold);
  disc(0,1.16,0,.83,.043,.72,i===6?'8a353b':'f7b143');
  beam(.13,1.09,0,.39,1.59,0,.065,timber);
  if(i===6)for(const a of [-1,1])disc(a*.43,.64,.31,.18,.25,.17,red);
  else for(let j=0;j<6;j++)ball(.23*Math.sin(j*4),1.21,.18*Math.cos(j*4),.12,.056,.1,j%2?sea:cream)
 }else if(i===8){
  box(0,.64,0,1,.09,.54,iron);box(.34,.69,0,.19,.52,.24,sea);
  box(0,1.13,0,.85,.18,.22,sea);disc(-.34,.74,0,.033,.42,.033,iron);
  disc(.17,1.31,0,.14,.23,.14,red);box(-.19,.74,.22,.58,.036,.45,'df946e')
 }else if(i===9){
  for(let j=-1;j<=1;j++)box(j*.32,.65,0,.3,.46,.59,j===0?timber:oak);
  for(const s of [-1,1])box(0,.67,s*.33,1.17,.4,.08,oak);
  beam(-.31,.87,.22,.32,1.46,.22,.068,timber);beam(.2,1.54,.22,.47,1.29,.22,.16,iron)
 }else{
  for(const s of [-1,1])box(s*1.03,0,0,.12,2.19,.13,timber);
  for(let j=-5;j<=5;j++){
   const c=j%2?cream:sea;
   box(j*.226,2,0,.226,.12,1.36,c);ball(j*.226,2,.64,.24,.35,.15,c)
  }
  box(0,.04,.33,2.08,.48,.12,sea);
  for(const j of [-1,0,1])disc(j*.16,.65,.35,.14,.08,.14,gold)
 }
 const mesh=w.finish(machines20[i]||'Market stall');mesh.position.set(x,0,z);mesh.rotation.y=i===10?Math.PI:i<5?Math.PI/2:-Math.PI/2;
 mesh.material=mats[7];mesh.isPickable=false;
 const marker=workshop();marker.ball(0,0,0,.17,.17,.17,cream);
 const jewel=marker.finish('Station status');jewel.position.set(x,i===10?2.46:1.93,z);
 const mat=new B.StandardMaterial('Signal '+i,scene);mat.disableLighting=true;jewel.material=mat;
 const badge=sign8(machines20[i]||'Shop',x,i===10?2.77:2.21,z,1.43,'224939');signList8.pop();
 return {mesh,jewel,badge,mat,x,z}
}
function init35(){
 yard35.forEach((_,i)=>units35.push(make35(i)));
 const w=workshop();
 w.box(18.91,.002,27,2.1,.012,7.8,'c8985e');
 for(const x of [17.84,20])for(let j=0;j<27;j++)w.box(x,.01,23.23+j*.29,.11,.042,.25,j%2?w.oak:w.timber);
 const strip=w.finish('Artisan lane');strip.layerMask=0x0fffffff;
 buyer35=resident8('Market visitor',2,'4e848a',0x0fffffff);
 buyer35.scaling.scaleInPlace(.91);
}
function draw35(){
 if(!playing)return;
 const tip=by('almanac83'),caption=touch46?'Almanac':'Almanac · '+binding85('KeyF');
 if(tip.textContent!==caption)tip.textContent=caption;
 by('slots8').classList.toggle('away34',!!(ride||inWater()||near<=-40));
 if(!units35.length)init35();
 workEffects35();
 const p=player.position,t=gameTime;
 if(clock35===t&&screen==='play')return;
 clock35=t;
 const show=!indoors&&!farm.region&&Math.hypot(p.x-19,p.z-27)<21;
 units35.forEach(({mesh,jewel,badge,mat,x,z},i)=>{
  if(i<10){
   [x,z]=yard35[i];mesh.position.set(x,0,z);mesh.rotation.y=(x<19?1:-1)*Math.PI/2+turn37[i]*Math.PI/2;
   jewel.position.x=badge.position.x=x;jewel.position.z=badge.position.z=z
  }
  const d=Math.hypot(p.x-x,p.z-z);
  mesh.setEnabled(show);jewel.setEnabled(show&&d<10);const row=Math.round(clamp((p.z-23.36)/1.32,0,4));
  badge.setEnabled(show&&i<10&&row===i%5&&d<4&&d>1.42&&p.z<29.5&&Math.hypot(camera.position.x-x,camera.position.z-z)>3.8);
  if(!show)return;
  const state=state35(i),hot=state==='Working'||state==='Listed';
  const color=hot?'ffb52e':state==='Ready'||state==='Paid'?'78ff92':state==='Build'?'aa997a':['Idle','Stock shelves'].includes(state)?'bbebff':'ff6554';
  if(mesh.status35!==state){mat.emissiveColor=B.Color3.FromHexString('#'+color);mesh.status35=state;mesh.scaling.y=state==='Build'?.74:1}
  jewel.position.y=(i===10?2.46:state==='Build'?1.5:1.93)+(hot&&!ui34.quiet&&!reduced.matches?.086*Math.sin(t*4):0)
 });
 let due=false;
 for(let j=0;j<4;j++){
  const id=farm['item21_'+j],paid=id&&!dueIn('end21_'+j);
  if(paid)due=true;
  const key=id+'-'+!!paid;
  if(goods35[j]?.key!==key){
   goods35[j]?.mesh?.dispose();
   const w=workshop();let mesh=null;
   if(id){
    if(paid){for(let n=0;n<5;n++)w.disc(0,n*.05,0,.24,.05,.24,w.gold)}
    else{
     w.disc(0,0,0,.31,.31,.31,['b62c49','eda530','3e807c','793f64'][id%4]);
     w.disc(0,.1,0,.32,.105,.32,w.cream);w.disc(0,.31,0,.35,.069,.35,w.gold)
    }
    mesh=w.finish(stock21[id-1][1]);mesh.position.set(18.18+j*.49,.66,30.43)
   }
   goods35[j]={key,mesh}
  }
  goods35[j].mesh?.setEnabled(show)
 }
 buyer35.setEnabled(show&&due);
 if(!due)arrival35=-1;
 else if(show){
  if(arrival35<0)arrival35=t;
  const u=ui34.quiet||reduced.matches?1:smoothWeight((t-arrival35)/2.3);
  buyer35.position.set(19.45,0,25.1+4.32*u);buyer35.rotation.y=0;
  buyer35.metadata.legs.forEach((n,i)=>n.rotation.x=.38*Math.sin(10*t+i*Math.PI)*(1-u));
  buyer35.metadata.neck.rotation.x=.055*Math.sin(t*3)*u
 }
}

const effects35={sow:'dba34e',water:'5cceff',harvest:'ffc34e',feed:'cfab48',milk:'fff6dc',shear:'fff6dc',reap:'eac84d'};
function workEffects35(){
 const a=activityNow83,k=a?.kind;
 if(work35?.a!==a){
  work35?.bits.forEach(m=>m.dispose());work35=null;
  if(!effects35[k])return;
  const w=workshop(),r=k==='shear'?.114:k==='water'?.055:.077;
  w.ball(0,0,0,r,k==='water'?r*1.8:r,r,effects35[k]);
  const bit=w.finish('Work detail');bit.layerMask=player.getChildMeshes()[0].layerMask;bit.isPickable=false;
  work35={a,bits:[bit,...Array.from({length:7},(_,j)=>bit.createInstance(k+j))]}
 }
 if(!work35)return;
 const p=player.position,y=player.rotation.y,s=Math.sin(y),c=Math.cos(y);
 const target=a.care?.root?.position||new V(p.x+s,0,p.z+c);
 const lift=k==='harvest'||k==='reap'||k==='shear';
 work35.bits.forEach((m,j)=>{
  const f=((a.age||0)*1.7+j/8)%1;
  m.setEnabled(!ui34.quiet&&!reduced.matches&&!!(a.swing||a.held||a.value>.05||a.distance88>0||a.spent?.size));
  const u=lift?1-f:f,spread=.18*Math.sin(j*4)*u;
  m.position.set(p.x+(target.x-p.x)*u+c*spread,.08+.82*(1-u)+Math.sin(f*Math.PI)*.17,p.z+(target.z-p.z)*u-s*spread);
  m.scaling.setAll(Math.sin(f*Math.PI))
 })
}
const css34=document.createElement('style');
css34.textContent=`
#counter.book34,#counter:has(.pages82){grid-template-columns:minmax(0,1fr);max-height:91dvh;overflow:auto;overscroll-behavior:contain}
#counter :is(button,h2,p,small){min-width:0;white-space:normal;overflow-wrap:anywhere}
#counter p{white-space:pre-line}
#counter .pages82{min-width:0;grid-auto-rows:max-content}
#counter .tabs34{display:flex;flex-wrap:wrap;gap:6px}
#counter .tabs34 button{flex:1 1 80px;padding:8px 6px;font-size:14px;background:#eddcb7;color:#264835;box-shadow:none}
#counter .tabs34 button[aria-pressed=true]{background:#175549;color:#fff6d8}
#counter .list34 button{text-align:left;padding:12px 16px}
#counter.book34 button:disabled{opacity:.85}
#counter button,#hud #slots8 button,#hud #prompt{min-height:44px;touch-action:manipulation}
#counter .row button{min-width:44px;touch-action:none}
#counter:has(.pages82)>button:last-child{position:sticky;bottom:0;background:#ffe5a8;color:#392f21;z-index:3;box-shadow:0 3px #b58946,0 0 0 5px #fff3d4}
button:focus-visible,#counter h2:focus-visible{outline:3px solid #168c89;outline-offset:2px}
.big34 #layer :is(button,p,small,label),.big34 #hud :is(#task,#news,#prompt){font-size:18px!important;line-height:1.35}
.contrast34 #layer .panel,.contrast34 #counter button:disabled{background:#fff!important;color:#101b16!important;opacity:1}
.contrast34 #layer button.primary,.contrast34 #hud :is(#news,#task,#prompt,#farmBook){background:#10291e!important;color:#fff!important;box-shadow:none}
.quiet34 *{animation-duration:.001ms!important;transition-duration:.001ms!important}
#hud #coach8,#hud #slots8.away34{display:none}
#hud #hint{max-width:85vw;white-space:normal}
#counter:has(.pages82) .pages82{max-height:47dvh;overflow:auto;overscroll-behavior:contain;padding:4px 4px 9px;scroll-padding:6px}
#counter:has(.pages82) button:focus-visible{outline-offset:-3px}
@media(max-height:500px){#counter:has(.pages82) .pages82{max-height:34dvh}}
#counter.book34 .tabs34{padding:0}
#hud #almanac83,#hud #farmBook{min-height:44px}
#hud #news{max-width:min(52vw,420px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#hud #slots8:has(button[aria-pressed=true]){gap:4px}
#hud #slots8 button[aria-pressed=false] small{display:none}
#hud #slots8 button[aria-pressed=false]{opacity:.91}
@media(max-width:600px),(max-height:500px){
 #layer #counter{padding:13px;gap:9px;max-height:92dvh;grid-template-columns:minmax(0,1fr)}
 #layer #counter h2{font-size:24px;line-height:1.14}
 #layer #counter .grid82{grid-template-columns:minmax(0,1fr)}
 #layer #counter p{font-size:14px;line-height:1.38}
 #hud #task{white-space:normal;max-width:51vw;overflow-wrap:anywhere}
 #hud #news{top:33%;font-size:12px}
}
@media(max-height:500px){#hud #news,#hud #roads8{display:none}#hud #slots8{bottom:5px}}
`;
document.head.append(css34);
