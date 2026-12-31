// Stable product ids. Each display reserves one item and locks its buyer's offer.
const stock21=[['turnips','Turnips',5],['eggs','Eggs',5],['milk','Milk',8],['wheat','Wheat',4],['wood','Wood',2],['wool','Wool',14],
 ...herd18.map((a,i)=>['stock18_'+i,a[3],a[6]]),...recipes20.map((a,i)=>['made20_'+i,a[0],a[4]])];
function defaults23(){
 const f={...defaults57(),...defaults48(),level21:1,sales21:0,earned21:0,shopName21:0};
 for(let i=0;i<4;i++)for(const k of ['item21','end21','quote21','asked22','done22','keepsake22','fest23','ribbon23'])f[k+'_'+i]=0;
 return f
}
// Maximum locked offer, including daily demand, category bonus, reputation and premium wait.
const maxQuote49=id=>Math.round(stock21[id-1][2]*(100+40+20+15+40)/100);
function valid23(f,t){
 if(!valid57(f)||!valid48(f,t)||!f.level21||f.level21>4||f.shopName21>2)return false;
 for(let i=0;i<4;i++){
  const id=f['item21_'+i],end=f['end21_'+i],price=f['quote21_'+i];
  if(id?(i>=f.level21||id>stock21.length||!end||end>t+180*GAME_MINUTE+1||!price||price>maxQuote49(id)):end||price)return false;
  if(f['asked22_'+i]>3||f['keepsake22_'+i]>3||f['ribbon23_'+i]>4 )return false
 }
 return true
}
const names21=['Marigold Goods','The Copper Kettle','Little Lantern'];
function market21(i){
 return demand57(i).rate
}
function shop21(){
 const l=farm.level21,c=l*30;
 const rows=Array.from({length:l},(_,i)=>{
 const id=farm['item21_'+i],time=dueIn('end21_'+i);
 return ['Shelf '+(i+1)+' · '+(id?stock21[id-1][1]+' · '+(time?time+' min':'Collect '+farm['quote21_'+i]+'c'):'List goods'),()=>id?buyer21(i):list21(i),'shelf21_'+i]
 });
 rows.push(['Shop ledger · Demand',ledger57,'ledger57']);
 if(farm.finished)rows.push(['The four seasons · Village projects',projects57,'projects57']);
 rows.push(['Change sign',()=>{farm.shopName21=(farm.shopName21+1)%3;commit20(shop21)},'sign21']);
 if(l<4)rows.push(['Shelf '+l+' → '+(l+1)+' · '+c+' coins · One more simultaneous sale',farm.coins>=c?()=>{if(farm.level21!==l||farm.coins<c)return;farm.coins-=c;farm.level21++;commit20(shop21)}:null,'expand21']);
 book82(names21[farm.shopName21],farm.sales21+' sold · '+farm.earned21+' coins earned\nToday’s demand · '+['farm staples','pasture goods','handmade goods'][(clock.read().index+day69())%3]+'\nEach four sales add 3% reputation, up to 15%.',rows,farmBook)
}
function list21(i){
 const rows=stock21.flatMap(([k,n],j)=>farm[k]?[[n+' × '+farm[k]+' · '+market21(j)+'%',()=>offer21(i,j),'list21_'+j]]:[]);
 book82('Shelf '+(i+1),rows.length?'Choose one item. Prices change each morning.':'Gather turnips, animal goods or finished crafts first.',rows,shop21,true)
}
function offer21(i,j){
 const [k,n,base]=stock21[j];
 book82(n+' · '+base+' base coins',marketNote57(j)+'\nFree stock '+farm[k]+' → '+(farm[k]-1)+' · '+held56([k])+' already reserved. Net amounts include no fees. Withdraw before pickup.',[30,90,180].map((mins,r)=>{
 const q=Math.round(base*(market21(j)+r*20)/100);
 return [['Quick','Standard','Premium'][r]+' · '+q+' coins · '+mins+' min · balance '+(farm.coins+q),()=>{
 if(!farm[k]||i>=farm.level21||farm['item21_'+i])return shop21();
 farm[k]--;farm['item21_'+i]=j+1;farm['quote21_'+i]=q;farm['end21_'+i]=dueAfter(mins);commit20(shop21)
 },'price21_'+r]
 }),()=>list21(i))
}
function buyer21(i){
 const id=farm['item21_'+i],due=farm['end21_'+i],[k,n]=stock21[id-1],left=dueIn('end21_'+i),q=farm['quote21_'+i];
 book82(n+' · '+q+' coins',left?'Reserved for '+left+' more farm minutes.':'Your customer has paid.',[[left?(farm[k]>=24?'Storage full':'Withdraw listing'):'Collect '+q+' coins',left&&farm[k]>=24?null:()=>{
 if(farm['item21_'+i]!==id||farm['end21_'+i]!==due||left&&(!dueIn('end21_'+i)||farm[k]>=24))return shop21();
 if(left)farm[k]++;else{farm.coins+=q;farm.sales21++;farm.earned21+=q}
 farm['item21_'+i]=farm['quote21_'+i]=farm['end21_'+i]=0;commit20(shop21)
 },'settle21']],shop21)
}
const stories22=[
 [['Turnips for the lantern walk','A little flour for paper paste','A scarf for the night watch'],[0,10,17],['I hung the first lamp low enough for a child to reach.','The lane used to go dark at the bend. Now I can see our door from the bridge.','Keep this little brass wick key. You’ve helped me light every window.'],'Wick key'],
 [['Eggs for the soup kitchen','A loaf for the orchard crew','Jam for the winter pantry'],[1,11,14],['My mother taught me to set an extra place.','We ate under the oldest apple tree. There was flour on every sleeve.','I saved you her handwritten recipe. The last line says to share it.'],'Recipe card'],
 [['Milk for my morning customers','Cheese for a travelling family','A bright skein for the stall'],[2,12,16],['I still keep my first coin under the counter.','The family came back to ask who made it. I told them your name.','You’ve earned this little copper bell. Ring it when the shutters open.'],'Stall bell'],
 [['Wood for the loose shutter','Planks for the schoolroom','A shelf for the village library'],[4,18,22],['I kept the old hinge. It sings in the wind.','The children carved their initials on the underside.','There’s a place for your books now. Here’s a bookmark from the last offcut.'],'Oak bookmark']
];
function friends22(){
 book82('Lantern Row · Neighbours','Meet them on the road or visit their cottage. One favour each per day. Open a name for directions.',castIds.map((id,i)=>[villagerNames[i]+' · '+where36(i)+' · '+farm['likes'+id]+'/100 · '+(farm['done22_'+i]===day69()?'Done today':farm['asked22_'+i]?'Deliver':'Request'),()=>request22(i),'friend22_'+i]),farmBook)
}
function offerTier58(i){
 const max=Math.min(2,Math.floor(farm['likes'+castIds[i]]/25)),last=farm['lastJob48_'+i]-1;
 // Leave accepted orders alone. Prefer a different stocked delivery on repeat visits.
 if(max!==last)return max;
 for(let t=max-1;t>0;t--)if(farm[stock21[stories22[i][1][t]][0]])return t;
 return 0
}
function request22(i,receipt=''){
 const [titles,ids,memories,token]=stories22[i],like='likes'+castIds[i],a='asked22_'+i,d='done22_'+i,m='keepsake22_'+i,
 step=farm[a]?farm[a]-1:offerTier58(i),[k,n,price]=stock21[ids[step]],
 here=present36(i),again=()=>request22(i),rows=[],reward=price+8+step*4;
 if(!indoors&&!farm.region){
  if(available36(i))rows.push(['Follow '+villagerNames[i]+' · '+where36(i),()=>track82(castIds[i]),'track36']);
  rows.push(['Find cottage · Lantern Row',()=>track82(townBase+i),'home36'])
 }
 const today=day69(),canStart=()=>today===day69()&&!farm[a]&&farm[d]!==today;
 if(canStart()&&here&&farm['lastJob48_'+i]!==4){
  const [title,hint,labels,order]=jobs58[i];
  rows.push([title+' · no items · up to +8 friendship',()=>{
   if(!canStart()||!present36(i))return again();
   pattern(title,hint,labels,order,()=>{
    if(!canStart()||!present36(i))return again();
    const boost=Math.min(8,100-farm[like]);
    farm[like]+=boost;farm[d]=today;farm['lastJob48_'+i]=4;
    commit20(()=>request22(i,'Working together · +'+boost+' friendship'))
   })
  },'join58'])
 }
 if(farm[d]!==today)rows.push(!farm[a]?['Accept request',()=>{if(!canStart())return;farm[a]=step+1;commit20(again)},'accept22']:
 [!here?'Visit '+villagerNames[i]+'’s cottage':!farm[k]?'Bring '+n:'Deliver · +'+reward+' coins and +'+Math.min(10,100-farm[like])+' friendship',here&&farm[k]?()=>{
 if(!present36(i)||today!==day69()||farm[d]===today||farm[a]!==step+1||!farm[k])return again();
 const boost=Math.min(10,100-farm[like]);
 farm[k]--;farm[like]+=boost;farm.coins+=reward;farm[d]=day69();farm['lastJob48_'+i]=farm[a];farm[a]=0;commit20(()=>request22(i,'Delivered '+n+' · +'+reward+' coins · +'+boost+' friendship'))
 }:null,'deliver22']);
 if(!farm[a]&&step&&farm[d]!==day69())rows.push(['Take a smaller job · '+stock21[ids[0]][1],()=>{if(!canStart())return;farm[a]=1;commit20(again)},'small22']);
 if(farm[a])rows.push(['Release request',()=>{farm[a]=0;commit20(again)},'cancel22']);
 rows.push(...choices48(i));
 const level=farm[m],threshold=[25,50,75][level];
 if(level<3)rows.push(['Share a memory · '+threshold+' friendship',here&&farm[like]>=threshold?()=>{if(farm[m]!==level||!present36(i)||farm[like]<threshold)return;farm[m]++;commit20(again)}:null,'memory22']);
 if(level)rows.push(['Read memories',()=>book82(villagerNames[i],memories.slice(0,level).join('\n\n'),[],again),'read22']);
 book82(villagerNames[i]+' · '+farm[like]+'/100',(receipt?receipt+'\n':'')+greet36(i)+'\n'+where36(i)+' · '+(farm[d]===day69()?'Thank you. Come back tomorrow!':titles[step]+'\nBring one '+n+' · '+farm[k]+' stored')+'\n'+(level?memories[level-1]:'Visit at 25 friendship for a personal story.')+(level===3?'\nKeepsake · '+token:''),rows,friends22)
}
const fairs23=[
 ['Blossom Parade','Rose','Daisy','Iris','ec7191','Pip gathers the last petals in his hat. The whole lane smells of spring.'],
 ['Sunlit Regatta','Oar','Sail','Bell','16acae','Elias waves from the jetty as paper boats drift under the bridge.'],
 ['Orchard Feast','Apple','Pear','Plum','e77631','Martha sets out the last pie. Someone has cut it into sixteen tiny slices.'],
 ['Snowlight Choir','Low','Middle','High','709bde','Rowan hums the final note. For a moment even the snow seems still.']
];
const fairDay23=()=>clock.read().day===1||clock.read().day%7===0;
function board23(){
 book82('Lantern Row','Visit the shop or join your neighbours.',[...(fairDay23()?[[fairs23[clock.read().index][0],festival23,'fairBoard23']]:[]),[dayEvent()[0],localEvent,'dailyBoard23'],[names21[farm.shopName21],shop21,'marketBoard21'],['Neighbour requests',friends22,'requestBoard22']],farmBook)
}
function festival23(){
 const {index:i,day,season}=clock.read(),[title,,,,,story]=fairs23[i],at=!indoors&&!farm.region&&Math.hypot(player.position.x-4,player.position.z-23)<3;
 const won=farm['fest23_'+i]===day69(),open=fairDay23(),rows=[];
 if(open&&!won)rows.push([at?'Join the challenge':'Go to the Lantern Row board',at?()=>start38(i):null,'join23']);
 if(open&&at)rows.push(['Regular village activity',localEvent,'daily23']);
 rows.push(['Village project · '+greens59[i][1],()=>greenBook59(i),'project59']);
 rows.push(['Ribbon album',()=>book82('Village ribbons',fairs23.map(([n],j)=>n+' · '+farm['ribbon23_'+j]+'/4').join('\n')+'\n\nEarn four ribbons per season to complete the collection.',[],festival23),'album23']);
 book82(title,season+' '+day+' · Days 1, 7, 14, 21 and 28\n'+(won?fairStory59(i)+'\nToday’s prize collected.':open?'Meet at Lantern Row, north of the pond. Win 25 coins and a seasonal ribbon.':'Next celebration · '+season+' '+(Math.ceil(day/7)*7)),rows,farmBook)
}
// Decorative arches leave the existing board interaction and walking lanes clear.
let green23,style23='';
function draw23(){
 const i=clock.read().index,style=[farm.green59,farm.finished,farm.ribbon,farm.gift,farm.route,farm.dedication].join('/')+'-'+i+'-'+farm.level21+'-'+farm.shopName21+'-'+fairDay23()+'-'+farm['ribbon23_'+i];
 if(style!==style23){
 style23=style;green23?.dispose();
 const w=workshop(),{box,ball,disc,timber,cream,gold}=w,c=fairs23[i][4];
 if(fairDay23()){
 festivalArt59(w,i);
 for(const s of [-1,1]){
 const x=4+s*2.35;disc(x,0,24.7,.13,3.3,.13,timber);ball(x,3.2,24.7,.28,.31,.28,gold);
 for(let k=0;k<3;k++)ball(x+.24*(k-1),2.35+.18*(k%2),24.7,.34,.4,.34,k%2?cream:c);
 w.flowers(x,0,24.7)
 }
 for(let j=-10;j<=10;j++){
 const h=2.87+.032*Math.abs(j);
 box(4+j*.22,h,24.7,.24,.04,.04,timber);
 w.solid(4+j*.22,h-.3,24.7,.2,.3,.04,j%2?cream:c,[[0,.05],[1,1]])
 }
 }
 const x=4,z=23,col=[w.pine,w.red,w.blue][farm.shopName21];
 for(const s of [-1,1])box(x+s*.82,0,z+.38,.08,2.1,.08,timber);
 for(let j=-5;j<=5;j++)box(x+j*.18,2.1,z,.181,.14,1.13,j%2?cream:col);
 for(let j=0;j<farm.level21;j++)ball(3.46+j*.36,1.84,z-.52,.16,.23,.16,gold);
 for(let j=0;j<farm['ribbon23_'+i];j++)ball(3.46+j*.36,2.27,z,.21,.22,.17,c);
 green23=w.finish('Lantern Row · Market canopy')
 }
 green23.setEnabled(!indoors&&!farm.region)
}
