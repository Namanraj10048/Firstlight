// Keep slot one compatible with all previously published versions.
(()=>{
 const open=document.createElement('button'),box=document.createElement('dialog');
 open.id='farms13';open.textContent='Farms · '+slot13;by('welcome').append(open);
 box.id='saves13';document.body.append(box);
 const sheet=document.createElement('style');sheet.textContent=`
 #farms13{position:absolute;right:14px;bottom:14px;background:#173f37ef;color:#fff6da;font-size:15px}
 #saves13{margin:auto;width:min(420px,94vw);max-height:92dvh;overflow:auto;padding:22px;border:1px solid #ffe2a3;border-radius:26px;background:#fff6de;color:#253e31;box-shadow:0 20px 70px #112c2966;font:600 15px/1.5 system-ui}
 #saves13::backdrop{background:#0b302db0}
 #saves13 h2{font:700 28px Georgia;margin:0 0 10px}
 #saves13 button{width:100%;height:auto;display:block;margin:9px 0;font-size:15px;padding:10px 12px}
 #saves13 small{display:block;font:500 13px/1.5 system-ui;letter-spacing:0;text-transform:none}
 #saves13 p{margin:10px 0}
 `;document.head.append(sheet);
 const add=(tag,text,action)=>{const el=document.createElement(tag);el.textContent=text;box.append(el);if(action)el.onclick=action;return el};
 const btn=(text,fn)=>add('button',text,fn);
 function show(title){box.replaceChildren();add('h2',title);if(!box.open)box.showModal()}
 const error=msg=>{show('Farm records');add('p',msg);btn('Close',()=>box.close())};
 function change(i){try{sessionStorage.setItem('firstlight.slot',String(i));location.reload()}catch{error('Enable browser storage to change farms.')}}
 function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 function confirm13(title,info,label,act){show(title);add('p',info);btn('Cancel',()=>box.close());btn(label,()=>{box.close();act()}).className='primary'}
 function restore13(k,s){
  migrate16(s);if(!s||s.version!==27||!valid(s))throw Error();
  if(localStorage.getItem(k)||localStorage.getItem(k+'.previous'))throw Error();
  localStorage.setItem(k,JSON.stringify(s));change(slot13)
 }
 function list(){
  show('Your farms');
  add('small','Each farm has its own save and recovery copy. Switching reloads this tab.');
  for(let i=1;i<=3;i++){
   const k=slotKey13(i),s=read(k)||read(k+'.previous'),f=s?.farm;
   const row=btn('Farm '+i+'   ·   '+(f?(f.finished?'After the Gathering':'Chapter '+(s.chapter||1))+'   ·   '+f.coins+' coins':s?'Saved':'New farm'),()=>i===slot13?box.close():change(i));
   if(i===slot13){row.className='primary';row.textContent='✓ '+row.textContent}
   if(f&&Number.isFinite(s.elapsed)){
    const mark=document.createElement('small'),date=clock.read(s.elapsed);
    const place=s.indoors?'Indoors':f.region?atlas[f.region+2]?.[0]:'Marigold Farm';
    mark.textContent='Day '+date.day+' · '+place+' · '+(arrival.find(a=>a[0]===s.objective)?.[1]||'Return to the farm');
    row.append(mark)
   }
  }
  if(loaded&&!blocked)btn('Export farm '+slot13,()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(loaded)],{type:'application/json'}));a.download='Firstlight-farm-'+slot13+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  });
  if(!loaded&&!blocked){
   const file=add('input','');file.type='file';file.accept='.json';file.hidden=true;
   btn('Import a save into farm '+slot13,()=>file.click());
   file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>200000)throw Error();const data=JSON.parse(await f.text());migrate16(data);if(!valid(data))throw Error();claim60(()=>{try{restore13(keyName,data)}catch{error('Unable to import. Check the empty slot and reload.')}})}catch{error('Choose a valid Firstlight v20, v21, v22, v23, v24, v25, v26 or v27 save and an empty farm. No save was replaced.')}}
  }
  const prior=read(keyName+'.beforeRestart');
  if(prior&&!blocked)btn('Recover pre-restart farm',()=>confirm13('Recover previous farm?','The current save will become your recovery copy.','Recover',()=>claim60(()=>{
   try{
    migrate16(prior);if(!valid(prior)||localStorage.getItem(keyName)!==lastRaw)throw Error();
    if(loaded)localStorage.setItem(keyName+'.previous',JSON.stringify(loaded));
    localStorage.setItem(keyName,JSON.stringify(prior));location.reload()
   }catch{error('Unable to recover. Check storage and reload.')}
  })));
  add('small','Camera · Hold the right mouse button and drag, or use the left button as before. Home centres the view.');
  btn('Close',()=>box.close())
 }
 open.onclick=list;
 const restart=by('restart').onclick;
 by('restart').onclick=()=>confirm13('Restart farm '+slot13+'?','Your current farm will be kept as a pre-restart copy until the next restart. Other farms stay unchanged.','Start again',restart);
 window.addEventListener('keydown',e=>{if(box.open)e.stopImmediatePropagation()},true);
 canvas.oncontextmenu=e=>e.preventDefault();
 let right=null;
 canvas.addEventListener('pointerdown',e=>{if(e.button===2&&screen==='play'&&by('bubble').hidden){right=e.pointerId;canvas.setPointerCapture(right)}});
 canvas.addEventListener('pointermove',e=>{if(right===e.pointerId&&e.buttons===2&&screen==='play'&&by('bubble').hidden&&!ptr.has(right)){
  const k=prefs.sensitivity*.00006;goal[3]-=e.movementX*k;goal[4]=clamp(goal[4]+e.movementY*k,.055,1.12)
 }});
 canvas.addEventListener('lostpointercapture',()=>right=null);
})();
