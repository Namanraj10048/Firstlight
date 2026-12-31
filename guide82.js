// Project indices match the saved projects mask. Bit 4 is retired.
const plans82=[
 [7,'Wild seeds','Visit the greenhouse behind the apple tree. Go inside and collect one wild seed daily at the worktable. It boosts the next harvest. The greenhouse also improves crop quality.','berriesDay'],
 [6,'Apple · +25 stamina','Pick an apple at the tree between the extra field and the barn. The apple restores up to 25 stamina once a day.','fruitDay'],
 [8,'2 milk per day','Walk past the apple tree to the barn on the east side of Lantern Row. Go inside and press E at the worktable to collect two milk. Keep two storage spaces free.','swingDay'],
 [null,'Automatic watering','Watering starts automatically for growing crops. Check the plots for ripe crops and harvest with E. This upgrade needs no collection.'],
 null,
 [null,'Ride on land','Stand outdoors on dry land. Press H to call your horse and H again to dismount. You can also use F to call it.'],
 [10,'Sail on the pond','Go to the bank of Lantern Pond. Press E and choose the boat. Move back onto the bank to leave the water.'],
 [9,'Grow wheat','Beside the noticeboard. Dig with a shovel, tap the soil to sow, water and harvest at gold. Dig again after harvest.']
];
const order82=[2,7,1,0,3,5,6];
function book82(title,body,choices,back,grid=false){
 farmPanel(title,body,choices,back);
 const el=by('counter');el.scrollTop=0;
 const group=document.createElement('div');group.className=grid?'pages82 grid82':'pages82';
 const end=el.lastElementChild;
 for(const b of el.querySelectorAll('button'))if(b!==end)group.append(b);
 end.before(group);
 // Restore the list as it is attached, even if focus changes before the next frame.
 const remembered=saved34.get(title);
 if(remembered&&group.contains(by(remembered.id))){
  group.scrollTop=remembered.inner;el.scrollTop=remembered.scroll
 }
}
function track82(id){
 if(farm.region||indoors)return;
 focusRoad=id;hintLife('Follow the compass to '+points[id][0]+' · E to interact')
}
function route82(id){
 if(indoors)return ['Go outside first',null,'outside82'];
 if(farm.region)return ['Open map · return to farm',map7,'return82'];
 return ['Guide me to '+points[id][0],()=>track82(id),'pin82']
}
function status82(i){
 const key=plans82[i][3];
 if(!bought(i)){
  const cost=price8(prices[i]),short=cost-farm.coins;
  return cost+' coins · '+(short>0?'Need '+short+' more':'Affordable')
 }
 if(i===7)return farm.plotExtra===1?'Turn the soil':!farm.grainTimeExtra?'Sow wheat':dueIn('grainTimeExtra')?'Growing':'Ready to harvest';
 if(!key)return 'Owned · Active';
 if(farm[key]===day69())return 'Collected · Back tomorrow';
 if(i===2&&farm.milk>22)return 'Owned · Storage full';
 return 'Owned · Ready today'
}
function buildMenu(back=farmBook){
 const n=order82.filter(bought).length;
 book82('Grow your farm',n+' / 7 owned   ·   '+(farm.luckEnd>clock.elapsed?'Fountain discount active':'One-time purchases')+'\nSelect a project to see how it works and where to go.',[
  ...order82.map(i=>[upgrades[i]+'\n'+plans82[i][1]+'\n'+status82(i),()=>project82(i,back),'project'+i]),
  ['Earn coins\nSelling guide',()=>money82(()=>buildMenu(back)),'earn82']
 ],back,true);
 for(const i of order82)photo83(by('project'+i),i)
}
function project82(i,back=farmBook){
 const [offset,,info]=plans82[i],cost=price8(prices[i]),own=bought(i);
 const actions=[];
 if(!own&&farm.coins>=cost)actions.push(['Unlock for '+cost+' coins · '+(farm.coins-cost)+' left',()=>{
  if(!bought(i)&&price8(prices[i])===cost&&farm.coins>=cost){
   farm.coins-=cost;farm.projects|=1<<i;
   if(i<=2&&!farm.region&&!indoors&&!free(player.position.x,player.position.z,false)){
    const [x,z]=[[14,22],[10,17],[18,19]][i];settle(x,z,0)
   }
   if(i===7&&!farm.region&&!indoors&&Math.abs(player.position.x-8)<1.48&&Math.abs(player.position.z-22)<1)settle(8,20.75,0);updateTown();task();save();soundCue(660,.2)
  }
  project82(i,back)
 },'unlock82']);
 if(!own&&farm.coins<cost||own&&(i===2||i===7))actions.push(['How to earn coins',()=>money82(()=>project82(i,back)),'earn82']);
 if(own&&offset!==null)actions.push(route82(townBase+offset));
 if(own&&i===5&&!indoors&&!inWater())actions.push([ride==='horse'?'Dismount':'Call horse',callHorse,'ride82']);
 const stock=i===2?'Milk '+farm.milk+'/24':i===7?'Wheat '+farm.wheat+'/24':'';
 book82(upgrades[i],status82(i)+'\n\n'+info+(stock?'\n'+stock:'')+(!own?'\n\nNo story or materials required. Unlock once to keep it.':''),actions,()=>buildMenu(back));photo83(by("counter").querySelector("p"),i)
}
function money82(back){
 const piles=Object.entries(goods).filter(([k])=>farm[k]>0);
 const total=piles.reduce((sum,[k,v])=>sum+farm[k]*v,0);
 book82('Earn coins','Follow the east road from Pip’s lamps to Martha. Press E to trade. '+(farm.gift?'Choose Sell produce for crops. ':'Follow the journal to grow and sell your first row. ')+'Turnips sell for 4 coins each.\n\n'+(farm.gift?'Choose Animal goods, wheat & supplies to sell a whole stack.':'Help Elias with the soup to progress. Save animal goods for Martha.')+'\n'+(total?piles.map(([k,v])=>farm[k]+' '+k+' · '+farm[k]*v+' coins').join('\n')+'\nTotal if sold · '+total+' coins':'Milk 8 · Eggs 5 · Wool 14 · Wheat 4 · Wood 2 each')+'\n\nKeep ingredients you need for meals.',[route82(6)],back)
}
function guide82(){
 const c=chapter(),next=farm.finished?storyTitle11():objective()[2];
 book82('Game guide',next+'\n'+order82.filter(bought).length+' / 7 farm improvements owned',[
  ['Grow your farm\nBarn, extra field & more',()=>buildMenu(guide82),'grow82'],
  ['Earn coins\nPrices & directions',()=>money82(guide82),'guideMoney82'],
  ['First steps\nControls & story',()=>book82('First steps','WASD to walk · Shift to run · Drag to look · Home to reset the view. Press E when a prompt appears.\n\nJ opens your journal. Follow the compass for your next task. Use My path in the journal for alternate errands.\n\n'+(farm.finished?next:lessons8[c]+'\n\nNext · '+next),[['Open journal',journal,'read82']],guide82),'steps82'],
  ['Farming\nTools, food & animals',()=>book82('Farm routine',(farm.gift?'Workshop and grain plot open.':'First help Elias with the soup to open the workshop and grain plot.')+'\n\nUse E at the turnip row to plant, water and harvest. The Northern Fields have three independent wheat plots. After the soup, stand at a timber rim and press E to clear rocks, dig, then sow. Tools equip automatically. Water once and return when the wheat turns gold. Shovel again after every harvest. Buy radish, beetroot and onion seed from Martha for the Deep Bed west of the turnips.\n\nClearing and digging together take 40 seconds with wooden tools, 28 with stone, 18 with iron or 10 with diamond. Cancel stops the current step without cost.\n\nSelect tools with 1–5 or tap a slot. Use E near a target. Use the bucket for milk and shears for wool. Cut trees with 3 in Whispering Woods.\n\nPress F for animal care times, tool upgrades and food. Eat or rest to regain stamina.',[...farmSites.slice(1).map(([name],j)=>[name,!indoors&&!farm.region?()=>track82(farmStart+1+j):null,'plotGuide'+j]),['Open farm almanac',farmBook,'almanac82']],guide82),'farm82'],
  ['Travel\nRoutes & fees',()=>book82('Explore the valley',atlas.slice(3).map(([name,,,stage,fee,tip],j)=>name+' · '+(farm.travel&1<<(j+3)?'Open · free travel':fee+' coins · '+(farm.stage<stage?'Story pending':farm.coins>=fee?'Ready to unlock':(fee-farm.coins)+' more needed'))+'\n'+tip).join('\n\n'),[[indoors?'Go outside to use G':'Open map · G',indoors?null:map7,'map82']],guide82),'travel82'],
  ['Companions\nDogs & outfits',()=>book82('Pompy and Evee','Open B to manage your dogs. Pet them and play together to build friendship and improve finds. At the pond press E to swim.\n\nVisit Western Market between 07:00 and 20:00. Press E at the pet shop or tailor, then E at the counter. Choose Try on, rotate and compare looks. Only Buy & wear spends coins.',[],guide82),'pets82'],
  ...(focusRoad>=0?[['Stop tracking',()=>{focusRoad=-1;task()},'clear82']]:[])
 ],undefined,true)
}
for(const id of ['pauseGuide82','journalGuide82'])by(id).onclick=()=>{openMenu('play');guide82()};
