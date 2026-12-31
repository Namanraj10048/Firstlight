// Marigold cottage. One indoor render layer shares the player and calendar.
let completedPassage=false,indoors=false,energy=100,roomBuilt=false;
const farmHint=by('hint').innerHTML;
const furnishings=[
 ['Front door',0,2.8,1.07,'Return to the farm'],
 ['Bed',-2.82,-1.48,1.86,'Sleep'],
 ['Hearth',0,-2.37,1.42,'Tend the fire'],
 ['Kitchen',2.94,-2.34,1.54,'Put the kettle on'],
 ['Writing desk',2.83,.73,1.56,'Open farm journal'],
 ['Bookshelf',-3.91,1.63,1.36,'Read the old almanac']
];
function roomFree(x,z){
 return Math.abs(x)<4.03&&Math.abs(z)<2.82&&
 !(x< -1.46&&z<.35)&&!(x< -3.15&&z>.45)&&
 !(Math.abs(x)<1.54&&z< -1.54)&&!(x>1.5&&z< -1.72)&&
 !(x>1.62&&x<3.94&&z>-.27&&z<2.12)
}
function roomNear(){
 if(atHome37()){const n=near37();if(n!==-1||room37)return n}
 if(farm.home&&Math.hypot(player.position.x-.84,player.position.z+1.21)<1.65)return 2;
 let best=1,id=-1;
 furnishings.forEach(([,x,z,r],i)=>{
  const dx=Math.abs(x-player.position.x),dz=Math.abs(z-player.position.z);
  const d=i===1?Math.hypot(Math.max(0,dx-.97),Math.max(0,dz-1.35))/.94:Math.hypot(dx,dz)/r;
  if(d<best){best=d;id=i}
 });
 return id
}
function roomView(){
 const ratio=innerWidth/innerHeight;
 const r=Math.max(6.8,Math.min(10,9.1/ratio))+(look[5]-5.35)*.48;
 const x=look[0]*(ratio<1?.84:.45),z=look[2]*.46;
 camera.position.set(x,r*.57+.95,z+r*.82);
 camera.setTarget(new V(x,.94,z));
}
function setRoom(on){
 if(!on)room37=0;
 if(on&&!roomBuilt){makeCottage();roomBuilt=true}
 indoors=on;
 by('hint').innerHTML=on?'Walk to the green mat to go outside':farmHint;
 camera.layerMask=on?0x10000000:0x0fffffff;
 scene.clearColor=B.Color4.FromHexString(on?'#392638FF':'#a0dcecFF');
 previousLight='';refreshDay()
}
function roomTalk(){
 const i=roomNear();if(i<0)return;if(farm.home)return i?roomHost():changeHouse(0);
 if(i===0)return crossDoor(false);
 if(i===1)return sleepMenu();
 if(i===4)return journal();
 const [name,x,z]=furnishings[i];
 player.rotation.y=Math.atan2(x-player.position.x,z-player.position.z);
 if(i===2)fireBright=!fireBright;
 by('speaker').textContent=name;
 by('line').textContent=i===2?(fireBright?'The new log catches. Warm light spills across the rug.':'You bank the embers under a blanket of ash.'):
 i===3?'Steam curls from the kettle. Someone has tucked a little sprig of mint inside your cup.':
 ['Spring • Sow after the last frost. Look for the first bees among the orchard blossoms.',
 'Summer • Pick berries in the cool of the morning. Keep a basket for the Gathering.',
 'Autumn • Set apples on straw, leaving a finger’s width between them.',
 'Winter • Wrap the garden taps and hang the seed bags out of reach of mice.'][clock.read().index];
 pad.clear();by('bubble').hidden=false;prompt();save()
}
const veil=document.createElement('div');
veil.style.cssText='position:fixed;inset:0;background:#211723;color:#ffe9bc;display:grid;place-items:center;font: bold 28px Georgia;pointer-events:none;opacity:0;z-index:99';
document.body.append(veil);
let fireBright=true;
function tween(duration,fn){
 return new Promise(resolve=>{
  const start=performance.now();
  function frame(now){
   const t=clamp((now-start)/duration,0,1);
   fn(t*t*(3-2*t));
   if(t<1)requestAnimationFrame(frame);else resolve()
  }
  requestAnimationFrame(frame)
 })
}
async function passage(swap,sleeping=false,visit=false){
 if(screen==='passage')return;
 release();walk(0);screen='passage';syncClock();
 by('hud').hidden=true;veil.style.pointerEvents='auto';veil.textContent='';
 const reduced=ui34.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const from=look[5],heading=player.rotation.y,sx=player.position.x,sz=player.position.z;
 orbit33=null;
 const stride=!visit&&!sleeping&&!reduced;
 if(stride){
  walk(1);
  // Turn while approaching instead of snapping to the door on input.
  player.rotation.y=heading
 }
 await tween(reduced?100:sleeping?660:520,t=>{
  veil.style.opacity=String(smoothWeight((t-.04)/.88));
  if(stride)player.rotation.y=heading+shortArc((indoors?0:Math.PI)-heading)*smoothWeight(t*2);
  if(stride){
   goal[0]=player.position.x=sx+((indoors?0:-4)-sx)*t;
   goal[2]=player.position.z=sz+((indoors?3.07:-9.56)-sz)*t
  }
  if(!reduced)goal[5]=from*(1-.29*t)
 });
 swap();orbit33=null;refreshDay();showCrop();completedPassage=true;save();completedPassage=false;
 if(sleeping){
  veil.textContent=calendarText()+'  ·  '+by('time').textContent;
  await tween(840,()=>{})
 }
 const end=player.position.z;
 await tween(reduced?100:680,t=>{
  if(stride)goal[2]=player.position.z=end+(indoors?.94:-.72)*(1-t);
  if(!reduced)goal[5]=prefs.distance*(.84+.16*t);
  veil.style.opacity=String(1-smoothWeight((t-.09)/.91))
 });
 walk(0);
 veil.style.pointerEvents='none';veil.textContent='';
 openMenu('play');task();prompt()
}
function settle(x,z,yaw){
 player.position.set(x,0,z);player.rotation.y=yaw;
 goal=[x,1.04,z,0,.235,prefs.distance];look=goal.slice();look[5]*=.84;
 near=-1
}
function crossDoor(enter){
 sound.step(.44);
 return passage(()=>{
  if(!enter)rest46=false;setRoom(enter);
  if(enter)settle(0,1.56,Math.PI);else settle(-4,-8.48,0);
  sound.step(.35)
 })
}
const rest=document.createElement('section');
rest.className='panel';rest.id='rest';rest.hidden=true;
rest.innerHTML='<h2>Rest until…</h2><p id="restInfo"></p><button class="primary" id="sunrise"></button><button id="fullRest"></button><label>Wake time &nbsp; <input type="time" id="wakeTime" value="08:00" required></label><button id="chosen"></button><button id="stay">Stay awake</button>';
by('layer').append(rest);
function sleepMenu(){
 walk(0);openMenu('rest');
 const d=clock.read(),rises=[360,300,390,450];
 const tomorrow=d.day===calendarConfig.seasonDays?(d.index+1)%4:d.index;
 const morning=d.minute<rises[d.index]?rises[d.index]:1440+rises[tomorrow];
 const duration=Math.max(1,Math.ceil((capacity86()-energy)*8/capacity86()));
 const fmt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 by('restInfo').textContent=fmt(d.minute)+'  ·  Energy '+Math.round(energy)+' / '+capacity86();
 const until=m=>m+(m<=d.minute?1440:0);
 function sleep(target){
  if(screen!=='rest')return;
  rest46=false;
  by('layer').hidden=true;rest.hidden=true;
  passage(()=>{
   const delta=target-d.fraction*1440;
   clock.advance(delta*calendarConfig.dayMs/1440);
   energy=Math.min(capacity86(),energy+delta*capacity86()/480);
   if(room37)settle(0,1.42,Math.PI);else settle(-1.19,-1.21,.4)
  },true)
 }
 const describe=target=>rest56(target-d.fraction*1440);
 by('sunrise').textContent='Sunrise · '+fmt(morning)+(morning>=1440?' tomorrow':' today')+'\n'+describe(morning);
 by('sunrise').onclick=()=>sleep(morning);
 by('fullRest').textContent='Fully rested · '+duration+' h\n'+rest56(duration*60);
 by('fullRest').onclick=()=>sleep(d.fraction*1440+duration*60);
 const input=by('wakeTime');
 input.oninput=()=>{
  const m=input.valueAsNumber/60000;
  by('chosen').disabled=!input.validity.valid||!Number.isFinite(m);
  by('chosen').textContent=by('chosen').disabled?'Choose a time':'Wake at '+fmt(m)+(m<=d.minute?' tomorrow':' today')+'\n'+describe(until(m));
  by('chosen').onclick=()=>sleep(until(m))
 };
 input.oninput();by('stay').onclick=()=>openMenu('play')
}

