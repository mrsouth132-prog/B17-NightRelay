'use strict';
const byId = id => document.getElementById(id);
let live = false, unlocked = false, closed = false;
function showState(message) {
  function status(id, label, ok) {
    let b = byId(id).querySelector('b');
    b.textContent = label;
    b.dataset.ok = ok;
  }
  status('start',live ? '已供电' : '未供电',live);
  status('west',unlocked ? '已打开' : '锁闭',unlocked);
  status('motor',closed ? '卷帘落下' : '卷帘升起',!closed);
  byId('motor').querySelector('span').textContent = closed ? '重新升起卷帘' : '启动甩干机';
  byId('latch').style.visibility = unlocked ? 'hidden' : 'visible';
  byId('roll').style.visibility = closed ? 'visible' : 'hidden';
  byId('power').setAttribute('fill',live ? '#1d8162' : '#aaa999');
  const clear = live && unlocked && !closed;
  for (let id of ['detour','legend']) {
    byId(id).setAttribute('stroke',clear ? '#16705a':'#b24c2d');
    byId(id).setAttribute('stroke-dasharray',clear?'none':'2 9');
  }
  byId('result').textContent=clear?'洗消廊已通行　/　38.9 m':live?'洗消廊受阻':'洗消层断电';
  byId('reason').textContent=message || (!live ? '电磁锁还没有复位。先去配电间恢复供电。' : !unlocked ? '从南侧绕到洗消廊内，打开尽头的西闩。' : closed ? '西闩已经打开，东口仍被卷帘挡住。' : '现在可以绕过主廊。多走 6.6 米，避开堵在廊中的追兵。');
}
byId('start').onclick=()=>{live=true;showState()};
byId('west').onclick=()=>{if(live) unlocked=true;showState(live?'':'无法开闩。西端电磁锁仍处于断电状态。')};
byId('motor').onclick=()=>{if(live)closed=!closed;showState(live?'':'甩干机没有电，卷帘不会落下。')};
byId('reset').onclick=()=>{live=unlocked=closed=false;showState()};
showState();
const video=document.querySelector('video');
if (video.dataset.film) {
  video.src=video.dataset.film;
  const times = [[0,'接诊厅'],[29,'东留观廊'],[69,'传递窗']];
  for (let [sec,name] of times) {
    const b=document.createElement('button');
    const clock=document.createElement('b');
    clock.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
    b.append(clock,'　'+name);
    b.onclick=()=>{video.currentTime=sec;video.play().catch(()=>{});video.scrollIntoView({block:'center'})};
    byId('chapters').append(b);
  }
} else {
  video.hidden=true;
  video.style.display='none';
  const poster=document.createElement('img');
  poster.src='media/entrance.jpg';
  poster.alt='接诊厅的搜救员与呼叫器';
  poster.style.cssText='display:block;width:100%;margin-top:28px';
  video.after(poster);
  byId('footage').textContent='实机画面 · 接诊厅。完整搜救录像正在录制。';
}