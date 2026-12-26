// Append-only lists. Times are elapsed farm milliseconds, independent of season rollover.
const herd18=[
 ['Goat','Bramble','Pepper','goat milk',42,150,12,'Curious','c8874b'],
 ['Duck','Puddle','Quill','duck eggs',28,100,8,'Restless','217763'],
 ['Rabbit','Cloverleaf','Mochi','angora',36,180,14,'Shy','dec7b8'],
 ['Alpaca','Cloud','Maple','fleece',64,240,21,'Gentle','f5dfae']
];
const decor19=[
 ['Reading chair',12,2],['Flower stand',8,1],['Writing table',18,3],['Garden arch',22,4],['Rose fence',10,2],['Stone path',5,0],['Garden bench',16,3]
];
const sites19=[[-2.47,1.27],[-1.22,-.69],[1.14,.69],...Array.from({length:12},(_,i)=>[10.6+i%4*1.5,25.65+Math.floor(i/4)*1.55])];
const recipes20=[
 ['Flour',0,{wheat:2},45,12],['Bread',1,{Flour:1,eggs:1},60,25,28],
 ['Cheese',2,{milk:2},120,24],['Aged cheese',3,{Cheese:1},360,42],
 ['Strawberry jam',1,{Strawberries:3},90,30,24],['Tomato sauce',1,{Tomatoes:3},75,33],
 ['Yarn',4,{wool:1},80,21],['Scarf',4,{Yarn:1,angora:1},140,55],
 ['Planks',5,{wood:2},40,7],['Chèvre',2,{'goat milk':2},100,36],
 ['Quiche',1,{Flour:1,'duck eggs':1,'Tomato sauce':1},110,75,70],
 ['Blanket',4,{fleece:2,Yarn:1},180,93],['Bookshelf',5,{Planks:3},120,39]
];
const machines20=['Mill','Oven','Press','Cellar','Loom','Sawbench'];
function defaults20(){
 const f={trick18:0,house19:1,paint19:0,wood19:0};
 herd18.forEach((a,i)=>{for(const k of ['born','pet','name','due','stock','bond'])f[k+'18_'+i]=0});
 livestock.forEach((a,i)=>f['friend18_'+i]=0);
 sites19.forEach((a,i)=>f['site19_'+i]=0);
 recipes20.forEach((a,i)=>f['made20_'+i]=0);
 machines20.forEach((a,i)=>{f['job20_'+i]=0;f['end20_'+i]=0;f['built20_'+i]=i===0});
 return f
}
function valid20(f,t){
 return f.house19>=1&&f.house19<=5&&f.paint19<4&&f.wood19<3&&
 livestock.every((a,i)=>f['friend18_'+i]<=5)&&
 herd18.every((a,i)=>f['name18_'+i]<2&&f['bond18_'+i]<=5&&f['stock18_'+i]<=24&&f['due18_'+i]<=t+a[5]*GAME_MINUTE+1&&(!f['due18_'+i]||f['born18_'+i]))&&
 sites19.every((a,i)=>{const v=f['site19_'+i];return !v||(i<3?v<=12:v>12&&v<=28)})&&
 recipes20.every((a,i)=>f['made20_'+i]<=24)&&machines20.every((a,i)=>{
 const j=f['job20_'+i],end=f['end20_'+i];
 return j?f['built20_'+i]&&recipes20[j-1]?.[1]===i&&end>0&&end<=t+360*GAME_MINUTE+1:!end})
}
function commit20(page){refreshFarm();save();page()}
function pasture18(){
 book82('Friends on Four Legs','East pasture · South of the barn\n'+livestock.map(([n],i)=>n+' '+farm['friend18_'+i]+'/5').join('  ·  ')+'\nCollect five times to earn an extra item each cycle.',[...herd18.map((a,i)=>[a[0]+' · '+(farm['born18_'+i]?a[1+farm['name18_'+i]]:a[4]+' coins'),()=>animal18(i),'animal18_'+i]),['Practise spin & paw · +3 daily bond',!indoors&&!farm.stay&&!farm.region?()=>{
 if(farm.trick18!==day69()){
 farm.trick18=day69();for(const i of [0,1])farm[bondKey(i)]=Math.min(100,farm[bondKey(i)]+3)
 }
 companions.forEach(d=>{d.joy=2;d.trick18=2;d.start18=d.root.rotation.y});save()
 }:null,'trick18']],farmBook)
}
function animal18(i){
 const [kind,n,m,item,cost,time,price,trait]=herd18[i],key=k=>k+'18_'+i,
 born=key('born'),bond=key('bond'),stock=key('stock'),due=key('due'),pet=key('pet'),name=key('name'),
 age=day69()-farm[born],adult=age>=1,count=farm[bond]>=4?2:1;
 const act=fn=>()=>{fn();commit20(()=>animal18(i))},buttons=[];
 if(!farm[born])buttons.push(['Adopt · '+cost+' coins',farm.coins>=cost?act(()=>{farm.coins-=cost;farm[born]=day69()}):null,'adopt18']);
 else{
 buttons.push(['Call me '+(farm[name]?n:m),act(()=>farm[name]=1-farm[name]),'name18'],
 [farm[pet]===day69()?'Already brushed':'Brush · +1 bond',farm[pet]!==day69()?act(()=>{farm[pet]=day69();farm[bond]=Math.min(5,farm[bond]+1)}):null,'pet18']);
 if(adult)buttons.push([!farm[due]?'Feed & water · '+time+' min':dueIn(due)?dueIn(due)+' min left':farm[stock]+count>24?'Storage full':'Collect × '+count,!farm[due]?act(()=>farm[due]=dueAfter(time)):!dueIn(due)&&farm[stock]+count<=24?act(()=>{farm[due]=0;farm[stock]+=count}):null,'feed18']);
 buttons.push(['Sell one · '+price+' coins',farm[stock]?act(()=>{farm[stock]--;farm.coins+=price}):null,'sell18'])
 }
 book82(kind+' · '+(farm[name]?m:n),trait+' · '+item+' '+farm[stock]+'/24\n'+(farm[born]?(adult?'Adult':'Young · grows tomorrow')+' · Bond '+farm[bond]+'/5':'Raise from young to adult in one day.')+'\nBrush daily for double produce at bond 4.',buttons,pasture18)
}
const flock18=[];
function model18(i){
 const w=workshop(),{ball,disc,cream,oak,ink,gold}=w,c=herd18[i][8],duck=i===1,bun=i===2,neck=i===3,y=neck?1.14:duck?.5:bun?.46:.74;
 ball(0,.17,0,.56,.52,.78,duck?'b6a99a':c);
 if(neck)disc(0,.45,.27,.32,.8,.32,c);
 if(neck)for(let j=0;j<9;j++)ball(.18*Math.sin(j*2.1),.37,.3*Math.cos(j*2.1),.29,.33,.29,c);
 ball(0,.36,-.4,.21,.22,.23,cream);
 ball(0,y-.2,.35,.46,.45,.47,c);
 ball(0,y-.15,.55,duck?.32:.29,duck?.1:.2,.23,duck?gold:cream);
 if(!duck)ball(0,y-.06,.658,.09,.055,.04,bun?'db807a':ink);
 for(const s of [-1,1]){
  ball(s*.133,y+.014,.527,.083,.103,.067,ink);
  ball(s*.132,y+.07,.558,.026,.029,.023,cream);
  if(duck)ball(s*.25,.27,0,.16,.29,.53,'795a49');
  else{
   ball(s*.169,y+.13,.31,.14,bun?.44:.22,.109,c);
   ball(s*.169,y+.156,.346,.084,bun?.35:.13,.06,'edaa98');
   if(!i)w.solid(s*.09,y+.19,.29,.085,.18,.08,oak,[[0,1],[1,.2]],true)
  }
  for(const z of duck?[0]:[-.22,.22]){
   disc(s*.15,.04,z,.114,.26,.117,c);ball(s*.15,0,z+.032,.15,.105,duck?.25:.16,duck?gold:bun?cream:ink)
  }
 }
 disc(0,y-.22,.31,.39,.066,.39,'b34936');ball(0,y-.259,.51,.085,.09,.08,gold);
 return w.finish('Pasture · '+herd18[i][0])
}
function tick18(){
 const t=clock.elapsed/1000,h=clock.read().minute,rest=h<360||h>=1200;
 herd18.forEach((a,i)=>{
 const born=farm['born18_'+i],on=born&&!indoors&&!farm.region;
 if(!flock18[i]&&!on)return;
 const mesh=flock18[i]??=model18(i);mesh.setEnabled(!!on);if(!on)return;
 const u=t*[.45,.8,.64,.3][i]+i,r=rest||rainy(weather()),size=day69()>born?1:.71;
 mesh.position.set(12.4+i*1.86+(r?0:.62*Math.sin(u)),i===2&&!r?.14*Math.abs(Math.sin(u*4)):0,r?19:17.5+.72*Math.cos(u));
 mesh.rotation.z=r?0:.05*Math.sin(u*8);mesh.rotation.y=r?Math.PI:Math.PI/2+u;mesh.rotation.x=rest?.22:farm['due18_'+i]?.15+.15*Math.sin(t*4):0;
 mesh.scaling.set(size,size*(rest?.68:1+.024*Math.sin(t*3)),size)
 })
}
function close18(){
 return flock18.findIndex(m=>m?.isEnabled()&&Math.hypot(m.position.x-player.position.x,m.position.z-player.position.z)<1.42)
}
const places19=['Reading nook','Bedside','Desk corner',...sites19.slice(3).map((_,i)=>'Garden '+String.fromCharCode(65+Math.floor(i/4))+(i%4+1))];
const builds19=['','Hearth','Cottage finishes','Workshop · free sawbench','Textiles · free loom','Estate · free ageing cellar'];
function home19(){
 const l=farm.house19,c=l*25,w=l*2;
 const buttons=[];
 if(l<5)buttons.push(['Upgrade · '+c+' coins + '+w+' wood',farm.coins>=c&&farm.wood>=w?()=>{
 farm.coins-=c;farm.wood-=w;farm.house19++;if(l>1)farm['built20_'+[0,0,5,4,3][l]]=true;commit20(home19)
 }:null,'upgrade19']);
 if(l>=2)buttons.push(['Walls · '+['Honey','Mint','Rose','Sky'][farm.paint19],()=>{farm.paint19=(farm.paint19+1)%4;commit20(home19)},'paint19'],
 ['Floor · '+['Oak','Walnut','Birch'][farm.wood19],()=>{farm.wood19=(farm.wood19+1)%3;commit20(home19)},'floor19'],
 ['Furnish cottage',()=>plan19(false),'room19']);
 buttons.push(['Landscape garden',()=>plan19(true),'garden19'],['Made by Hand',craft20,'craft19']);
 book82('Home Sweet Home · '+l+'/5',builds19[l]+' · '+farm.wood+' wood\n'+(l<5?'Next · '+builds19[l+1]:'All upgrades complete')+'\nGarden rows start behind the greenhouse, west to east.',buttons,farmBook)
}
const piece19=v=>v?decor19[(v-1)>>2][0]:'Empty';
function plan19(out){
 book82(out?'Garden · A to C from south':'Cottage layout','Choose a spot to preview, rotate or move a piece.',places19.flatMap((n,i)=>(i>=3)===out?[[n+' · '+piece19(farm['site19_'+i]),()=>choose19(i),'spot19_'+i]]:[]),home19,true)
}
function choose19(i,v=farm['site19_'+i]){
 const key='site19_'+i,old=farm[key],out=i>=3,back=()=>plan19(out);
 if(!v)return book82(places19[i],'Choose a design · '+farm.wood+' wood',decor19.flatMap(([n,c,w],j)=>(j>=3)===out?[[n+' · '+c+'c + '+w+' wood',()=>choose19(i,j*4+1),'design19_'+j]]:[]),back);
 const [n,c,w]=decor19[(v-1)>>2],buttons=[],clear=j=>!solid19(j,v,player.position.x,player.position.z);
 if(old){
 buttons.push(['Move to…',()=>book82('Move '+n,'Empty spots only',places19.flatMap((s,j)=>(j>=3)===out&&!farm['site19_'+j]?[[s,clear(j)?()=>{farm[key]=0;farm['site19_'+j]=v;commit20(back)}:null,'move19_'+j]]:[]),()=>choose19(i,v),true),'move19'],
 ['Dismantle · recover materials',farm.wood+w<=24?()=>{farm[key]=0;farm.wood+=w;farm.coins+=c;commit20(back)}:null,'remove19'])
 }
 buttons.push(['Rotate 90°',()=>choose19(i,1+((v-1)&~3)+v%4),'rotate19'],
 [!clear(i)?'Step away first':old?'Save direction':'Build · '+c+'c + '+w+' wood',clear(i)&&(old||farm.coins>=c&&farm.wood>=w)?()=>{if(!old){farm.coins-=c;farm.wood-=w}farm[key]=v;commit20(back)}:null,'build19']);
 book82(places19[i]+' · '+n,'Preview · Facing '+['north','east','south','west'][(v-1)%4]+'\nBack cancels changes. Dismantling needs wood storage.',buttons,back);
 const el=by('counter'),pic=document.createElement('div');
 pic.style.cssText='text-align:center;font-size:30px;line-height:42px';pic.textContent=['🪑','🪴','🖋','🌿','🌹','🪨','🪑'][(v-1)>>2]+' '+['↑','→','↓','←'][(v-1)%4];el.insertBefore(pic,el.querySelector('.pages82'))
}
function solid19(i,v,x,z){
 return v&&!(v>=21&&v<=24)&&!(v>=13&&v<=16)&&!farm.region&&!farm.home&&!farm.shop&&!farm.shed85&&!!indoors===(i<3)&&Math.hypot(x-sites19[i][0],z-sites19[i][1])<.72
}
function furnishing19(j){
 const w=workshop(),{box,ball,oak,edge,timber,cream,pine,red}=w;
 if(j<3||j===6){
 const a=j===6?.54:.31,h=j===0||j===6?.4:.68;
 w.legs(0,0,a-.07,.21,h);box(0,h,0,a*2,.1,.59,edge);
 if(j===1)w.flowers(0,h+.1,0);
 else if(j===2){box(0,h+.11,0,.39,.035,.27,cream);w.pot(.24,h+.1,-.12,pine)}
 else{box(0,h+.1,0,a*2,.09,.56,pine);for(let k=0;k<3;k++)box(0,h+.24+k*.135,-.26,a*2,.12,.08,oak)}
 }else if(j===5){
 for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++)box(k*.48,.008,l*.48,.46,.04,.46,['cca982','c09a79','ecd1a1'][Math.abs(k+l)%3])
 }else{
 const h=j===3?2.1:.7;
 for(const s of [-1,1]){box(s*.63,0,0,.14,h,.14,timber);box(s*.63,h,0,.19,.11,.19,edge)}
 for(let k=0;k<2;k++)box(0,h-.14-k*.23,0,1.47,.094,.09,oak);
 for(let k=-5;k<=5;k++){ball(k*.13,h-.05,.06,.26,.21,.22,pine);ball(k*.13,h+.01,.15,.11,.12,.12,k%2?red:cream)}
 }
 return w.finish(decor19[j][0])
}
const built19=[];
function draw19(){
 sites19.forEach(([x,z],i)=>{
 const v=farm['site19_'+i];
 if(built19[i]?.v===v)return;
 built19[i]?.mesh?.dispose();const row=built19[i]={v};if(!v)return;
 const m=row.mesh=furnishing19((v-1)>>2);m.position.set(x,0,z);m.rotation.y=(v-1)%4*Math.PI/2;
 if(i<3)m.layerMask=0x10000000
 });
 const v=farm.paint19*3+farm.wood19;
 if(built19.style!==v){
 built19.skin?.dispose();built19.style=v;
 const w=workshop();
 if(farm.paint19)w.box(0,1.11,-3.143,9.04,2.76,.038,['','a0d6ba','eda8a4','97c9dd'][farm.paint19]);
 if(farm.wood19)for(let i=0;i<22;i++)w.box(0,.001,-3.15+i*.3,9.1,.004,.296,(farm.wood19===1?['754737','84543d']:['ebc288','dfaf73'])[i%2]);
 if(v){built19.skin=w.finish('Cottage finishes');built19.skin.layerMask=0x10000000}
 }
 built19.skin?.setEnabled(!!indoors&&!farm.home);
 built19.forEach(({mesh},i)=>mesh?.setEnabled(i<3?!!indoors&&!farm.home&&!farm.shop&&!farm.shed85:!farm.region&&!indoors))
}
function bins20(n){
 const crop=crops17.findIndex(a=>a?.[0]===n),animal=herd18.findIndex(a=>a[3]===n),made=recipes20.findIndex(a=>a[0]===n);
 return crop>0?grades17.map((_,g)=>'crate17_'+crop+'_'+g):[animal>=0?'stock18_'+animal:made>=0?'made20_'+made:n]
}
function craft20(){
 book82('Made by Hand','One batch per station · timers run during farm time.\nSeasonal recipes use the lowest grade first.',[...machines20.map((n,i)=>{
 const j=farm['job20_'+i],min=dueIn('end20_'+i);
 return [n+' · '+(!farm['built20_'+i]?'Build':j?min?min+' min':'Ready':'Idle'),()=>station20(i),'station20_'+i]
 }),['Finished goods · eat or sell',shelf20,'shelf20']],farmBook,true)
}
function station20(i,returnPage=craft20){
 const k='job20_'+i,end='end20_'+i,built='built20_'+i,j=farm[k],buttons=[],again=()=>station20(i,returnPage);
 if(!farm[built])buttons.push(['Build · 20 coins + 3 wood',farm.wood>=3&&farm.coins>=20?()=>{farm.wood-=3;farm.coins-=20;farm[built]=true;commit20(again)}:null,'build20']);
 else if(j){
 const key='made20_'+(j-1);
 buttons.push([recipes20[j-1][0]+' · '+(dueIn(end)?dueIn(end)+' min':farm[key]>=24?'Storage full':'Collect'),!dueIn(end)&&farm[key]<24?()=>{farm[key]++;farm[k]=farm[end]=0;commit20(again)}:null,'collect20'])
 }else recipes20.forEach(([n,s,items,min,price],r)=>{
 if(s!==i)return;
 let ok=true;
 const bill=Object.entries(items).map(([item,q])=>{
 const keys=bins20(item),have=keys.reduce((sum,key)=>sum+farm[key],0);
 if(have<q)ok=false;
 return item+' '+have+'/'+q
 });
 buttons.push([n+' · '+min+' min · '+price+'c — '+bill.join(', '),ok?()=>{
 start25(r);commit20(again)
 }:null,'make20_'+r])
 });
 if(farm[built]&&farm.hub24)buttons.push([farm['repeat24_'+i]?'Queued × '+farm['repeat24_'+i]+' · '+status25(i):'Repeat batches',()=>queue25(i),'repeat25']);
 book82(machines20[i],!farm[built]?'Build this station once. You have '+farm.wood+' wood.':j?'Auto-packing uses one charge when enabled. Otherwise collect here.':'Start a batch · ingredients shown as owned / needed.',buttons,returnPage)
}
function shelf20(){
 const buttons=[];
 recipes20.forEach(([n,,,min,c,e],r)=>{
 const key='made20_'+r;if(!farm[key])return;
 buttons.push([n+' × '+farm[key]+' · Sell one +'+c,()=>{farm[key]--;farm.coins+=c;commit20(shelf20)},'sell20_'+r]);
 if(e)buttons.push(['Eat '+n+' · +'+e,energy<capacity86()?()=>{farm[key]--;energy=Math.min(capacity86(),energy+e);commit20(shelf20)}:null,'eat20_'+r])
 });
 book82('Finished goods',buttons.length?'Up to 24 of each item.':'Collect a finished batch from a station first.',buttons,craft20)
}