// Sweep rounded profiles, including upholstery, turned wood and crockery.
// Reuse the profile of each cross-section instead of rebuilding it for every ring.
const profiles41=new Map();
function profile41(round,count){
 const key=round?count:-count;
 if(!profiles41.has(key)){
  const f=q=>round?q:Math.sign(q)*Math.pow(Math.abs(q),.15)/.9948;
  profiles41.set(key,Array.from({length:count},(_,i)=>{
   const a=(i+(round?0:.5))*Math.PI*2/count;
   return [f(Math.cos(a)),f(Math.sin(a))]
  }))
 }
 return profiles41.get(key)
}
function workshop(){
 const pos=[],rgb=[],faces=[],norm=[];
 const timber='733f32',oak='ae6239',edge='dda05a',dark='422635',cream='ffedbc',pine='28635b',blue='38897e',red='be4737',gold='ffbc42',ink='352435';
 function solid(x,y,z,w,h,d,c,p=0,round=false,angle=0){
  const color=B.Color3.FromHexString('#'+c),count=round?24:12;
  const ring=profile41(round,count),cos=Math.cos(angle),sin=Math.sin(angle);
  const sections=Array.isArray(p)?p:[[0,1-p],[.08,1],[.92,1],[1,1-p]];
  const base=pos.length/3;
  sections.forEach(([v,k],j)=>{
   for(let i=0;i<count;i++){
    const u=w*.5*ring[i][0]*k,t=d*.5*ring[i][1]*k;
    pos.push(x+u*cos-t*sin,y+v*h,z+t*cos+u*sin);
    rgb.push(color.r,color.g,color.b,1);
    const b=base+j*count+i,e=base+j*count+(i+1)%count;
    if(j)faces.push(b-count,b,e,e,e-count,b-count);
    if(i>0&&i<count-1){
     if(!j)faces.push(base,b,e);
     if(j===sections.length-1)faces.push(base+j*count,e,b)
    }
   }
  })
 }
 const oval=[[0,.2],[.09,.55],[.27,.9],[.5,1],[.73,.9],[.91,.55],[1,.2]];
 const ball=(x,y,z,w,h,d,c)=>solid(x,y,z,w,h,d,c,oval,true);
 const disc=(x,y,z,w,h,d,c)=>solid(x,y,z,w,h,d,c,.07,true);
 const box=(x,y,z,w,h,d,c)=>solid(x,y,z,w,h,d,c,.04);
 const pot=(x,y,z,c)=>solid(x,y,z,.34,.33,.34,c,[[0,.62],[.45,1],[.8,.7],[.92,.64],[1,.75]],true);
 function flowers(x,y,z){
  pot(x,y,z,blue);
  for(let i=0;i<7;i++){
   let a=i*2.4,u=x+.16*Math.cos(a),v=z+.13*Math.sin(a),h=.44+i%3*.08;
   disc(u,y+.24,v,.018,h-.22,.018,pine);
   ball(u,y+h,v,.16,.14,.15,[red,gold,cream][i%3]);
   ball(u,y+h+.045,v+.06,.074,.065,.04,gold)
  }
 }
 function legs(x,z,w,d,h){
  for(let s of [-1,1])for(let t of [-1,1])
   solid(x+s*w,0,z+t*d,.146,h,.146,timber,[[0,.78],[.1,1],[.28,.66],[.72,.82],[.84,1],[1,1]],true)
 }
 function finish(name){
  const mesh=new B.Mesh(name,scene),v=new B.VertexData();
  B.VertexData.ComputeNormals(pos,faces,norm);v.positions=pos;v.colors=rgb;v.indices=faces;v.normals=norm;v.applyToMesh(mesh);
  mesh.hasVertexAlpha=false;mesh.material=mats[0];return mesh
 }
 function beam(x,y,z,X,Y,Z,width,color,depth=width){
  const dx=X-x,dy=Y-y,dz=Z-z,len=Math.hypot(dx,dy,dz),r=Math.hypot(dx,dz)||1;
  const start=pos.length;
  box(0,0,0,width,len,depth,color);
  for(let i=start;i<pos.length;i+=3){
   const a=pos[i],b=pos[i+1]/len,c=pos[i+2],u=-a*dy/len;
   pos[i]=x+dx*b+(u*dx-c*dz)/r;
   pos[i+1]=y+dy*b+a*r/len;
   pos[i+2]=z+dz*b+(u*dz+c*dx)/r
  }
 }
 function blade(x,y,z,a,l,h,width,color){
  const c=B.Color3.FromHexString('#'+color),u=Math.sin(a),v=Math.cos(a);
  for(let j=0;j<=4;j++){
   const t=j/4,r=width*Math.sin(.06+3.07*t);
   for(let k=-1;k<=1;k++){
    const q=pos.length/3,f=.52+t*.52+(k===0?.17:0);
    pos.push(x+u*l*t+v*r*k,y+h*t+.31*l*Math.sin(t*3.14)+(k?0:.24*r),z+v*l*t-u*r*k);
    rgb.push(c.r*f,c.g*f,c.b*f,1);
    if(k>-1&&j)faces.push(q-4,q-1,q,q-4,q,q-3)
   }
  }
 }
 return {form:(...a)=>form451(pos,rgb,faces,...a),blade,beam,box,ball,disc,solid,flowers,legs,pot,finish,timber,oak,edge,dark,cream,pine,blue,red,gold,ink,oval}
}
function makeCottage(){
 const {box,ball,disc,solid,flowers,legs,pot,finish,timber,oak,edge,dark,cream,pine,blue,red,gold,ink,oval}=workshop();
 // Floor, limewash and timber framing
 box(0,-.24,0,9.3,.21,6.65,timber);
 for(let i=0;i<22;i++){
  const z=-3.15+i*.3,mid=(i%5-2)*1.36;
  for(let [l,r] of [[-4.56,mid],[mid,4.56]])box((l+r)/2,-.08,z,r-l-.008,.08,.297,['b97147','bd7849','c7804c','cc8956'][i%4])
 }
 box(0,0,-3.25,9.26,3.98,.19,'ffd491');
 for(let i=-14;i<=14;i++)box(i*.31,0,-3.12,.302,1.1,.1,pine);
 for(let s of [-1,1]){
  box(s*4.55,0,0,.17,4,6.58,'e9ad71');
  for(let i=0;i<21;i++)box(s*4.43,0,-3+i*.3,.12,1.1,.295,pine);
  for(let h of [.05,1.05,3.85])box(s*4.42,h,0,.24,.16,6.66,timber);
  for(let z of [-3.1,3.1])box(s*4.4,0,z,.25,4,.23,timber);
  box(s*1.46,0,-3.06,.19,3.88,.23,timber)
 }
 for(let h of [.05,1.05,3.85])box(0,h,-3.05,9,.17,.21,timber);
 // Window seats and gathered curtains
 for(let x of [-2.92,2.91]){
  box(x,1.47,-3.02,1.94,1.84,.16,timber);
  box(x,1.57,-2.92,1.72,1.64,.05,'b2efff');
  for(let i=-1;i<=1;i++)box(x+i*.75,1.55,-2.84,.067,1.66,.09,oak);
  for(let i=0;i<3;i++)box(x,1.58+i*.78,-2.84,1.69,.07,.11,oak);
  box(x,1.41,-2.86,2.23,.13,.47,edge);
  box(x,3.37,-2.78,2.47,.086,.1,timber);
  for(let s of [-1,1])for(let j=0;j<4;j++){
   solid(x+s*(.78+j*.094),1.48,-2.69+j%2*.05,.236,1.89,.184,j%2?'de6747':'ef8154',[[0,1],[.34,.56],[.68,.95],[1,1]],true);
   box(x+s*.92,2.04,-2.56,.46,.08,.12,gold)
  }
 }
 // Honey oak bed, pin-tucked pillows and pieced quilt
 legs(-2.86,-1.43,.87,1.18,.52);
 box(-2.86,.28,-1.43,1.97,.29,2.72,oak);
 for(let i=0;i<9;i++)box(-3.7+i*.21,.27,-2.76,.2,1.04+.22*Math.sin(i*Math.PI/8),.16,oak);
 for(let x of [-3.8,-1.92]){
  box(x,.06,-2.75,.16,1.49,.16,timber);ball(x,1.49,-2.75,.23,.23,.23,edge)
 }
 solid(-2.86,.52,-1.43,1.9,.32,2.57,cream,.13);
 for(let x of [-3.29,-2.43])solid(x,.77,-2.18,.87,.28,.68,'fff2cf',oval);
 solid(-2.86,.59,-.96,2.02,.31,1.83,blue,.055);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const x=-3.62+i*.38,z=-1.56+j*.398;
  box(x,.895,z,.378,.025,.393,(i+j)%2?pine:'4aa59a');
  solid(x,.922,z,.193,.008,.193,(i+j)%2?gold:cream,0,false,.7854)
 }
 solid(-2.86,.83,-1.78,2.04,.17,.32,cream,oval);
 // Hearth with stone voussoirs, logs and mantel clock
 box(0,0,-2.86,2.18,3.94,.53,'9d5b42');
 for(let i=0;i<11;i++)for(let j=-1;j<=1;j++)box(j*.67,.14+i*.34,-2.55,.653,.325,.19,['ae6548','bc7652','995542'][(i+j+3)%3]);
 box(0,.15,-2.38,1.59,1.32,.16,'301d29');
 box(0,0,-2.39,2.51,.19,1.02,'80615a');
 for(let s of [-1,1])for(let j=0;j<4;j++)box(s*.94,.19+j*.34,-2.36,.38,.334,.53,j%2?'c09068':'aa795d');
 box(0,1.47,-2.4,2.49,.21,.77,timber);box(0,1.64,-2.4,2.65,.12,.79,edge);
 for(let i=0;i<3;i++)solid(0,.21+i*.105,-2.19,1.13,.145,.19,oak,.1,false,i*.43-.43);
 for(let i=-3;i<=3;i++)solid(i*.13,.37,-2.14,.27,.48+.36*Math.cos(i),.22,i%2?'ff8b17':'ffde5d',[[0,.62],[.38,1],[.75,.54],[1,.04]],true);
 box(0,1.76,-2.36,.69,.7,.28,timber);ball(0,2.11,-2.36,.69,.66,.28,timber);
 ball(0,1.89,-2.2,.53,.54,.052,cream);box(0,2.13,-2.16,.024,.19,.03,dark);box(.074,2.11,-2.16,.18,.03,.03,dark);
 flowers(-.84,1.76,-2.31);pot(.84,1.76,-2.31,red);
 // Kitchen dresser, bread, crockery and kettle
 box(2.94,.04,-2.52,2.52,.93,.86,pine);
 for(let x of [2.13,2.94,3.75]){
  box(x,.15,-2.06,.75,.72,.09,blue);box(x,.22,-2,.61,.58,.05,pine);ball(x,.64,-1.95,.1,.1,.1,gold)
 }
 box(2.94,.97,-2.5,2.69,.125,1.04,edge);
 disc(2.24,1.1,-2.34,.69,.067,.54,cream);ball(2.24,1.15,-2.34,.56,.24,.41,'d77c32');
 ball(3.18,1.09,-2.31,.54,.44,.5,'30424a');disc(3.18,1.49,-2.31,.29,.047,.29,edge);
 for(let i=0;i<=12;i++)ball(3.18+.22*Math.cos(i*.262),1.35+.36*Math.sin(i*.262),-2.31,.064,.09,.07,ink);
 pot(3.87,1.1,-2.36,cream);flowers(2.62,1.54,-2.79);
 // Writing table, stool and an open field journal
 legs(2.84,.65,.73,.41,.84);box(2.84,.78,.65,1.79,.14,1.04,oak);
 legs(2.88,1.62,.21,.2,.49);disc(2.88,.48,1.62,.66,.12,.66,edge);
 flowers(3.41,.92,.48);
 for(let x of [2.39,2.76]){
  box(x,.92,.77,.37,.055,.53,cream);
  for(let i=0;i<5;i++)box(x,.976,.62+i*.073,.22,.006,.009,oak)
 }
 // Books, lamp and braided rug
 for(let x of [-4.27,-3.53])box(x,0,1.62,.086,1.6,1.69,timber);
 for(let i=0;i<4;i++){
  box(-3.9,.05+i*.5,1.62,.86,.085,1.74,edge);
  if(i<3)for(let j=0;j<10;j++){
   const z=.91+j*.152;
   box(-3.87,.14+i*.5,z,.53,.29+.049*((i+j)%3),.144,[red,pine,oak,blue,dark][(j+i)%5]);box(-3.59,.22+i*.5,z,.03,.032,.144,gold)
  }
 }
 flowers(-3.98,1.64,1.3);disc(-3.82,1.64,2,.22,.44,.22,'fff194');
 for(let [i,c] of [red,edge,cream,red,'d2563d',gold,red].entries())disc(0,.008+i*.004,.07,3.19-i*.145,.009,2.97-i*.145,c);
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8;solid(.93*Math.cos(a),.046,.07+.89*Math.sin(a),.31,.008,.15,cream,.01,false,a+.78)
 }
 disc(0,.048,.07,1.13,.01,1.08,edge);disc(0,.059,.07,.92,.01,.87,pine);
 for(let s of [-1,1])solid(0,.07,.07,.47,.008,.47,cream,0,false,s*.39);
 // A woven blanket edge and brass studs on the footboard.
 for(let i=0;i<18;i++){
  const u=-3.76+i*.106;
  box(u,.59,-.043,.046,.27,.035,i%2?cream:gold)
 }
 for(let i=0;i<7;i++)ball(-3.62+i*.25,.426,-.062,.046,.046,.034,gold);
 box(0,.004,2.77,1.89,.03,.84,pine);
 for(let i=-1;i<=1;i++)solid(i*.41,.035,2.75,.2,.01,.2,gold,0,false,.785);

 const m=finish('Marigold interior');
 m.layerMask=0x10000000;m.hasVertexAlpha=false;
 for(const piece of player.getChildMeshes())piece.layerMask=0x1fffffff;
 const mat=new B.ShaderMaterial('Hearth glow',scene,{
 vertexSource:`precision highp float; attribute vec3 position,normal; attribute vec4 color;
 uniform mat4 worldViewProjection; varying vec3 p,c,n;
 void main(){p=position;c=color.rgb;n=normal;gl_Position=worldViewProjection*vec4(p,1.);}`,
 fragmentSource:`precision highp float; varying vec3 p,c,n; uniform vec3 hero;uniform float sun,fire;
 float blob(vec2 d){return exp(-dot(d,d));}
 void main(){
 vec3 N=normalize(n);if(dot(N,vec3(0.,.6,1.))<0.)N=-N;
 float g=sin(68.*p.z+1.8*sin(p.x*2.)+sin(25.*p.z+p.x));
 vec3 light=vec3(.61,.51,.54)+sun*vec3(.24,.32,.31)+.22*dot(N,normalize(vec3(-.5,1.,.2)));
 float d=length(p-vec3(0.,.72,-1.96));
 light+=vec3(1.,.54,.19)*fire/(.61+d*d);
 light+=vec3(.58,.34,.14)/(.42+dot(p-vec3(-3.8,2.,2.),p-vec3(-3.8,2.,2.)));
 if(p.y<.1){
 light*=.98+.022*g;
 light*=1.-.51*blob((p.xz-vec2(-2.84,-1.45))/vec2(1.22,1.63))
           -.41*blob((p.xz-vec2(2.85,.88))/vec2(1.04,.89))
           -.32*blob((p.xz-vec2(2.9,1.66))/vec2(.44,.34))
           -.41*blob((p.xz-vec2(-3.86,1.6))/vec2(.72,1.08));
 light*=1.-.52*blob((p.xz-hero.xz)/vec2(.47,.29))-.19*blob((p.xz-hero.xz-vec2(.19,.24))/vec2(.56,.54));
 light*=.7+.3*smoothstep(0.,.8,min(4.45-abs(p.x),3.1+p.z));
 light+=vec3(.34,.29,.18)*sun*blob(vec2((abs(p.x+.5*p.z)-2.65)*1.5,p.z*.64));
 }
 vec3 col=c*light;
 if(c.b>.98&&c.g>.87)col=mix(vec3(.12,.22,.41),mix(vec3(1.,.95,.71),vec3(.51,.83,.98),smoothstep(1.5,3.2,p.y)),sun);
 if(d<.98&&c.r>.99&&c.g>.49&&p.y<1.33)col=c*(.37+fire);
 gl_FragColor=vec4(col,1.);
 }`},{attributes:['position','normal','color'],uniforms:['worldViewProjection','hero','sun','fire']});
 mat.backFaceCulling=false;m.material=mat;
 scene.onBeforeRenderObservable.add(()=>{
  if(!indoors)return;
  mat.setVector3('hero',player.position);
  mat.setFloat('sun',clamp(.55-1.25*Math.cos(clock.read().fraction*2*Math.PI),0,1));
  mat.setFloat('fire',fireBright?.87+.056*Math.sin(performance.now()*.009):.19)
 })
}
