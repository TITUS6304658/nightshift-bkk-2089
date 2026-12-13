'use strict';
const $=id=>document.getElementById(id);
const sound=new NightRadio(),scene=new Expressway();
const screenMode=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
const compact=matchMedia('(prefers-reduced-motion:reduce)');
let mode='home',run=null,previous=performance.now(),countTime=0,lastCount=0,modeBefore='race',notifyFor=0,notifyLevel=0,lastHud='',bestScore=0,waitForFinish=0;
let downPoint=null;
function pref(k,v){
  try{if(v!==undefined)localStorage.setItem('nightshift.'+k,String(v));return localStorage.getItem('nightshift.'+k)}catch(e){return null}
}
bestScore=Math.max(0,Number(pref('best'))||0);
$('best').textContent=padded(bestScore);
sound.on=pref('sound')!=='off';sound.music=pref('radio')!=='off';
function label(id,text,icon){
  const b=$(id);b.setAttribute('aria-label',text);b.title=text;
  if(icon)b.querySelector('use').setAttribute('href','#'+icon)
}
function soundUI(){
  label('audio',sound.on?'ปิดเสียง':'เปิดเสียง',sound.on?'volume':'silent');
  label('music',sound.music&&sound.on?'ปิดเพลง':'เปิดเพลง');
  $('track').textContent=sound.tracks[sound.index];
  $('bars').classList.toggle('off',!sound.music||!sound.on);
  sound.control();
}
function adjustAudio(){
  pref('sound',sound.on?'on':'off');pref('radio',sound.music?'on':'off');soundUI()
}
function fullUI(){
  const yes=document.fullscreenElement||document.webkitFullscreenElement;
  label('screen',yes?'ออกจากเต็มจอ':'เต็มจอ',yes?'shrink':'expand');
  $('screen').hidden=!screenMode;
}
document.addEventListener('fullscreenchange',fullUI);
document.addEventListener('webkitfullscreenchange',fullUI);
soundUI();fullUI();
function shortcut(id,fn){
  $(id).addEventListener('click',e=>{
    e.currentTarget.blur();sound.unlock();fn()
  })
}
shortcut('audio',()=>{sound.on=!sound.on;adjustAudio();sound.fx('click')});
shortcut('music',()=>{sound.music=!sound.on||!sound.music;sound.on=true;adjustAudio()});
shortcut('skip',()=>{sound.index=(sound.index+1)%sound.tracks.length;sound.beat=0;sound.music=true;sound.on=true;adjustAudio()});
shortcut('screen',async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await screenMode.call(document.documentElement);
  }catch(e){$('screen').hidden=true}
});
function setMode(next){
  mode=next;document.body.dataset.mode=mode;
  const home=['home','help'].includes(next),dialog=['help','paused','lost','finish'].includes(next);
  $('homeScreen').hidden=!home;
  $('road').hidden=home;
  $('hud').hidden=home||dialog;
  $('overlay').hidden=!dialog;
  $('pauseBtn').hidden=home||dialog||mode==='coast';
  $('tools').hidden=dialog&&next!=='paused';
  $('tools').inert=dialog;
  $('homeScreen').inert=dialog;
  $('hud').inert=dialog;
  if(next!=='race')sound.rev(0,false);
  previous=performance.now();
}
function notify(title,sub='',duration=1.2,level=1,count=false){
  if(notifyFor>0&&notifyLevel>level)return;
  notifyFor=duration;notifyLevel=level;
  const e=$('callout');e.className=count?'count':'';
  e.textContent=title;
  if(sub){const item=document.createElement('small');item.textContent=sub;e.appendChild(item)}
  void e.offsetWidth;e.classList.add('show')
}
function resetMessage(){$('callout').textContent='';notifyFor=0;notifyLevel=0}
function eventHandler(event,v){
  sound.fx(event);
  switch(event){
    case 'pickup':scene.burst(12,true);break;
    case 'zone':notify('0'+(run.zone+1)+'  /  '+districts[run.zone],(v?'ฟื้นเกราะ 1 ขีด   ·   ':'')+'+1,500 คะแนน',2,4);break;
    case 'ready':notify('ไนโตรพร้อม!',matchMedia('(pointer:coarse)').matches?'แตะแถบไนโตรเพื่อเร่ง':'กด Space เพื่อเร่ง',1.35,2);break;
    case 'empty':notify('ไนโตรยังไม่เต็ม','เก็บสายฟ้าเพื่อชาร์จ',.9,1);break;
    case 'boost':notify('NITRO','คะแนน ×2',.94,3,true);$('callout').classList.add('nitro');scene.burst(20,true);break;
    case 'crash':scene.burst(42,false);notify('เสียเกราะ 1 ขีด',run.armor?'เหลือเกราะ '+run.armor+' ขีด':'',1,3);break;
    case 'lost':case 'finish':
      resetMessage();waitForFinish=event==='lost'?.52:.72;setMode('coast');break;
  }
}
function promptDialog(next){
  setMode(next);
  let cfg={
    help:['HOW TO PLAY','วิธีเล่น','เริ่มเกม','play'],
    paused:['PAUSE','หยุดชั่วคราว','เล่นต่อ','play'],
    lost:['RUN OVER','เกราะหมด','ลองอีกครั้ง','retry'],
    finish:['FINISH','เข้าเส้นชัยแล้ว!','แข่งอีกครั้ง','retry']
  }[next];
  $('tag').textContent=cfg[0];$('dialogTitle').textContent=cfg[1];
  $('accept').querySelector('span').textContent=cfg[2];
  $('accept').querySelector('use').setAttribute('href','#'+cfg[3]);
  $('guide').hidden=next!=='help';$('stats').hidden=next==='help';
  $('again').hidden=next!=='paused';$('back').hidden=next==='help';$('closeBtn').hidden=!['help','paused'].includes(next);
  if(next!=='help'){
    let isNew=next!=='paused'&&Math.floor(run.score)>bestScore;
    if(isNew){bestScore=Math.floor(run.score);pref('best',bestScore);$('best').textContent=padded(bestScore)}
    $('personal').hidden=!isNew;
    $('finalScore').textContent=padded(run.score);
    $('finalKm').textContent=(run.distance/1000).toFixed(2)+' KM';
    const t=Math.floor(run.t*10);
    $('finalTime').textContent=Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10;
    $('finalCars').textContent=String(run.passed);
  }
  $('overlay').scrollTop=0;
  $('accept').focus({preventScroll:true})
}
function home(){
  scene.bits=[];resetMessage();setMode('home');sound.fx('click');run=null;
}
function start(){
  sound.unlock();run=new Run(eventHandler);scene.bits=[];lastHud='';
  setMode('count');resetMessage();countTime=2.55;lastCount=3;notify('3','',1,4,true);
  sound.fx('tick');hud();scene.paint(run,0)
}
function pause(){
  if(mode!=='race'&&mode!=='count')return;
  modeBefore=mode;promptDialog('paused')
}
function resume(){
  if(mode!=='paused')return;
  setMode(modeBefore);
  if(mode==='race'){
    resetMessage();countTime=1.2;lastCount=1;setMode('count');notify('1','',1.2,4,true)
  }
}
function dismiss(){if(mode==='paused')resume();else home()}
shortcut('start',start);
shortcut('help',()=>{sound.fx('click');promptDialog('help')});
shortcut('pauseBtn',pause);shortcut('back',home);shortcut('closeBtn',dismiss);
shortcut('again',start);shortcut('accept',()=>mode==='paused'?resume():start());
$('overlay').addEventListener('click',e=>{if(e.target===$('overlay')&&['paused','help'].includes(mode))dismiss()});
function move(dir){if(mode==='race'||mode==='count')run.steer(dir)}
function boost(){if(mode==='race')run.fire()}
for(let [id,fun] of [['goLeft',()=>move(-1)],['goRight',()=>move(1)],['boost',boost]]){
  const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.blur();fun()});
  b.addEventListener('click',e=>{if(e.detail===0)fun()});
}
$('road').addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  downPoint=[e.clientX,e.clientY];$('road').setPointerCapture(e.pointerId);
});
$('road').addEventListener('pointermove',e=>{
  if(!downPoint||!e.isPrimary)return;
  const x=e.clientX-downPoint[0],y=e.clientY-downPoint[1];
  if(Math.abs(x)>Math.min(55,innerWidth*.097)&&Math.abs(x)>Math.abs(y)){move(Math.sign(x));downPoint=[e.clientX,e.clientY]}
  else if(y< -44&&Math.abs(y)>Math.abs(x)){boost();downPoint=null}
});
for(let k of ['pointercancel','pointerup','lostpointercapture'])$('road').addEventListener(k,()=>downPoint=null);
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='Tab'&&!$('overlay').hidden){
    let order=Array.from($('overlay').querySelectorAll('button:not([hidden])')),k=order.indexOf(document.activeElement);
    e.preventDefault();order[(k+(e.shiftKey?-1:1)+order.length)%order.length].focus();return
  }
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(mode==='paused'||mode==='help')dismiss();else pause();return
  }
  if(['Space','Enter'].includes(e.code)&&document.activeElement.tagName==='BUTTON')return;
  if(mode==='home'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();start();return}
  if(mode==='count'||mode==='race'){
    if(['ArrowLeft','KeyA'].includes(e.code))move(-1);
    else if(['ArrowRight','KeyD'].includes(e.code))move(1);
    else if(['Space','ShiftLeft','ShiftRight','ArrowUp'].includes(e.code))boost();
    else return;
    e.preventDefault();
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause();
  sound.paused=document.hidden;sound.control();
});
window.addEventListener('blur',()=>{if(!document.hidden)pause()});
function put(key,text){const n=$(key);if(n.textContent!==text)n.textContent=text}
function hud(){
  put('points',padded(run.score));put('speed',String(Math.round(run.speed*3.6)).padStart(3,'0'));
  put('km',(run.distance/1000).toFixed(2)+' / 4.80 KM');
  $('progress').style.transform='scaleX('+run.distance/course+')';
  $('fuel').style.transform='scaleX('+(run.boost>0?run.boost/nitroTime:run.nitro)+')';
  const stamp=[run.zone,run.armor,run.boost>0,run.nitro===1,run.multi].join(',');
  if(lastHud!==stamp){
    put('area','0'+(run.zone+1)+'  '+districts[run.zone]);
    document.querySelectorAll('#armor i').forEach((e,k)=>e.classList.toggle('gone',k>=run.armor));
    $('boost').className=run.boost>0?'active':run.nitro===1?'ready':'';
    put('nitroText',run.boost>0?'×2':run.nitro===1?'BOOST':'NITRO');
    put('combo',run.multi>1?'COMBO ×'+run.multi:'');lastHud=stamp;
  }
}
const rain=$('rain'),rc=rain.getContext('2d');
let drops=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random()]);
function resize(){
  scene.resize();rain.width=innerWidth;rain.height=innerHeight;
  if(run)scene.paint(run,0)
}
window.addEventListener('resize',resize);resize();
function menuRain(time){
  if(compact.matches)return;
  const w=rain.width,h=rain.height;
  rc.clearRect(0,0,w,h);rc.lineWidth=1;
  for(let d of drops){
    let t=time*(.3+d[2]*.9),y=(d[1]+t)%1*h;
    let x=((d[0]-t*.22)%1+1)%1*w;
    let a=1.35*d[2];
    rc.strokeStyle='rgba(164,205,255,'+(.16*d[2]+.035)+')';rc.beginPath();rc.moveTo(x,y);rc.lineTo(x-a*5,y+a*14);rc.stroke();
  }
}
let rainAt=0;
function frame(t){
  let dt=clamp((t-previous)/1000,0,.09);previous=t;
  if(mode==='home'){
    if(t-rainAt>34){rainAt=t;menuRain(t/1000)}
  }else if(mode==='count'||mode==='race'||mode==='coast'){
    if(mode==='count'){
      countTime-=dt;
      let n=Math.ceil(countTime/(lastCount===1&&run.t>0?1.2:.85));
      if(n<=0){setMode('race');resetMessage();sound.fx('go');notify('GO!','',.53,2,true)}
      else if(n!==lastCount){lastCount=n;notify(String(n),'',1,4,true);sound.fx('tick')}
    }else if(mode==='race'){
      if(notifyFor>0){notifyFor-=dt;if(notifyFor<=0)resetMessage()}
      let remaining=dt;
      while(remaining>.00001&&!run.done){let step=Math.min(remaining,1/90);run.tick(step);remaining-=step}
      if(mode==='race')sound.rev(run.speed,run.boost>0);
    }else{
      waitForFinish-=dt;run.shake=Math.max(0,run.shake-dt*2);
      if(waitForFinish<=0)promptDialog(run.armor?'finish':'lost')
    }
    hud();scene.paint(run,dt)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
