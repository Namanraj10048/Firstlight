const actions85={KeyW:'Forward',KeyS:'Back',KeyA:'Left',KeyD:'Right',ShiftLeft:'Run',Space:'Jump',KeyE:'Interact',KeyF:'Farm almanac',KeyJ:'Journal',KeyG:'Map',KeyI:'Storage',KeyB:'Dogs',KeyC:'Photo',KeyH:'Horse',KeyR:'Dismount',KeyM:'Mute',KeyP:'Performance',Home:'Centre view',Digit1:'Shovel',Digit2:'Pickaxe',Digit3:'Axe',Digit4:'Bucket',Digit5:'Shears'};
const keys85=Object.keys(actions85);
let layout85=keys85.slice(),listen85='';
const display85=k=>k.replace(/^Key|^Digit/,'').replace('ShiftLeft','Left Shift');
try{
 const saved=JSON.parse(localStorage.getItem(keyName+'.keys85'));
 if(Array.isArray(saved)&&saved.length===keys85.length&&new Set(saved).size===saved.length&&saved.every(k=>typeof k==='string'&&/^(Key[A-Z]|Digit[0-9]|ShiftLeft|Home|Space)$/.test(k)))layout85=saved
}catch{}
function binding85(k){return display85(layout85[keys85.indexOf(k)])}
function controlPage85(container){
 const box=document.createElement('div');box.id='remap85';
 const note=document.createElement('small');note.textContent='Select a control, then press a letter, number, Space, Home or left Shift. Used keys swap. Esc cancels.';const easy=document.createElement('button');easy.id='gentle86';
 const show=()=>easy.textContent='Activity timing · '+(gentle86?'Relaxed':'Standard');
 easy.onclick=()=>{gentle86=!gentle86;try{localStorage.setItem(keyName+'.gentle',gentle86?'1':'0')}catch{}show()};show();container.append(easy,note,box);
 keys85.forEach((k,i)=>{
  const b=document.createElement('button');b.id='bind'+k;b.textContent=actions85[k]+' · '+display85(layout85[i]);
  b.onclick=()=>{for(const el of box.children)el.classList.remove('primary');listen85=k;b.classList.add('primary');note.textContent='Press a key for '+actions85[k]+' · Esc to cancel'};box.append(b)
 });
 const reset=document.createElement('button');reset.id='defaults85';reset.textContent='Reset controls';reset.onclick=()=>{layout85=keys85.slice();prefs.sensitivity=100;preferences();saveKeys85()};box.append(reset)
}
function saveKeys85(){
 const scroll=by('fields').scrollTop;
 listen85='';release();configure('control');by('fields').scrollTop=scroll;
 labels85()
}
function labels85(){
 by('almanac83').textContent='Farm almanac · '+binding85('KeyF');by('map7').textContent='Map · '+binding85('KeyG');by('dogs').textContent='Dogs · '+binding85('KeyB');slotStamp='';
 try{localStorage.setItem(keyName+'.keys85',JSON.stringify(layout85))}catch{by('fields').querySelector('small').textContent='Keys changed for this session only.'}
}
function command85(e){
 const k=e.code;
 if(listen85&&screen==='options'){
  e.preventDefault();
  if(k==='Escape'){listen85='';configure('control');return ''}
  if(e.repeat||!/^(Key[A-Z]|Digit[0-9]|ShiftLeft|Home|Space)$/.test(k))return '';
  const old=keys85.indexOf(listen85),taken=layout85.indexOf(k);
  if(taken>=0)layout85[taken]=layout85[old];layout85[old]=k;saveKeys85();return ''
 }
 if(screen!=='play'&&screen!=='journal'&&screen!=='counter'||!by('lens').hidden)return k;
 const i=layout85.indexOf(k);return i>=0?keys85[i]:keys85.includes(k)?'':k
}
function bank85(){
 if(farm.region===3){player.position.z=129;crawl84(false,0);lastPaw=null;prompt();save();return}
 if(farm.region===2){player.position.set(-18,0,115);crawl84(false,0);lastPaw=null;splash(player.position,'85d8ea');prompt();save();return}
 const p=player.position,t=Math.atan2((p.z-22.7)/3.65,(p.x+5.1)/4.5);
 for(let j=0;j<24;j++){
  const a=t+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/12;
  const x=-5.1+4.93*Math.cos(a),z=22.7+4.08*Math.sin(a);
  if(free(x,z,false)){ride='';p.set(x,0,z);crawl84(false,0);lastPaw=null;splash(p,'85d8ea');prompt();save();return}
 }
}
function shoreExit85(){
 if(farm.region===3)return inWater()&&player.position.z<132;
 const p=player.position;
 if(farm.region===2)return inWater()&&pool9(p.x,p.z)>.75;
 return inWater()&&Math.hypot((p.x+5.1)/4.5,(p.z-22.7)/3.65)>.79
}
function bench85(){
 activity83('bench',7,25,()=>restView('A quiet seat'));
 if(activityNow83){activityNow83.duration=8;by('jobLabel83').textContent='Resting on Lantern Row';by('cancel83').textContent='Stand up'}
}
function sit85(a,u){
 const d=Math.min(u,1-u),s=smoothWeight(d/.18),sit=smoothWeight((d-.075)/.105);
 player.rotation.y=a.yaw+shortArc(Math.PI-a.yaw)*s;
 V.LerpToRef(a.origin,new V(7,0,24.49),s,player.position);
 player.position.z+=.45*sit;player.position.y=-.126*sit;
 player.rotation.x=(.24*Math.sin(sit*Math.PI)-.07*sit);
 for(let i=0;i<2;i++){petRig[i+3].rotation.x=-1.54*sit;petRig[i+5].rotation.x=1.5*sit;swimRig[i].rotation.x=-.61*sit}
 const view=smoothWeight(clamp(d/.18,0,1));
 if(view>.68&&!a.seated){a.seated=true;player.setEnabled(false)}
 if(view<=.68&&a.seated){a.seated=false;player.setEnabled(true)}
 const pan=.38*Math.sin((u-.5)*3.4);
 V.LerpToRef(a.eye,new V(7,1.32+.012*Math.sin(u*13),24.66),view,camera.position);
 camera.setTarget(V.Lerp(a.focus,new V(7+pan*5,1.04,19.66),view))
}
function shedDoor85(n){
 const old=farm.shed85;
 stopGame();ride='';lastPaw=null;
 return passage(()=>{
  farm.shed85=n;indoors=!!n;
  if(n)settle(0,1.43,Math.PI);
  else{settle(old===7?14:18,old===7?22.12:19.1,0);goal[3]=Math.PI;look=goal.slice();camera.layerMask=0x0fffffff}
  for(const d of companions)d.root.setEnabled(false);
  insideShop();previousLight='';by('hint').innerHTML=n?'Walk to the worktable or the green exit mat':farmHint
 },false,true)
}
function shedNear85(){
 const {x,z}=player.position;
 return z>1.91&&Math.abs(x)<1.3?0:z<.23?1:-1
}
function shed85(){
 const green=farm.shed85===7,mask=0x40000000,w=workshop();
 camera.layerMask=mask;for(const m of player.getChildMeshes())m.layerMask|=mask;
 const wood='60341e',trim=green?'156e60':'a62e20';
 w.box(0,-.22,0,9,.22,6.5,green?'bd9367':'976137');
 for(let j=-7;j<=7;j++)w.box(j*.6,0,0,.018,.013,6.5,wood);
 w.box(0,0,-3.24,9,4,.19,green?'93dae0':'d38a46');
 for(let i=-4;i<=4;i++)w.box(i*1.08,0,-3.09,.1,4,.12,wood);
 for(let j=0;j<4;j++)w.box(0,.4+j*1.1,-3.02,9,.085,.14,trim);
 for(const s of [-1,1]){
  w.box(s*4.44,0,0,.14,3.55,6.5,green?'a2e0d5':'be703d');
  w.box(s*3.25,0,-.66,1.99,.74,4.36,trim);
  w.box(s*3.25,.74,-.66,2.07,.15,4.42,w.oak);
  for(let j=0;j<6;j++)for(const k of [-1,1]){
   const x=s*3.25+k*.42,z=-2.36+j*.68;
   if(green){
    w.disc(x,.9,z,.47,.34,.47,'ba4f29');w.disc(x,1.18,z,.55,.081,.55,'f59351');
    for(let a=0;a<5;a++)w.ball(x+.14*Math.cos(5*a),1.22,z+.14*Math.sin(5*a),.19,.42,.18,'44802b');
    w.ball(x,1.54,z,.27,.24,.26,['f84b27','fec62b','e7396b'][j%3])
   }else if(j<3){
    w.box(x,.91,z,.76,.58,.64,'ecae31');for(const f of [-1,1])w.box(x+f*.21,.9,z,.042,.61,.65,wood)
   }else{w.disc(x,.91,z,.36,.54,.36,'afbfca');w.disc(x,1.43,z,.41,.08,.41,wood)}
  }
  w.box(s*1.51,0,-1.37,.19,3.28,.19,wood);
  w.disc(s*1.51,2.54,-1.37,.38,.36,.38,'ffcc43');
  w.box(s*1.51,2.88,-1.37,.43,.08,.43,trim)
 }
 w.box(0,0,-1.42,2.72,.91,.94,trim);w.box(0,.91,-1.42,2.88,.13,1.08,w.edge);
 for(let j=-2;j<=2;j++){
  if(green)w.flowers(j*.51,1.05,-1.42);
  else{w.disc(j*.46,1.05,-1.42,.22,.34,.22,w.cream);w.disc(j*.46,1.39,-1.42,.14,.09,.14,w.blue)}
 }
 w.box(0,.025,2.55,2.6,.035,.94,w.pine);
 interior87(w,green);const m=w.finish(green?'Greenhouse':'Barn');m.layerMask=mask;inside8.push(m);
 by('hint').textContent='Walk to the worktable or green exit mat'
}
function facade85(g,j){
 if(j===1){
  for(let k=0;k<9;k++){
   const a=k*.698,x=10+1.14*Math.sin(a),z=19+1.14*Math.cos(a);
   g.ball(x,1.65+.19*Math.sin(k*4),z,1.69,1.97,1.72,k%2?'548c24':'77a625');
   for(let s=0;s<3;s++){
    const b=a+s*.29,r=1.84+.07*Math.cos(s);
    const u=10+r*Math.sin(b),v=19+r*Math.cos(b),y=1.94+.34*s+.1*Math.sin(k);
    g.ball(u,y,v,.24,.235,.235,s===0?'ed3221':'c81412');g.disc(u,y+.2,v,.03,.118,.03,g.oak);
    g.ball(u+.048,y+.24,v,.138,.053,.082,'41831d')
   }
  }
  g.ball(10,3.17,19,2.73,1.54,2.69,'79a936');return
 }
 if(j===3)return;
 const x=j?18:14,z=j?21:24,c=j?'84271c':'0f6859',trim=j?'ffde98':'e4f7cf';
 for(let a=-5;a<=5;a++)g.box(x+a*.213,0,z-1.178,.026,1.69,.04,c);
 for(const s of [-1,1]){
  for(let k=0;k<5;k++){
   const v=z-.94+k*.47;
   g.box(x+s*1.235,.29,v,.06,1.49,.41,j?'b52f1c':'71dce4');
   g.box(x+s*1.276,.24,v+.22,.065,1.59,.047,trim);
   g.box(x+s*1.28,1.12,v,.087,.064,.45,trim)
  }
  g.box(x+s*1.23,1.77,z,.21,.17,2.69,c);
  g.box(x+s*.69,.36,z-1.28,.16,.45,.16,g.gold);
  g.ball(x+s*.116,.85,z-1.34,.121,.124,.114,g.gold);
  for(let k=0;k<8;k++){
   const xx=x+s*(1.39-k*.182),y=1.91+k*.115;
   g.box(xx,y,z,.22,.16,2.93,j?'52333a':'5fc1cd');
   for(let a=-3;a<=3;a++)g.box(xx,y+.15,z+a*.46,.23,.042,.041,j?'88403a':trim);
   g.box(xx,y,z-1.48,.22,.19,.06,trim)
  }
 }
 g.box(x,2.85,z,.4,.14,3,c);
 if(j){g.box(x,2.82,z+.37,.74,.69,.69,c);g.box(x,3.51,z+.37,1,.12,.98,g.oak);g.disc(x,3.62,z+.37,.07,.48,.07,g.oak);g.box(x+.21,3.94,z+.37,.47,.13,.04,g.gold)}
}
function till85(key,x,z){
 const cost=8-farm.shovel;
 farmPanel('Prepare the soil','Turn the soil after each harvest before planting again.',[
  [toolName('shovel')+' · '+range86('shovel')+' · '+staminaCost(cost)+' stamina',()=>{
   if(canWork(cost))activity83('shovel',x,z,()=>{farm[key]=false;refreshRoots();farmDone('Soil prepared','Use the plot again to sow.',cost)})
  },'till85']
 ])
}
function shedFree85(x,z){return Math.abs(x)<1.98&&z>-.54&&z<2.83}

