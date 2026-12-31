// Append after the original 13 goods and six stations, before shop product IDs are built.
machines20.push('Preserving kettle','Soup pot','Tailor','Joinery');
recipes20.push(
 ['Pickled cucumber',6,{Cucumber:2,Garlic:1},95,42],
 ['Melon jelly',6,{Watermelon:2},100,48,35],
 ['Chilli relish',6,{Chillies:2,'Tomato sauce':1},85,64],
 ['Sunflower oil',6,{Sunflowers:2},60,31],
 ['Spring chowder',7,{Peas:2,Cauliflower:1,milk:1},65,46,42],
 ['Corn potage',7,{Sweetcorn:2,milk:1},75,44,46],
 ['Harvest stew',7,{Pumpkins:1,Mushrooms:2,'Sweet potatoes':1},90,58,60],
 ['Winter broth',7,{Leeks:1,Kale:2,'Winter radishes':2},55,42,38],
 ['Garden apron',8,{Yarn:2,Tulips:1},120,72],
 ['Fleece coat',8,{Blanket:1,angora:1},165,149],
 ['Embroidered cap',8,{Yarn:1,fleece:1},100,64],
 ['Picnic cloth',8,{Yarn:2,Spinach:1},85,70],
 ['Serving tray',9,{Planks:2},75,24],
 ['Polished chest',9,{Planks:4,'Sunflower oil':1},160,94],
 ['Picnic hamper',9,{'Picnic cloth':1,Bread:1,'Strawberry jam':1},180,172],
 ['Spinning wheel',9,{Planks:3,Yarn:1},130,71]
);
const tasks24=['Water growing fields','Gather ripe crops','Feed all adopted adults','Collect all adopted produce','Pack finished crafts'];
function defaults25(){
 const f={hub24:false,pause24:false,fuel24:0,actions24:0};
 tasks24.forEach((_,i)=>f['task24_'+i]=false);
 machines20.forEach((_,i)=>{
  f['repeat24_'+i]=f['recipe24_'+i]=0;
  if(i>=6){f['built20_'+i]=false;f['end20_'+i]=f['job20_'+i]=0}
 });
 for(let i=13;i<recipes20.length;i++)f['made20_'+i]=0;
 return f
}
function valid25(f){
 return f.fuel24<=100&&machines20.every((_,i)=>{
 const count=f['repeat24_'+i],id=f['recipe24_'+i];
 return count?count<=5&&f.hub24&&f['built20_'+i]&&recipes20[id-1]?.[1]===i:!id
 })
}
// Reserve nothing until a batch starts. Build a complete debit plan before spending.
function plan25(r){
 const costs=[];
 for(let [item,q] of Object.entries(recipes20[r][2])){
  for(const key of bins20(item)){
   const use=Math.min(q,farm[key]);if(use)costs.push([key,use]);q-=use
  }
  if(q)return null
 }
 return costs
}
const full49=r=>farm['made20_'+r]>=24;
function start25(r,manual=false){
 const [,i,,min]=recipes20[r],plan=plan25(r);
 if(!plan||full49(r)||farm['job20_'+i]||!farm['built20_'+i])return false;
 for(const [key,use] of plan)farm[key]-=use;
 farm['job20_'+i]=r+1;farm['end20_'+i]=dueAfter(min);if(manual)machine55(i);return true
}
function queue25(i){
 const left='repeat24_'+i,id='recipe24_'+i,back=()=>station20(i),rows=[];
 if(farm[left]){
 const r=farm[id]-1;
 rows.push(['Cancel remaining batches',()=>{farm[left]=farm[id]=0;commit20(back)},'cancel25']);
 book82(recipes20[r][0]+' × '+farm[left],status25(i)+'\nCancelling leaves an active batch intact.',rows,back);return
 }
 recipes20.forEach(([n,s,items],r)=>{
 if(s!==i)return;
 rows.push([n,()=>book82(n,Object.entries(items).map(([k,q])=>q+' × '+k).join(' · ')+' per batch\nEach start and collection uses one charge.',[1,3,5].map(q=>['Queue '+q,()=>{
 farm[id]=r+1;farm[left]=q;farm['task24_4']=true;commit20(back)
 },'batch25_'+q]),()=>queue25(i)),'queue25_'+r])
 });
 book82('Repeat · '+machines20[i],'Queueing enables packing at all stations. Ingredients are taken only when work starts.',rows,back)
}
function status25(i){
 if(!farm.fuel24)return 'Out of charge';
 if(farm.pause24)return 'Paused';
 const j=farm['job20_'+i];
 if(j)return dueIn('end20_'+i)?'Working':farm['made20_'+(j-1)]>=24?'Storage full':farm.task24_4?'Ready':'Collect by hand';
 const r=farm['recipe24_'+i]-1;
 if(full49(r))return 'Storage full';
 return plan25(r)?'Ready to start':'Waiting for ingredients'
}
function hub24(){
 const rows=[],again=fn=>()=>{fn();commit20(hub24)};
 if(!farm.hub24)rows.push(['Build · 40 coins + 4 wood',farm.coins>=40&&farm.wood>=4?again(()=>{farm.coins-=40;farm.wood-=4;farm.hub24=true;farm.fuel24=20}):null,'build24']);
 else{
 rows.push([farm.pause24?'Resume all':'Pause all',again(()=>farm.pause24=!farm.pause24),'pause24'],
 ['Add 10 charges · 1 wood',farm.wood&&farm.fuel24<=90?again(()=>{farm.wood--;farm.fuel24+=10}):null,'fuel24']);
 rows.push(['Livestock routines',herd26,'herd26']);
 tasks24.forEach((n,i)=>rows.push([((i===2||i===3)&&(farm[i===2?'care26':'pack26']&120)&&!farm['task24_'+i]?'SOME · ':farm['task24_'+i]?'ON · ':'OFF · ')+n,again(()=>{
 const on=farm['task24_'+i]=!farm['task24_'+i];
 if(i===2||i===3){const key=i===2?'care26':'pack26';farm[key]=(farm[key]&7)|(on?120:0)}
 }),'task24_'+i]));
 machines20.forEach((n,i)=>{if(farm['repeat24_'+i])rows.push([n+' · '+status25(i),()=>queue25(i),'line24_'+i])});
 rows.push(['Crafting stations',craft20,'stations24'])
 }
 const waiting=plots83.filter(s=>{const i=farm['crop17'+s];return i&&!dueIn('grainTime'+s)&&farm['crate17_'+i+'_'+grade17(s)]+crops17[i][4]>24}).length;
 const full=report27().filter(r=>r.area==='Animals'&&r.kind==='blocked').length;
 book82('Farm automation',farm.hub24?(farm.pause24?'Paused':farm.fuel24?'Running':'Out of charge')+' · '+farm.fuel24+'/100 charges · '+farm.actions24+' jobs\n'+power56()+'\nOne charge per action during play. Use Livestock routines for individual settings.\nStorage blocked · '+waiting+' fields, '+full+' animals.':'Build a controller with 20 charges. Choose each task separately. Full crates and missing ingredients cost nothing.\nWood stored · '+farm.wood,rows,farmBook)
}
let next24=0;
function tick24(){
 if(!playing||screen!=='play'||suspended||blocked||!farm.hub24||farm.pause24||!farm.fuel24||activityNow83||!by('bubble').hidden||performance.now()<next24)return;
 next24=performance.now()+1000;
 const before=farm.fuel24,spend=()=>{farm.fuel24--;farm.actions24++;count27("spent27")};
 for(const s of plots83){
  const i=farm['crop17'+s],k='grainTime'+s,w='wateredGrain'+s;
  if(!i||!farm.fuel24)continue;
  if(dueIn(k)){
   if(farm.task24_0&&!farm[w]){farm[w]=true;farm[k]=Math.max(Math.ceil(clock.elapsed),farm[k]-water17(s)*GAME_MINUTE);spend()}
  }else if(farm.task24_1&&farm['crate17_'+i+'_'+grade17(s)]+crops17[i][4]<=24){reapBed17(s);spend()}
 }
 barn26(spend);
 machines20.forEach((_,i)=>{
  const k='job20_'+i,end='end20_'+i,left='repeat24_'+i,id='recipe24_'+i,stock='made20_'+(farm[k]-1);
  if(farm.fuel24&&farm.task24_4&&farm[k]&&!dueIn(end)&&farm[stock]<24){farm[stock]++;count27("packed27");farm[k]=farm[end]=0;spend()}
  if(farm.fuel24&&farm[left]&&!farm[k]&&start25(farm[id]-1)){
   if(!--farm[left])farm[id]=0;spend()
  }
 });
 if(before!==farm.fuel24){refreshFarm();save();if(!farm.fuel24)hintLife('Automation needs wood · F')}
}
