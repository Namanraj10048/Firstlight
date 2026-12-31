// Indexed exactly like stories22. Only a completed delivery identifies yesterday's job.
function defaults48(){
 const f={};
 for(let i=0;i<4;i++)for(const k of ['lastJob48_','chatDay48_','reply48_'])f[k+i]=0;
 return f
}
function valid48(f,t){
 for(let i=0;i<4;i++){
  const job=f['lastJob48_'+i],day=f['chatDay48_'+i],answer=f['reply48_'+i];
  if(job>4||job&&!f['done22_'+i]||day>1+Math.floor(t/calendarConfig.dayMs)||!!day!==!!answer||answer>scenes48[i].length*2)return false
 }
 return true
}
const delivered48=[
 ['Yesterday’s turnips fed the whole lantern walk. Even the stragglers!','Your flour made such good paste yesterday. My sleeves still stick together.','I wore your scarf on watch last night. Warm right up to my nose.'],
 ['I whisked yesterday’s eggs into the soup. They made little golden ribbons.','We shared yesterday’s loaf under the apple tree. I got both heels.','I put yesterday’s jam on the top shelf. It’s safe from my spoon up there.'],
 ['Yesterday’s milk was gone before I could chalk up the price.','That family took your cheese on the road yesterday. Wrapped it twice for luck.','I hung yesterday’s yarn above the stall. Three people asked who spun it.'],
 ['I used yesterday’s wood on the shutter. Slept right through the night.','Yesterday’s planks made two school desks. There’s room for a third.','Your shelf went up yesterday. The library children filled it in an hour.']
];
const skies48=[
 ['Good light for reading the tiny print.','The bees have had a good day.','Good drying weather for the awning.','I can see every ring in this oak.'],
 ['Rain on the notices again!','The peas are drinking their fill.','I got the flour under cover.','Careful on the wet boards.'],
 ['Hold my hat if it flies past!','Smell the thyme on that breeze?','The wind keeps counting my receipts.','That breeze finds every loose hinge.'],
 ['The lamps look like little moons in this mist.','Dew on every leaf today.','I can barely see my own sign!','Hear that? Sound carries in the mist.'],
 ['Thunder! I’m keeping the matches dry.','Wait out the storm with me.','I tied the awning down tight.','That thunder shook my tool rack.'],
 ['Rain and sunshine! Look for a rainbow.','Sun on the wet leaves. Lovely.','Even the raindrops look like coins.','Sun’s out and my saw’s still getting wet.'],
 ['I can tell Clover’s tracks from a mile off.','A blanket of snow for the roots.','Snowflakes on the scales again.','Snow makes the whole lane quiet.']
];
function afterSoup58(){
 const road=farm.dedication==='road';
 if(farm.gift==='root')return road?'A traveller stopped at your light. I sent her on with a pocket of turnip seed.':'Pip has sown your turnip seeds in four little rows. One for each name on the lantern.';
 if(farm.gift==='bread')return road?'Your lantern brought a walker to the kitchen. We split a loaf on the step, just like that first night.':'I baked four little rolls for the names on your lantern. Pip put a fifth in the basket for you.';
 return 'We still set an extra place at supper.'
}
function chapterReason58(c){
 return ['','Help Pip gather supper for the lantern crew.','Elias needs a first harvest for the soup pot.','Martha needs a price that will keep the stalls supplied.','Find willow for Rowan before the gate can open.','Help Rowan raise the arch so the procession can pass.','Carry the flame to the table and give it a home.'][c]
}
function story48(i){
 switch(i){
 case 0:
  if(farm.dedication)return farm.dedication==='home'?'Your light for the neighbours made me feel quite tall.':'I still point out your light for the next traveller.';
  return farm.ribbon?(farm.ribbon==='gold'?'I can spot your gold bow all the way down the lane.':'Your poppy-red ribbon makes the blue door easy to find.'):'';
 case 1:return farm.gift?(farm.gift==='root'?'I still make that soup with a turnip like yours.':'Remember the bread you bought for the soup? We used every crumb.'):'';
 case 2:return farm.deal?(farm.deal==='share'?'Your fair price left a little extra for the soup kitchen.':'Five coins a root. Your standing order still has pride of place.'):'';
 case 3:return farm.stage<16?'':farm.route==='braid'?'I show apprentices the willow braid you made for the arch.':'I still count to three the way we did lifting that arch together.'
 }
}
const asides48=[
 ['Clover’s standing on my list again.','I’m making a map of all the good hiding places.','I found a blue feather in my pocket.','Think a frog would sit still for a portrait?'],
 ['Leave a few flowers for the bees.','I saved some thyme for supper.','There’s a robin following my spade.','The best part of an apple is the first bite.'],
 ['I keep my first coin in a little blue tin.','Have you ever tried weighing a feather?','I sold my last basket and had to carry the change home in my hat.','I could tie a parcel in my sleep.'],
 ['Every good bench needs a pocket for a pencil.','I’m carving a sparrow from a scrap of pine.','My smallest hammer belonged to my father.','There’s a knot in my oak shaped like a hare.']
];
// Shared work uses the existing daily completion record. Codes 1–3 remain deliveries.
const jobs58=[
 ['Help light the lane','Fold a paper shade, trim the wick, then strike a match.',['Trim','Fold','Light'],[1,0,2],'I could read my list all the way home last night.'],
 ['Plant beans together','Poke a hole, drop in a bean, tuck it under the soil.',['Plant','Cover','Poke'],[2,0,1],'I found a robin inspecting our bean row this morning.'],
 ['Set out the stall','Spread the cloth, stack the pears, then chalk the price.',['Cloth','Price','Pears'],[0,2,1],'The pears we piled up yesterday sold before breakfast.'],
 ['Mend the bench','Measure the gap, cut a slat, then drive the nail.',['Cut','Measure','Nail'],[1,0,2],'Two children sat on our new slat this morning. It held!']
];
function work58(i){
 const h=clock.read().minute/60;
 const slot=indoors||h<6||h>=19?0:rainy(weather())?1:h<9?2:h>=16?3:4;
 return [
 ['I’m drawing a map by lamplight.','I’m shelling beans by the stove.','I’m counting the till.','I’m whittling a spoon for Martha.'],
 ['I’m drying the wicks in my sleeves.','I’ve put a bucket under the eaves for the peas.','I’m wrapping each order in waxed paper.','I’m listening for loose tiles.'],
 ['I’m checking the path for fallen lamps.','I’m counting the buds on the apple tree.','I’m picking mint for the stall.','I’m looking for a board with a straight edge.'],
 ['I’m teaching the frogs our meeting call.','I’m watching for the first swallow.','I’m putting my feet up for five minutes.','I’m testing the bench for squeaks.'],
 ['I’m snipping the wicks to the length of my thumbnail.','I’m pinching out the tops of the beans.','I’m chalking up today’s prices.','I’m smoothing the willow with a scrap of cloth.']
 ][slot][i]
}
const recent58=new WeakMap();
function greet36(i,enter=false){
 const day=day69(),done=farm['done22_'+i],job=farm['lastJob48_'+i];
 if(done===day)return job===4?['The lamps are glowing already!','Our beans are tucked in.','Our pears look good enough to paint.','Try our new bench slat!'][i]:['The lantern walk is all set. Thanks for helping!','Your delivery is in the pantry. Thank you!','Your parcel arrived just in time.','That delivery saved me a trip.'][i];
 const yesterday=done>0&&done===day-1;
 const first=yesterday?(job===4?jobs58[i][4]:delivered48[i][job-1]||'Thanks for helping with my request yesterday.'):skies48[weather()][i];
 const answer=farm['reply48_'+i]-1;
 if(answer>=0&&farm['chatDay48_'+i]===day-1)return first+' '+scenes48[i][answer>>1][2+(answer%2)][2];
 if(yesterday)return first;
 const story=story48(i),letter=memory88(i).trim();
 const keepsake=farm['keepsake22_'+i]===3?['Still got that little wick key?','Have you tried the recipe on my card?','That little copper bell suits you.','How’s that oak bookmark holding up?'][i]:'';
 const friend=farm['likes'+castIds[i]]>=25?['I left you room on the noticeboard.','There’s always a place at my table for you.','I kept the best basket for you.','Come by for a look at my sketchbook.'][i]:'';
 const slot=(day-1+i)%7;
 const extra=[story,asides48[i][0],letter||asides48[i][1],asides48[i][2],keepsake,friend,asides48[i][3]][slot];
 const fallback=[
  ['I’ve got ink on both elbows.','I’m saving a wick for the smallest lamp.','Do you know the short way to the pond?'],
  ['I’m airing the seed packets.','There’s a spare apron on my peg.','I can smell supper from here.'],
  ['I’ve sorted the seeds by colour.','I’m polishing the stall bell.','Even my spare apron has pockets.'],
  ['I’m sharpening my pencils.','A good book deserves a proper shelf.','I like to sketch before I start cutting.']
 ];
 const asked=farm['asked22_'+i];
 if(asked)return first+' '+['Still need','Could you bring','I’ve left room for','I’m waiting for'][i]+' one '+stock21[stories22[i][1][asked-1]][1]+(i===1?'?':'.');
 const normal=extra||fallback[i][slot===0?0:slot===4?1:2];
 if(!recent58.has(farm))recent58.set(farm,[]);
 const history=recent58.get(farm),last=history[i],key=day+' '+first+' '+normal;
 if(!enter)return first+' '+(last?.key===key?last.line:normal);
 const options=[...new Set([...(i===1&&farm.finished?[afterSoup58()]:[]),normal,work58(i),asides48[i][(day+i)%4]])];
 const line=options[((last?.key===key?last.index:-1)+1)%options.length];
 history[i]={key,line,index:options.indexOf(line)};
 return first+' '+line
}