const gait85=[];
function chestnut85(){
 const w=workshop(),coat='933718',mane='321513',sock='ffdfab',leather='51211b',gold='ffac27';
 // Continuous flanks and a rising wither under the existing tack.
 w.form([[-.876,0,1.04,.048,.059],[-.815,0,1.04,.221,.227],[-.63,0,1.057,.368,.345],[-.43,0,1.084,.404,.381],[-.22,0,1.05,.387,.339],[.044,0,1.003,.373,.323],[.329,0,1.048,.371,.359],[.529,0,1.091,.4,.391],[.754,0,1.1,.31,.319],[.883,0,1.11,.145,.223]],coat,true,.92,48);
 w.form([[.851,0,.569,.203,.241],[1.096,0,.582,.369,.319],[1.31,0,.659,.33,.284],[1.536,0,.744,.249,.253],[1.721,0,.872,.209,.243],[1.914,0,.937,.193,.169]],coat,false,.88,38);
 for(let j=-4;j<=4;j++){
  const x=j*.026;
  w.form([[.362+.026*Math.cos(j),x-.054,-1.108,.004,.017],[.576,x,-1.064,.031,.061],[.826,x+.024,-1.03,.046,.07],[1.028,x+.037,-.963,.049,.073],[1.224,x,-.816,.043,.055],[1.273,x*.71,-.715,.02,.049]],j%2?mane:'49201a',false,.86,14);
  for(const s of [-1,1]){
   const z=.521+j*.056,y=1.092+.092*(j+4);
   w.form([[y-.149,s*.253,z-.029,.006,.012],[y-.093,s*.229,z-.078,.073,.059],[y+.042,s*.113,z-.114,.082,.087],[y+.119,s*.031,z-.084,.067,.09]],j%2?mane:'48201b',false,.87,16)
  }
 }
 w.form([[.735,0,1.735,.139,.128],[.892,0,1.785,.25,.249],[1.069,0,1.769,.284,.278],[1.189,0,1.695,.247,.251],[1.329,0,1.59,.211,.198,'ae4e24'],[1.46,0,1.48,.23,.182,'d58b55'],[1.567,0,1.462,.184,.149,'d58b55'],[1.614,0,1.451,.121,.091,'d58b55']],coat,true,.86,36);
 // A tapered blaze and curved leather straps follow the bridge of the nose.
 w.form([[1.568,0,1.563,.009,.008],[1.636,0,1.493,.028,.029],[1.766,0,1.355,.044,.055],[1.85,0,1.258,.056,.054],[1.946,0,1.19,.039,.033],[1.988,0,1.123,.008,.015]],sock,false,.87,24);
 for(const s of [-1,1]){
  w.solid(s*.168,1.9,.94,.155,.403,.192,coat,[[0,.61],[.35,1],[1,.15]],true);
  w.ball(s*.168,2.009,1,.079,.199,.09,'ec9267');
  w.ball(s*.228,1.699,1.134,.133,.148,.133,'fff1ce');
  w.ball(s*.25,1.704,1.161,.106,.132,.116,'241315');
  w.ball(s*.268,1.777,1.209,.037,.04,.037,'ffffff');
  w.ball(s*.112,1.473,1.593,.082,.059,.039,mane);
  w.ball(s*.223,1.5,1.354,.079,.095,.097,gold);
  w.form([[1.522,s*.222,1.35,.027,.032],[1.628,s*.249,1.242,.024,.036],[1.708,s*.277,1.054,.023,.035],[1.808,s*.27,.94,.021,.032],[1.937,s*.208,.858,.019,.028]],leather,false,.86,28);
  const rein=[];
  for(let j=0;j<=27;j++){
   const a=j/27;
   rein.push([.195+1.162*a,s*(.309+.047*Math.sin(a*4)-.052*a),1.533-.194*Math.sin(a*Math.PI)-.186*(1-a)**4,.015,.024])
  }
  w.form(rein,leather,true,.85,24);
  w.box(s*.398,.974,0,.054,.363,.736,'075869');
  w.box(s*.402,.974,0,.061,.054,.745,gold);
  w.box(s*.424,.81,.014,.051,.49,.091,leather);
  w.box(s*.426,.797,.014,.079,.052,.23,gold)
 }
 w.ball(0,1.24,0,.83,.19,.81,leather);
 for(const a of [-1,1])w.ball(0,1.28,a*.32,.67,.22,.184,leather);
 // Forelock over the blaze, bound blanket edge and hand-stitched saddle.
 for(let j=-4;j<=4;j++){
  const x=j*.033;
  w.form([[1.871+.017*Math.abs(j),x+.038,1.261-Math.abs(j)*.02,.004,.009],[1.939,x+.015,1.188,.032,.056],[1.984,x,1.095,.042,.089],[2.013,x-.018,.987,.047,.097],[2.04,x-.03,.869,.025,.048]],j%2?mane:'4f2317',false,.89,22)
 }
 for(const s of [-1,1]){
  for(let k=0;k<15;k++){
   const z=-.339+.048*k;
   w.beam(.431*s,1.071,z,.431*s,1.071,z+.029,.009,'fadd9f');
   w.beam(.431*s,1.292,z,.431*s,1.292,z+.029,.009,'ebba69')
  }
  for(const dz of [-.182,.182]){
   for(let k=0;k<4;k++){
    const a=k*Math.PI/2,b=a+Math.PI/2;
    w.beam(s*.431,1.176+.069*Math.sin(a),dz+.067*Math.cos(a),s*.431,1.176+.069*Math.sin(b),dz+.067*Math.cos(b),.016,'ffd884')
   }
  }
 }
 const r=w.finish('Chestnut');
 for(const s of [-1,1])for(const f of [-1,1]){
  const l=workshop();
  l.form([[-.945,0,.015,.075,.074,sock],[-.81,0,0,.086,.069,sock],[-.751,0,-.013*f,.078,.071,sock],[-.66,0,-.031*f,.067,.082],[-.53,0,-.029*f,.095,.089],[-.395,0,0,.108,.116],[-.184,0,.028*f,.149,.156],[.052,0,0,.143,.137]],coat,false,.87,22);

  l.ball(0,-.545,0,.193,.206,.196,'77301a');

  l.ball(0,-1,.026,.21,.159,.262,'271c22');
  const leg=l.finish('Chestnut leg');leg.parent=r;leg.position.set(s*.222,1,f*.501);gait85.push([leg,s*f])
 }
 const limbs=r.getChildMeshes();
 for(const m of limbs)refine455(m);
 refine455(r,(94016-limbs.reduce((a,m)=>a+m.getTotalIndices()/3,0))/(r.getTotalIndices()/3));
 return r
}
function pine85(w,i){
 const bark='54291b';
 w.solid(0,0,0,1.12,6,.99,bark,[[0,1],[.26,.79],[.84,.49],[1,.18]],true);
 for(let k=0;k<7;k++){
  const a=k*.898;
  w.ball(.39*Math.sin(a),-.38,.39*Math.cos(a),.43,1.15,.39,k%2?'783c20':'60361c');
  w.ball(.365*Math.sin(a),.28,.365*Math.cos(a),.118,2.33,.126,'804327')
 }
 for(let j=0;j<5;j++){
  const rad=(4.3-j*.55)*(.89+.042*(i%4)),y=2+j*1.03;
  const col=['0f4439','126050','21805b','38905b','63ae57'][j];
  w.solid(0,y,0,rad,2.84,rad,col,[[0,.69],[.1,1],[.45,.69],[1,.045]],true);
  for(let k=0;k<6;k++){
   const a=k*1.047+j*1.89+i;
   w.ball(rad*.35*Math.sin(a),y-.18+.17*Math.sin(k*9),rad*.35*Math.cos(a),rad*.385,1.03,rad*.374,col)
  }
 }
}
function region85(w,r){
 const forest=r===2;
 if(forest){
  for(let j=0;j<92;j++){
   const x=(j%2?1:-1)*(2.23+j*3.591%11),z=88+(j*7.376%24);
   if(j%3){
    for(let n=0;n<5;n++)w.ball(x+.18*Math.cos(n*4),0,z+.16*Math.sin(n*4),.19,.25+.21*Math.cos(n*5),.19,n%2?'70b647':'2c7b49')
   }else{
    w.disc(x,0,z,.107,.24,.108,'ffe5bd');w.ball(x,.2,z,.363,.19,.355,j%4?'d23713':'ed9517');
    for(const s of [-1,1])w.ball(x+s*.072,.348,z,.056,.045,.061,'fff2bc')
   }
  }
  for(const x of [-2.5,2.5]){
   for(let j=0;j<5;j++){
    const y=.92*j;
    w.box(x,y,114,1.55,.127,1.68,'5a7466');
    w.box(x,y+.22,113.217,.142,.427,.088,'4bdad2');
    w.box(x,y+.511,113.2,.426,.085,.092,'bafbd6')
   }
   for(let j=0;j<9;j++)w.ball(x+.65*Math.sin(j*2),4.89+.19*Math.cos(j),113.58,.43,.71,.46,'4b862d')
  }
  for(let j=0;j<25;j++)w.box(0,.021,89+j*.916,1.49+.25*Math.sin(j),.046,.79,j%2?'b68953':'d4ab72');
 }else{
  for(const [x,z] of portObstacles(3)){
   const s=Math.sign(x),c=z===93?'057b94':'e65032';
   for(const a of [-1,1]){
    w.box(s*9.93,0,z+a*1.99,.29,4.73,.22,c);
    w.box(s*9.51,2.85,z+a*1.28,.25,1.16,.8,'52b6ce');
    w.box(s*9.33,2.85,z+a*1.28,.13,1.16,.072,w.cream);
    w.box(s*9.33,3.39,z+a*1.28,.13,.08,.82,w.cream);
    w.flowers(s*9.35,1.04,z+a*1.51)
   }
   w.box(s*9.91,1,z,.11,1.06,3.62,'33a4bb');
   for(let j=0;j<9;j++)w.box(s*9.741,1.32,z-1.6+.4*j,.08,.06,.4,w.cream);
   for(let k=0;k<8;k++)w.box(x,4.82+k*.18,z,4.64-k*.48,.087,4.92,k%2?'cd431f':'fc7634')
  }
  for(const x of [-12,-6,5,12]){
   const z=105.74;
   for(let j=0;j<13;j++)w.disc(x+.006*j*j,j*.304,z,.47-j*.01,.34,.45-j*.01,j%2?'a35422':'c6813c');
   for(let j=0;j<9;j++){
    const a=j*.698;
    for(let n=0;n<5;n++)w.ball(x+.91+.44*n*Math.cos(a),3.82+.33*n-.128*n*n,z+.44*n*Math.sin(a),.87-.074*n,.39,.87-.074*n,j%2?'28834e':'62b334')
   }
   for(let j=0;j<3;j++)w.ball(x+.58+.29*j,3.53,z+.21,.36,.43,.39,'75401f')
  }
  for(let j=0;j<47;j++){
   const x=-13+j*.57,z=105+.46*Math.sin(j*4);
   if(Math.abs(x)>1.5)w.ball(x,.014,z,.23,.09,.207,j%2?'fd9865':'fff2cc')
  }
  for(let j=0;j<35;j++)w.box(0,.03,106+j*.22,2.72,.067,.205,j%2?'b8713c':'cc8542');
  for(const s of [-1,1])for(let j=0;j<6;j++){w.disc(s*1.48,0,106.2+j*1.47,.23,.8,.23,w.oak);w.disc(s*1.48,.69,106.2+j*1.47,.26,.07,.26,w.cream)}
 }
}

labels85();
