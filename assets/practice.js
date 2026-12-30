(() => {
  'use strict';
  const {get,set,$}=study, marks=get('marks'), search=new URLSearchParams(location.search);
  const all=Array.from(document.querySelectorAll('.drill'));
  const exam=search.has('paper');
  const scheme=[['填空',10,2],['单选',10,2],['判断',5,2],['简答',4,5],['计算',3,10]];
  const random=arr=>{
    const a=arr.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]}
    return a;
  };
  function generate() {
    const ids=scheme.flatMap(([type,n])=>{
      const pool=all.filter(e=>e.dataset.kind===type);
      const hard=random(pool.filter(e=>e.dataset.group==='综合变式'));
      const normal=random(pool.filter(e=>e.dataset.group!=='综合变式'));
      const a=normal.filter(e=>e.dataset.ch.startsWith('q')), b=normal.filter(e=>!a.includes(e));
      const part=Math.max(1,Math.min(a.length,Math.floor((n-1)*0.4)));
      return random([...a.slice(0,part),...b.slice(0,n-1-part),hard[0]]).map(e=>e.id);
    });
    return {ids,answers:{},scores:{},sent:false};
  }
  let p=get('paper');
  const chosen=exam?{}:get('chosen');
  const save=()=>set('paper',p);
  const group=el=>scheme.find(row=>row[0]===el.dataset.kind);
  function mark(el,value) {
    if (value==='clear') delete marks[el.id];else marks[el.id]=value;
    set('marks',marks);
    el.dataset.state=marks[el.id]||'todo';
    el.querySelector('.result').textContent=({done:'已掌握',wrong:'需复习'})[value]||'';
  }
  function showPick(el,value,grade) {
    for(const b of el.querySelectorAll('[data-pick]')) {
      b.setAttribute('aria-pressed',String(b.dataset.pick===value));
      b.classList.toggle('correct',!!grade && b.dataset.pick===el.dataset.key);
      b.classList.toggle('incorrect',!!grade && b.dataset.pick===value && b.dataset.pick!==el.dataset.key);
    }
  }
  function gradeSummary(){
    const count=p.ids.filter(id=>p.scores[id]!==undefined).length;
    const sum=p.ids.reduce((s,id)=>s+(p.scores[id]||0),0);
    $('meter').textContent=p.sent?'已得 '+sum+' / 100 分 · '+(32-count)+' 题待自评':'已记录 '+p.ids.filter(id=>p.answers[id]?.trim()).length+' / 32 题';
  }
  function examView(){
    if(!p.ids || p.ids.length!==32 || !p.ids.every(id=>$(id))) {p=generate();save()}
    document.querySelector('.intro').innerHTML='<div class="eyebrow">整卷自测　 /　 100 分</div><h1>'+(p.sent?'核分与解析':'综合自测')+'</h1><p>'+(p.sent?'选择和判断已计分。其余题目对照解析填写得分，未得满分的题会加入错题本。':'先独立作答。可以在纸上演算，记录框可选填。交卷后显示解析。')+'</p>';
    document.title='综合自测 · 量固复习';
    $('tools').hidden=true;
    document.querySelector('.exam-actions').hidden=!p.sent;
    const bank=$('bank'), els=p.ids.map($);
    bank.replaceChildren();bank.classList.add('exam-bank');
    const toc=document.createElement('nav');toc.className='toc';$('paper').append(toc);
    let num=0;
    for (const el of els) {
      const [kind,n,max]=group(el);
      if(!num)bank.insertAdjacentHTML('beforeend','<h2 id="s'+kind+'">'+kind+'　'+n+' × '+max+' 分</h2>');
      if(!num)toc.insertAdjacentHTML('beforeend','<a href="#s'+kind+'">'+kind+'</a>');
      num=num+1;
      el.querySelector('.qline').innerHTML='<b>'+kind+' '+num+'</b><span>'+max+' 分</span><span class="result"></span>';
      if(num===n)num=0;
      bank.append(el);
      const id=el.id, key=el.dataset.key, ans=p.answers[id], details=el.querySelector('details');
      el.querySelector('.mark').remove();details.hidden=!p.sent;
      if(key) {
        showPick(el,ans,p.sent);
        for(const b of el.querySelectorAll('[data-pick]')){
          b.disabled=p.sent;
          b.onclick=()=>{p.answers[id]=b.dataset.pick;showPick(el,b.dataset.pick,false);save();gradeSummary()};
        }
        if(p.sent){
          p.scores[id]=ans===key?max:0;
          el.querySelector('.result').textContent=ans===key?'正确 +'+max:ans?'答错 · 0 分':'未答 · 0 分';
        }
      } else {
        const box=document.createElement('textarea');box.placeholder='记录答案或推导要点';box.setAttribute('aria-label',kind+num+' 作答');box.value=ans||'';box.readOnly=p.sent;
        box.rows=kind==='填空'?1:4;
        box.oninput=()=>{p.answers[id]=box.value;save();gradeSummary()};el.insertBefore(box,details);
        if(p.sent){
          const label=document.createElement('label');label.textContent='自评得分　';
          const score=document.createElement('select');score.add(new Option('待自评',''));
          for(let j=0;j<=max;j++)score.add(new Option(j+' 分',j));
          score.value=p.scores[id]??'';
          score.onchange=()=>{
            if(score.value==='')delete p.scores[id];else p.scores[id]=Number(score.value);
            if (score.value!=='') set('marks',{...get('marks'),[id]:p.scores[id]===max?'done':'wrong'});
            save();gradeSummary();
          };
          label.append(score);el.append(label);
        }
      }
    }
    if(p.sent && !p.logged){
      for(const el of els)if(el.dataset.key)marks[el.id]=p.scores[el.id]?'done':'wrong';
      set('marks',marks);p.logged=true;save();
    }
    gradeSummary();
    if(!p.sent) {
      $('grade').innerHTML='<button class="btn mainbtn">交卷并核对答案</button>';
      $('grade').firstChild.onclick=()=>{
        const blanks=p.ids.filter(id=>!p.answers[id]?.trim()).length;
        if(!confirm('有 '+blanks+' 题未在网页记录。交卷后不能修改答案，确认交卷？'))return;
        p.sent=true;save();window.scrollTo({top:0,behavior:'instant'});location.reload();
      };
    }else $('grade').innerHTML='<a class="btn" href="#meter">查看得分 ↑</a> <a class="btn" href="exam.html">重组试卷</a>';
  }
  if(exam){examView();return}
  const ids=['chapter','group','state','kind','query'];
  for(const id of ids)$(id).value=search.get(id==='chapter'?'ch':id)||'';
  for(const el of all) {
    el.dataset.state=marks[el.id]||'todo';
    el.querySelector('.result').textContent=({done:'已掌握',wrong:'需复习'})[marks[el.id]]||'';
    if(chosen[el.id] && el.dataset.state==='done')showPick(el,chosen[el.id],true);
  }
  const match=(v,t)=>!v||v===t;
  function update(){
    let n=0,done=0;
    for(const el of all){
      const d=el.dataset;
      el.hidden=!(match($('chapter').value,d.ch)&&match($('group').value,d.group)&&match($('state').value,d.state)&&match($('kind').value,d.kind)&&el.textContent.toLowerCase().includes($('query').value.trim().toLowerCase()));
      if(!el.hidden){n++;if(d.state==='done')done++}
    }
    $('meter').textContent=n?'当前 '+n+' 题　 /　 已掌握 '+done+' 题':'没有匹配题目，可清空筛选。';
    $('shuffle').disabled=n===0;
  }
  for(const id of ids)$(id).oninput=update;
  $('reset').onclick=()=>{for(const id of ids)$(id).value='';update()};
  $('shuffle').onclick=()=>random(all.filter(el=>!el.hidden))[0]?.scrollIntoView();
  $('bank').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const el=b.closest('.drill'),d=b.dataset;
    if(d.pick){
      chosen[el.id]=d.pick;showPick(el,d.pick,true);
      mark(el,d.pick===el.dataset.key?'done':'wrong');
      el.querySelector('details').open=true;
    }else if(d.state){
      mark(el,d.state);
      if(d.state==='clear'){delete chosen[el.id];el.querySelector('details').open=false;showPick(el,null,false)}
    }
    set('chosen',chosen);
    // Keep the current card visible after grading, even when its status changes.
    const visible=all.filter(card=>!card.hidden);
    const done=visible.filter(card=>card.dataset.state==='done').length;
    $('meter').textContent='当前 '+visible.length+' 题　 /　 已掌握 '+done+' 题'+
      ($('state').value?' · 本轮保留已作答的题目，重新筛选时更新':'');
  };
  update();
})();