// Morning and work, midday, evening and rain. Each answer has a next-day line.
// Keep the indices stable across releases. A save stores only the day and reply.
const scenes48=[
 [
  ['A notice for Clover','Clover ate the corner of my notice. What should I put in the gap?',
   ['Draw a chicken','A portrait of the culprit! Hold still, Clover.','Clover pecked her own portrait this morning.'],
   ['Write “Free sample”','Fine print for a very small customer.','Your free sample sign brought a queue of hens.']],
  ['A lantern for the lane','One scrap of yellow paper left. What shape shall I cut?',
   ['A crescent moon','I can hang it by a single point.','Your little moon spun all night.'],
   ['A star','Five points. I’ll try to keep all ten fingers.','Someone wished on our paper star.']],
  ['The pond race','I’ve folded a paper boat. What do we call her?',
   ['The Turnip','Sturdy. Round. Only a little bit wet.','The Turnip made it all the way across!'],
   ['Captain Clover','She’ll need a crew of ducklings.','Captain Clover came back with a frog aboard.']],
  ['Rain on the roof','I’m counting the drips. Can you hear the tune?',
   ['A marching song','Left, right, splash!','I marched to your rain song all the way home.'],
   ['A lullaby','I’ll hum it to the chicks.','Your rain tune put the chicks straight to sleep.']],
  ["A secret signal","If I’m too far away to hear, how will I know it’s you?",["Wave twice","Two waves back. That’s a promise.","I practised our double wave in the mirror."],["Whistle like a bird","Teach me the last note again?","A blackbird answered our whistle this morning."]]
 ],
 [
  ['A spare pot','I’ve room for one more herb on my sill. What would you plant?',
   ['Mint for tea','In its own pot, certainly. Mint likes to travel.','The mint cutting you suggested has roots already.'],
   ['Thyme for soup','I’ll keep it within reach of the pot.','I planted your thyme in a chipped teacup.']],
  ['The last apple','One apple between us. Shall I peel it?',
   ['Leave the skin on','That’s where the crunch is. Here, the bigger half is yours.','That crisp apple we shared was the best of the basket.'],
   ['One long curl','Watch this. My mother could do it with her eyes closed.','I dried our apple peel for tea.']],
  ['A ripple','That ring in the water. Fish or frog?',
   ['Fish','Then we’d best stand very still.','You called it. A silver tail broke the surface.'],
   ['Frog','Let’s see if it sings for us.','That frog of yours kept me company till dark.']],
  ['Something warm','What belongs in a pot on a rainy day?',
   ['A pinch of pepper','Just enough to make the nose tingle.','I tried your pepper. Sneezed twice and had seconds.'],
   ['A handful of roots','I’ll slice them thin so they melt.','Your root soup warmed the whole kitchen.']],
  ["A well-used apron","I’m sewing a pocket into my apron. What should it hold?",["A tasting spoon","Just long enough to reach the bottom of the pot.","I stitched a little loop for that spoon."],["A seed packet","I’ll sew it high enough to keep the seeds dry.","Three packets fit in the pocket we planned."]]
 ],
 [
  ['A new sign','My chalk’s wearing down. What should I draw beside the prices?',
   ['A sprouting seed','Two leaves. I can manage that.','Your seed drawing brought in a first-time gardener.'],
   ['A copper bell','I’ll give it little lines so it looks loud.','A child tried to ring our chalk bell.']],
  ['A mystery parcel','An empty box and a length of string. How shall we wrap it?',
   ['A splendid bow','I can make a bow bigger than the box.','Someone bought that bow. Left the box.'],
   ['Like a tiny suitcase','A handle here, a little label there.','Our tiny suitcase is travelling with a doll now.']],
  ['Closing time','What do you think I count first after a long day?',
   ['The coins','Tempting. Usually I count the empty baskets first.','Yesterday I counted the coins first for a change.'],
   ['The empty baskets','Exactly. Every empty basket is supper somewhere.','I thought of you as I stacked the empty baskets.']],
  ['Under the awning','There’s a leak right over my scales. What goes under it?',
   ['A tin cup','Ping, ping. A customer bell of sorts.','Your tin cup filled up twice.'],
   ['A flowerpot','I’ve a thirsty little marigold.','That marigold perked right up under the leak.']],
  ["An old coin","I found a coin with a hole in it. Any ideas?",["String it on a ribbon","A necklace for market days.","The coin you told me to wear brought me luck."],["Make a lucky button","Right here on my cuff, I think.","I sewed the coin on like you said. It gleams."]]
 ],
 [
  ['A little offcut','This bit of oak fits in my palm. What can you see in it?',
   ['A wooden bird','The grain already looks like feathers.','I carved your bird. It balances on one foot.'],
   ['A little spoon','There’s just enough wood for the bowl.','Your oak spoon fits my salt jar perfectly.']],
  ['A maker’s mark','I want a mark small enough for the underside of a chair.',
   ['Carve a leaf','One cut down the middle, two on either side.','I tried the leaf mark on a scrap. Clean as a print.'],
   ['Carve your initials','I’ll tuck the R into the curve of the wood.','That little R of mine looks good in oak.']],
  ['A quiet seat','If we built another bench, which way would you face it?',
   ['Towards the sunset','A high back to keep the wind off, then.','I sketched your sunset bench on the back of a bill.'],
   ['Towards the lane','So you can wave at everyone coming home.','I found a good spot for your roadside bench.']],
  ['A squeaky hinge','A hinge that sings every time it rains. What’s the verdict?',
   ['Oil it','One drop should do.','Your drop of oil silenced that hinge.'],
   ['Keep the song','It does tell me when the post arrives.','I left the hinge alone. It sang for the post today.']],
  ["A pencil stub","This pencil’s too short to hold. Shall I retire it?",["Make a longer handle","I’ve a hollow reed just the right size.","That reed handle gave my pencil a second life."],["Keep it for small hands","I know a little artist who’d like it.","My pencil came back with a drawing of a horse."]]
 ]
];

