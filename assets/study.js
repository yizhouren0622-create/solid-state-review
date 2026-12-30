'use strict';
const study = (() => {
  const ram = {};
  function get(key) {
    try { return JSON.parse(localStorage.getItem('lg8.'+key)) || ram[key] || {}; }
    catch { return ram[key] || {}; }
  }
  function set(key,v) {
    ram[key] = v;
    try { localStorage.setItem('lg8.'+key,JSON.stringify(v)); }
    catch {
      if (!document.querySelector('#volatile')) {
        const p=document.createElement('p'); p.id='volatile'; p.className='note';
        p.textContent='浏览器未允许保存记录，离开本页后进度可能丢失。';
        document.querySelector('main').prepend(p);
      }
    }
  }
  const $ = id=>document.getElementById(id);
  if ($('wrongs')) $('wrongs').textContent=Object.values(get('marks')).filter(v=>v==='wrong').length;
  if ($('fresh')) {
    const p=get('paper');
    $('resume').textContent=p.ids ? (p.sent?'已有交卷记录，可继续核分或重新组卷。':'已保存一份未交答卷，点击进入自测继续。'):'首次进入会生成一份试卷。';
    $('fresh').onclick=()=>{
      if (p.ids && !confirm('替换上次的答卷与自评分数？错题本会保留。')) return;
      set('paper',{});location.href='practice.html?paper=1';
    };
  }
  if ($('mask')) $('mask').onclick=()=>{
    const masked=document.querySelector('.quick').classList.toggle('masked');
    $('mask').textContent=masked?'全部显示':'遮住要点';
    for(const row of document.querySelectorAll('.flash')) {
      const key=row.querySelector('div');
      row.querySelector('button')?.remove();
      key.hidden=masked;
      if(!masked)continue;
      const btn=document.createElement('button');btn.textContent='揭晓';btn.setAttribute('aria-expanded','false');
      btn.onclick=()=>{key.hidden=!key.hidden;btn.textContent=key.hidden?'揭晓':'再背一次';btn.setAttribute('aria-expanded',String(!key.hidden))};
      row.insertBefore(btn,key);
    }
  };
  document.querySelectorAll('.toplink').forEach(a=>a.onclick=e=>{e.preventDefault();window.scrollTo(0,0)});
  return {get,set,$};
})();
