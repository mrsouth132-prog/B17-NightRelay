'use strict';
const $=id=>document.querySelector(id), all=id=>[...document.querySelectorAll(id)];
const prefersLess=matchMedia('(prefers-reduced-motion:reduce)');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const press=(buttons,selected)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
const mast=$('#mast'), menu=$('#menu');
function showMenu(value){
 mast.classList.toggle('open',value);
 menu.setAttribute('aria-expanded',String(value));
}
menu.onclick=()=>showMenu(!mast.classList.contains('open'));
mast.addEventListener('click',e=>{if(e.target.closest('a'))showMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});
const navs=all('nav a');
function scrollState(){
 mast.classList.toggle('solid',scrollY>48);
 const active=navs.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).at(-1);
 navs.forEach(a=>a.classList.toggle('active',active===a));
}
addEventListener('scroll',scrollState,{passive:true});scrollState();
let scene=0;
const slides=all('.panels picture'),tabs=all('#slides button');
function showScene(i){
 scene=(i+slides.length)%slides.length;
 const el=slides[scene];
 el.querySelectorAll('[data-src]').forEach(pic=>{
   if(pic.tagName==='SOURCE')pic.srcset=pic.dataset.src;else pic.src=pic.dataset.src;
   delete pic.dataset.src;
 });
 slides.forEach((p,n)=>{p.classList.toggle('active',n===scene);p.setAttribute('aria-hidden',String(n!==scene))});
 press(tabs,scene);
 $('#scene').textContent=tabs[scene].getAttribute('aria-label');
}
tabs.forEach((b,i)=>b.onclick=()=>showScene(i));
$('#backScene').onclick=()=>showScene(scene-1);
$('#nextScene').onclick=()=>showScene(scene+1);
showScene(0);
let touch;
$('.hero').addEventListener('touchstart',e=>touch=e.changedTouches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{
 const pt=e.changedTouches[0],dx=pt.clientX-touch.clientX;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(pt.clientY-touch.clientY)*2)showScene(scene+(dx<0?1:-1));
},{passive:true});