function scene48(i){
 if(i<0||indoors||farm.region||!available36(i)||!present36(i)||priority36(castIds[i])||
  farm['chatDay48_'+i]===day69()||!farm[['pip','elias','martha','gift'][i]])return -1;
 const h=clock.read().minute/60;
 const topic=rainy(weather())&&h>=6&&h<19?3:h>=16||h<6?2:h>=12&&h<14?1:0;
 const yesterday=farm['chatDay48_'+i]===day69()-1&&farm['reply48_'+i];
 return yesterday&&((yesterday-1)>>1)===topic?4:topic
}
function choices48(i){
 const slot=scene48(i);
 if(slot<0)return [];
 const [title,question,...options]=scenes48[i][slot];
 return [['Chat · '+title,()=>{
  if(scene48(i)!==slot)return;
  const id=castIds[i];
  faceSpeaker(id);player.rotation.y=Math.atan2(points[id][1]-player.position.x,points[id][2]-player.position.z);
  panel(where36(i),villagerNames[i]+' · '+title,question,options.map(([label,line],j)=>[label,()=>{
   if(scene48(i)!==slot)return;
   farm['chatDay48_'+i]=day69();farm['reply48_'+i]=1+slot*2+j;
   say(villagerNames[i],line,false)
  },'answer48_'+j]))
 },'aside48']]
}
function offer48(i){
 const b=by('chat48'),option=choices48(i)[0];
 b.hidden=!option;b.onclick=null;
 if(!option)return;
 b.textContent=option[0];
 b.onclick=()=>{closeTalk();if(screen==='play')option[1]()}
}
