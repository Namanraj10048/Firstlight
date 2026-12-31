// Rowan's field press. The three route bits follow atlas order, independent of museum prizes.
const prints59=[
 ['Martha’s block print',-4.5,101,'West of the market fountain, find the scarlet flower.','The first traders marked sacks with a carved pear. Ink the stamp, lay the paper, then press.',['Paper','Press','Ink'],[2,0,1],'Martha recognizes the pear on her grandmother’s first stall.','cc5334'],
 ['Elias’s fern',-2,105,'Look just north of the hollow oak for a green flower.','The veins follow old paths to the falls. Flatten the frond, cover it in linen, then rub from stem to tip.',['Flatten','Rub','Cover'],[0,2,1],'Elias traced the watercourse that fed the first gardens.','228764'],
 ['Pip’s tide chart',-2,128,'At the foot of the pier, look west for a blue flower.','Use the shape of your catch to draw a current. Mark the tail, trace the silver flank, then add a wave.',['Wave','Tail','Flank'],[1,2,0],'Pip can point out the safe channel to the fishing boats.','287ba7']
];
const greens59=[
 ['Pip','A nest for the swallows','wheat',3,'Three stalks make a soft nest under the eaves.','Pip finds a blue feather in the nest.'],
 ['Elias','Shade for the boat crews','wood',2,'Raise a striped sunshade by the regatta.','Elias saves a seat in the shade for the last boat home.'],
 ['Martha','The sharing basket','turnips',2,'Set out roots for anyone walking home hungry.','Martha slips the smallest turnip into a child’s pocket.'],
 ['Rowan','Lights for the choir','wood',3,'Build a lantern to light the last verse.','Rowan waits for the last singer before dimming the lamp.']
];
function defaults59(){return {prints59:0,gallery59:0,green59:0}}
function valid59(f){
 return f.prints59<8&&f.gallery59<8&&f.green59<16&&!(f.gallery59&~f.prints59)&&
  !(f.prints59&~(f.travel>>3))&&(!(f.prints59&4)||f.best28_6>0)&&(!f.green59||f.finished)
}
const distance59=i=>i<0||indoors||farm.region!==i+1?Infinity:Math.hypot(player.position.x-prints59[i][1],player.position.z-prints59[i][2]);
function journal59(){
 const n=prints59.filter((_,i)=>farm.gallery59&1<<i).length;
 book82('Rowan’s field press',n+'/3 prints on the museum roofline. Find a painted flower in each region. Take a rubbing nearby, then bring it to the teal pavilion between Pip and Elias.',[
  ...prints59.map(([title],i)=>[(farm.gallery59&1<<i?'✓ ':farm.prints59&1<<i?'Ready · ':'')+atlas[i+3][0]+' · '+title,()=>print59(i),'print59_'+i]),
  ['Seasonal village projects',()=>greenBook59(clock.read().index),'greens59']
 ],discoveries30)
}
function print59(i){
 const [title,x,z,clue,note,labels,order,story]=prints59[i],bit=1<<i,done=farm.prints59&bit,shown=farm.gallery59&bit;
 const near=()=>distance59(i)<=3.35,ready=()=>i!==2||farm.best28_6>0,rows=[];
 if(done&&!shown)rows.push(['Hang at the museum',nearMuseum30()?()=>{
  if(!nearMuseum30()||!(farm.prints59&bit)||farm.gallery59&bit)return;
  farm.gallery59|=bit;commit20(()=>print59(i))
 }:null,'hang59']);
 if(!done){
  if(!ready())rows.push(['Equip Reed fly · Shallow',()=>{farm.rig28=0;commit20(()=>print59(i))},'reed59']);
  rows.push([near()?'Use the field press':'Stand by the flower',near()&&ready()?()=>{
   pattern(title,note,labels,order,()=>{
    if(!near()||!ready()||farm.prints59&bit)return;
    farm.prints59|=bit;commit20(()=>print59(i))
   })
  }:null,'rub59']);
  rows.push(['Show exact location',()=>book82(atlas[i+3][0],clue+'\n'+(isFinite(distance59(i))?bearing59(x,z):'Travel from the valley first.')+'\nStand within 3 m of the flower, then open this page.',[],()=>print59(i)),'locate59'])
 }
 book82(title,shown?story+'\nOn display at Lantern Row Museum.':done?'Print complete. Visit the museum to hang it above the exhibits.':clue+(!ready()?'\nFirst land a silver bream at the coast with a shallow Reed fly. A drawing in the album is enough.':''),rows,journal59)
}
function bearing59(x,z){
 const dx=x-player.position.x,dz=z-player.position.z;
 return Math.hypot(dx,dz)<3?'You’re here.':[Math.round(Math.abs(dx))+' m '+(dx>0?'east':'west'),Math.round(Math.abs(dz))+' m '+(dz>0?'north':'south')].join(' · ')
}
function greenBook59(i){
 const [name,title,k,q,note,thanks]=greens59[i],bit=1<<i,done=farm.green59&bit;
 const here=()=>!indoors&&!farm.region&&Math.hypot(player.position.x-4,player.position.z-23)<3;
 const ready=()=>farm.finished&&clock.read().index===i&&here()&&farm[k]>=q&&!(farm.green59&bit);
 book82(calendarConfig.seasons[i]+' · '+title,name+' · '+(done?thanks:note+'\n'+q+' '+k+' needed · '+farm[k]+' stored. '+(!farm.finished?'Opens after the Gathering.':'Bring them to the Lantern Row board this season.'))+'\n'+greens59.map(([n],j)=>(farm.green59&1<<j?'✓ ':'')+n).join(' · '),
 done?[]:[['Contribute '+q+' '+k,ready()?()=>{
  if(!ready())return;
  farm[k]-=q;farm.green59|=bit;commit20(()=>greenBook59(i))
 }:null,'give59']],festival23)
}
function fairStory59(i){
 const s=[farm.ribbon==='gold'?'Pip ties a gold bow on the first float.':'Pip ties a red bow on the first float.',farm.route==='braid'?'The boat ropes carry your willow braid.':'The crews lift their oars on Rowan’s count.',farm.gift==='bread'?'Elias hands round slices of your supper loaf.':'Elias brings the turnip soup back for another year.',farm.dedication==='road'?'The singers turn their lamps towards the road.':'Four lanterns glow for the neighbours.'][i];
 return (farm.finished?s+' ':'')+(farm.green59&1<<i?greens59[i][5]:fairs23[i][5])
}
// A carved daisy marks each press. Turn the same motif into a framed print after donation.
function daisy59(w,x,y,z,c,r){
 for(let j=0;j<8;j++){
  const a=(j+.5)*Math.PI/4;
  w.beam(x,y,z,x+Math.sin(a)*r,y+Math.cos(a)*r,z,r*.36,c,r*.26)
 }
 w.ball(x,y-r*.23,z-.04,r*.59,r*.54,.09,w.gold)
}
let mark59,stamp59='';
function draw59(){
 const i=farm.region-1,key=i+'/'+clock.read().index;
 if(key!==stamp59){
  stamp59=key;mark59?.dispose();mark59=null;
  if(i>=0){
   const [,x,z,,,,,,c]=prints59[i],w=workshop();
   w.box(0,0,0,.11,1.4,.13,w.timber);w.box(0,.64,0,.91,.81,.1,w.oak);
   w.box(0,.69,-.06,.82,.71,.05,w.cream);daisy59(w,0,1.04,-.1,c,.31);
   w.box(0,1.43,0,1,.09,.24,fairs23[clock.read().index][4]);w.flowers(-.14,0,-.14);
   mark59=w.finish('Field press');mark59.layerMask=portMask;mark59.position.set(x,0,z)
  }
 }
 mark59?.setEnabled(!indoors)
}
// Reliefs sit in front of the fascia, away from the fifteen existing exhibit slots.
function relief59(w,i,x){
 const y=2.84,z=-1.106,c=prints59[i][8],stroke=(a,b,u,v,r,col)=>w.beam(x+a,y+b,z-.018,x+u,y+v,z-.018,r,col,.025);
 if(i===0){
  w.solid(x,y-.224,z,.35,.394,.048,c,[[0,.36],[.07,.72],[.19,.94],[.34,1],[.48,.91],[.7,.56],[.89,.46],[1,.22]],true);
  stroke(0,.151,-.045,.239,.032,w.timber);stroke(0,.16,.117,.203,.06,w.pine);
  w.ball(x-.091,y-.134,z-.025,.04,.082,.012,'ffbe72')
 }else if(i===1){
  stroke(-.11,-.238,.078,.24,.024,w.pine);
  for(let j=0;j<6;j++){
   const a=-.091+j*.028,b=-.168+j*.069;
   for(const s of [-1,1])stroke(a,b,a+s*(.183-j*.021),b+.082,.044,j%2?c:w.pine)
  }
 }else{
  for(const s of [-1,1])stroke(-.14,0,-.264,s*.106,.075,w.blue);
  w.ball(x+.033,y-.124,z-.028,.432,.248,.053,c);
  w.ball(x+.16,y+.005,z-.061,.065,.065,.022,w.cream);
  w.ball(x+.16,y+.016,z-.075,.039,.039,.014,w.ink);
  for(const off of [-1,0,1])w.beam(x+off*.058,y-.051,z-.06,x+off*.058+.024,y+.066,z-.06,.02,'96dbd5');
  for(let j=0;j<6;j++)stroke(-.24+j*.08,-.177+.029*(j%2),-.16+j*.08,-.148-.029*(j%2),.021,w.blue)
 }
}
function gallery59(w){
 for(let i=0;i<3;i++)if(farm.gallery59&1<<i){
  const x=(i-1)*1.16;
  w.box(x,2.5,-1.01,.83,.68,.09,w.oak);w.box(x,2.54,-1.065,.75,.6,.04,w.cream);
  relief59(w,i,x)
 }
}
function festivalArt59(w,i){
 const x=2.5,z=22.7,c=fairs23[i][4];
 if(farm.finished){
  const hue=[farm.ribbon==='gold'?w.gold:w.red,farm.route==='braid'?w.pine:w.blue,farm.gift==='bread'?w.gold:w.red,farm.dedication==='road'?w.blue:w.gold][i];
  for(const side of [-1,1])daisy59(w,4+side*2.35,2.07,24.54,hue,.3)
 }
 if(!(farm.green59&1<<i))return;
 w.box(x,0,z,.14,1.44,.14,w.oak);
 if(i===1){
  for(let j=-3;j<=3;j++)w.box(x+j*.24,1.98-Math.abs(j)*.05,z,.245,.14,1.12,j%2?c:w.cream);
  w.box(x,1.41,z,.12,.6,.12,w.timber)
 }else if(i===3){
  w.box(x,1.44,z,.44,.66,.44,'ffda8a');
  for(let k of [-1,1])for(let j of [-1,1])w.box(x+k*.22,1.44,z+j*.22,.05,.68,.05,w.timber);
  for(let k=0;k<3;k++)w.box(x,2.12+k*.09,z,.7-k*.18,.1,.7-k*.18,c)
 }else{
  for(let j=0;j<4;j++)w.disc(x,1.33+j*.08,z,.54+j*.09,.09,.61+j*.09,j%2?w.edge:w.oak);
  for(let j=-1;j<=1;j++)w.ball(x+j*.19,1.57,z,.19,.25,.2,i?'ac4077':'b3e3e6')
 }
}