const film=$('#filmPlayer'),echo=$('#echo'),screenBox=$('#screen');
const chapters=[[0,'破窗','after'],[33,'空床','call2'],[77,'翻窗','window2'],[108,'回敲','attack'],[158,'接应','car']];
function stamp(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')}
const links=chapters.map(([t,name,file])=>{
 const b=document.createElement('button');
 b.innerHTML='<img alt="" loading="lazy" src="media/'+file+'.webp"><span><time>'+stamp(t)+'</time>'+name+'</span>';
 b.onclick=()=>playScene(t,true);
 $('#chapters').append(b);
 return b;
});
function playScene(t,move){
 echo.pause();
 film.controls=true;
 if(!film.hasAttribute('src')){film.src=film.dataset.film;film.load()}
 screenBox.classList.add('on');
 film.currentTime=t;
 if(move)screenBox.scrollIntoView({block:'center',behavior:prefersLess.matches?'instant':'smooth'});
 film.play().catch(err=>{if(err.name!=='AbortError')screenBox.classList.remove('on')});
}
all('[data-cue]').forEach(a=>a.onclick=e=>{e.preventDefault();history.replaceState(null,'','#film');playScene(+a.dataset.cue,true)});
$('#startFilm').onclick=()=>playScene(0,false);
film.addEventListener('play',()=>{screenBox.classList.add('on');echo.pause()});
film.addEventListener('timeupdate',()=>{
 const i=chapters.findLastIndex(c=>c[0]<=film.currentTime);
 links.forEach((b,n)=>{b.classList.toggle('selected',i===n);if(i===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
});
film.addEventListener('error',()=>{
 screenBox.classList.add('on');
 $('#startFilm').textContent='在线播放失败，点击重试或下载上方录像';
 screenBox.classList.remove('on');film.removeAttribute('src');
});
$('#direct').setAttribute('d','M607.0,121.0 599.3,121.0 591.5,121.0 583.8,121.0 576.1,121.0 568.3,121.0 560.6,121.0 552.9,121.0 545.2,121.0 537.4,121.0 532.6,121.0 529.2,121.0 525.8,120.9 522.3,120.9 518.9,120.9 515.4,121.2 512.0,122.5 508.7,124.4 505.4,127.0 502.2,130.7 499.3,135.8 496.7,141.9 494.3,148.6 492.0,155.6 489.8,162.6 487.6,169.5 485.3,176.0 483.0,182.5 480.7,188.8 478.1,194.3 475.3,198.9 472.4,202.9 469.5,206.2 466.4,208.7 463.3,210.4 460.1,211.3 456.9,211.6 447.8,211.4 438.8,211.0 429.8,210.3 420.7,209.6 411.7,209.0 402.7,208.4 393.7,207.9 384.6,207.7 375.6,207.5 366.5,207.4 357.5,207.3 348.4,207.2 339.4,207.1 330.3,207.1 321.3,207.0 312.2,207.0 303.2,207.0 294.1,207.0 285.1,206.9 282.1,206.9 279.1,206.9 276.2,206.9 273.2,206.9 270.2,206.8 267.3,206.8 264.3,206.7 261.4,206.6 258.4,206.5 255.5,206.4 249.4,206.3 242.8,206.3 236.2,206.2 229.5,206.2 222.9,206.2 216.3,206.2 209.7,206.3 203.1,206.4 196.4,206.4 189.8,206.5 183.2,206.6 176.6,206.7 170.0,206.7 163.4,206.8 157.1,206.8 151.3,206.8 145.5,206.8 139.7,206.9 133.9,207.3 128.1,207.8 122.3,207.7 116.6,206.3 111.0,203.6 105.6,200.0 100.5,195.6 95.7,190.3 91.4,184.0 88.2,176.2 86.0,167.5 84.4,158.5 83.2,149.3 82.5,139.9 82.2,130.5 82.1,121.1 82.1,118.8 82.0,116.5 81.9,114.3 82.0,112.0');
$('#detour').setAttribute('d','M607.0,121.0 597.7,121.0 588.4,121.0 579.1,121.0 569.8,121.0 560.4,121.0 551.1,121.0 541.8,121.0 533.9,121.0 529.8,121.0 525.6,120.9 521.5,120.9 517.3,121.0 513.2,122.0 509.1,124.1 505.2,127.2 501.4,132.0 498.0,138.6 495.1,146.4 492.2,154.7 489.6,163.2 487.0,171.4 484.1,179.1 481.2,186.4 478.2,193.5 475.2,200.3 472.0,206.7 468.8,212.4 465.8,218.4 463.2,225.5 460.8,233.1 458.8,241.4 457.3,250.4 456.2,259.8 455.0,269.1 451.7,278.1 447.0,286.6 439.7,293.5 429.8,297.4 419.2,299.5 408.3,299.7 397.4,300.2 386.7,301.9 376.1,303.1 365.5,304.4 354.8,305.6 344.1,306.6 333.4,307.4 322.6,308.3 311.8,309.0 301.0,309.7 290.2,310.2 283.1,310.7 279.6,311.0 276.0,311.1 272.5,311.2 268.9,311.3 265.3,311.3 261.8,311.2 258.2,311.2 254.2,311.1 246.2,311.0 238.3,310.9 230.3,310.8 222.3,310.8 214.4,310.7 206.4,310.7 198.4,310.8 190.4,310.8 182.5,310.9 174.5,311.0 166.5,311.1 158.7,311.1 151.7,311.1 144.8,310.9 137.8,310.7 130.8,310.3 123.9,309.6 117.0,308.6 110.2,307.4 103.7,305.4 97.6,302.7 92.2,297.2 87.5,290.3 83.5,282.6 80.2,274.1 77.9,265.1 77.0,255.7 77.5,246.1 78.9,236.5 80.7,227.0 82.4,217.5 83.6,207.8 84.3,196.6 84.7,185.3 84.8,173.9 84.7,162.6 84.2,151.3 83.5,140.0 82.8,128.8 82.3,120.2 82.1,117.4 82.1,114.7 82.0,112.0');
const waveData=[34, 33, 31, 29, 31, 32, 31, 33, 33, 29, 32, 30, 30, 32, 32, 30, 28, 97, 49, 34, 33, 33, 55, 98, 40, 32, 32, 33, 32, 32, 33, 31, 32, 35, 91, 40, 37, 33, 32, 32, 32, 32, 31, 33, 33, 34, 34, 32, 31, 34, 32, 95, 45, 36, 32, 29, 86, 39, 36, 31, 30, 30, 31, 28, 26, 28, 27, 37, 100, 41, 30, 27, 27, 27, 25, 24, 22, 20, 23, 18, 20, 21, 20, 17, 16, 17, 15, 14, 16, 15, 13, 15];


const hear=$('#hear');
const bars=waveData.map(val=>{const i=document.createElement('i');i.style.height=val+'%';$('#wave').append(i);return i});
hear.onclick=()=>{if(echo.paused){film.pause();echo.currentTime=0;echo.play().catch(()=>hear.querySelector('span').textContent='请重试')}else echo.pause()};
function audioUI(){
 hear.querySelector('use').setAttribute('href',echo.paused?'#play':'#pause');
 hear.querySelector('span').textContent=echo.paused?'听原声':'停止';
 const progress=echo.currentTime/(echo.duration||5.1);
 bars.forEach((el,i)=>el.classList.toggle('heard',!echo.paused&&i/bars.length<=progress));
 if(!echo.paused)requestAnimationFrame(audioUI);
}
echo.onplay=audioUI;echo.onpause=audioUI;
const actions=[$('#west'),$('#power'),$('#rollSwitch')], send=$('#sendBed');
let west=false, power=false, south=false,moving=false,arrived=false,animation=0;
function notice(s,p){$('#result').textContent=s;$('#reason').textContent=p}
function refresh(){
 const state=[west,power,south],copy=[['上锁','已开'],['断电','已合闸'],['落下','已升起']];
 actions.forEach((b,i)=>{b.setAttribute('aria-pressed',String(state[i]));b.querySelector('b').textContent=copy[i][+state[i]];b.disabled=moving||arrived});
 $('#power-dot').classList.toggle('lit',power);
 $('#direct').classList.toggle('live',power&&!south);
 $('#detour').classList.toggle('live',south);
 $('#latch').classList.toggle('open',west);
 $('#roll').classList.toggle('open',south);
 $('#divider').classList.toggle('open',power&&!south);
 send.disabled=!power||moving||arrived;
 send.innerHTML=(arrived?'已到达':moving?'推行中':'推床回病梯')+icon('arrow');
 if(arrived)notice('已抵达病梯',south?'走洗消廊多推了 6.60 米，避开主廊。':'主廊直接通往病梯，少走了 6.60 米。');
 else if(moving)notice(south?'沿洗消廊转运':'沿主廊转运','床已过岔口，途中不能再换线路。');
 else if(!power)notice('配电间还没合闸',west?'西门开了。现在可以去配电间送电。':'先合闸，或用保卫室的维修钥匙开西门。');
 else if(south)notice('洗消廊　38.89 米','东卷帘升起，主廊的隔离闸落下了。');
 else notice('主廊　32.29 米',west?'东卷帘还没升起。要改道，现在就可以切换。':'主廊已经能走。想绕路，要先打开洗消廊的西门。');
}
actions[0].onclick=()=>{if(west){notice('西门已经打开','门闩从内侧拨开，也可以用钥匙从外侧开锁。');return} west=true;refresh()};
actions[1].onclick=()=>{if(power){notice('已恢复供电','用东卷帘开关选择回程。');return}power=true;refresh()};
actions[2].onclick=()=>{
 if(!power)return notice('卷帘没动','配电间还没送电。');
 if(!west)return notice('西门还锁着','先打开另一头的门闩，否则病床会困在洗消廊。');
 south=!south;refresh();
};
function placeCart(f){
 const path=south?$('#detour'):$('#direct'),len=path.getTotalLength(),d=len*f;
 const center=path.getPointAtLength(d),a=path.getPointAtLength(Math.max(d-9,0)),b=path.getPointAtLength(Math.min(d+9,len));
 $('#cart').setAttribute('transform','translate('+center.x+' '+center.y+') rotate('+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+')');
}
send.onclick=()=>{
 if(!power||moving||arrived)return;
 if(innerWidth<660)$('.drawing').scrollIntoView({block:'center'});moving=true;refresh();const t0=performance.now();
 function tick(t){
  const f=prefersLess.matches?1:Math.min(1,(t-t0)/(south?5530:4590));
  placeCart(f);
  if(f<1)animation=requestAnimationFrame(tick);
  else{moving=false;arrived=true;refresh()}
 }
 animation=requestAnimationFrame(tick);
};
$('#reset').onclick=()=>{cancelAnimationFrame(animation);west=power=south=moving=arrived=false;refresh();placeCart(0)};
refresh();placeCart(0);
const collection=[
 {id:'bed',label:'17 床转运床',en:'TRANSFER BED',draw:['bed0','bed3','bed1'],views:['俯视','侧视'],close:['rest','cloth'],real:'bedside',body:'枕头还在，床单堆在一头。走到床边才能看清转接器。地下的转运床连推把算上约 2.14 米，拐弯时要给推床的人也留出位置。'},
 {id:'pack',label:'搜救装备',en:'RESCUE KIT',draw:['pack4','helmet0','pack2'],views:['头盔','背包侧视'],close:['gear','gearcloth'],real:'hero',body:'镜头大多跟在搜救员身后，玩家看得最久的是背包和肩膀。救援包的粗拉链、织带和反光条都留在了背面，走廊里有一点侧光就能看出轮廓。'},
 {id:'patient',label:'蒙眼感染者',en:'PATIENT',draw:['patient0','patient1','patient2'],views:['正面','侧面'],close:['band','hand'],real:'porter',body:'隔着玻璃，最先看见的是眼睛上的纱布。走近以后才看得清病号服上的污迹和手指上的伤口。病案室里的感染者把手抬到耳边，隔着玻璃也能看到这个动作。'},
 {id:'van',label:'急救车',en:'AMBULANCE',draw:['van4','van1','van2'],views:['侧面','车头'],close:['truck','lamp'],real:'driver',body:'从病梯里出来，最先看到的是车灯。伤员在雨棚下交接，调度室却在车道另一头。最后还得绕到车尾，面对两扇后门确认撤离。'}
];
const subjects=all('#subjects button'),modes=all('#modes button');
let subject=0,mode=0;
const zoom=$('#zoom');
function visual(k,alt,c=''){return '<img class="'+c+'" loading="lazy" src="media/'+k+'.webp" alt="'+alt+'">'}
function displayArt(){
 const a=collection[subject],n='0'+(subject+1);
 press(subjects,subject);press(modes,mode);
 $('#assetCopy').textContent=a.body;
 $('#assetTitle').textContent=n+'　/　'+a.en;
 let body;
 if(mode===0){
  body='<div class="drawingFrame"></div><div class="title-block">'+a.label+'<small>B17　/　'+a.en+'</small></div>'
  +a.draw.map((d,i)=>visual(d,a.label+' · '+(['轴测图',...a.views][i]),['large','elevation','profile'][i])).join('')
  +['模型视图',...a.views].map((s,i)=>'<span class="lab">'+('ABC'[i])+'　'+s+'</span>').join('');
 }else if(mode===1)body=a.close.map((v,i)=>visual(v,a.label+(i?'局部细节':'材质预览'))).join('');
 else body=visual(a.real,a.label+'在关卡里的样子');
 $('#artboard').innerHTML='<div class="board '+a.id+' '+['draft','material','real'][mode]+'">'+body+'</div>';
}
subjects.forEach((b,i)=>b.onclick=()=>{subject=i;displayArt()});
modes.forEach((b,i)=>b.onclick=()=>{mode=i;displayArt()});
$('#artboard').onclick=$('#expand').onclick=()=>{
 $('#artZoom').innerHTML=$('#artboard').innerHTML;$('#artZoom').scrollLeft=0;
 zoom.showModal();document.body.style.overflow='hidden';
};
$('#closeArt').onclick=()=>zoom.close();
zoom.onclick=e=>{if(e.target===zoom||e.target.closest('.board'))zoom.close()};
zoom.onclose=()=>document.body.style.overflow='';
displayArt();