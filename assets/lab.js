(() => {
  'use strict';
  const {PI:p,sin,cos,sqrt,exp,abs,pow,log10}=Math;
  const teal='#08685e',red='#be4626',ink='#183838',muted='#647d76',line='#b9d2c9';
  const dot=(x,y,r=4,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const path=(points,c=teal,w=2,dash='',fill='none')=>'<polyline points="'+points.map(a=>a.join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" fill="'+fill+'" stroke-linejoin="round"/>';
  const text=(x,y,t,c=ink,size=13,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-size="'+size+'" fill="'+c+'">'+t+'</text>';
  function plot(x0,x1,y0,y1,xname,yname) {
    const X=x=>50+394*(x-x0)/(x1-x0),Y=y=>241-204*(y-y0)/(y1-y0);
    let s=text(50,20,yname,ink,14,'start')+text(444,289,xname,ink,14,'end');
    for(let j=0;j<=4;j++){
      let x=x0+(x1-x0)*j/4,y=y0+(y1-y0)*j/4;
      s+=path([[50,Y(y)],[444,Y(y)]],abs(y)<1e-7?muted:line,1)+text(43,Y(y)+4,+y.toFixed(2),muted,12,'end');
      s+=path([[X(x),37],[X(x),241]],abs(x)<1e-7?muted:line,1)+text(X(x),260,+x.toFixed(2),muted,12);
    }
    return {
      curve(fn,c=teal,start=x0,end=x1){
        const pts=[];
        for(let j=0;j<=240;j++){const x=start+(end-start)*j/240;pts.push([X(x),Y(fn(x))])}
        s+=path(pts,c,2.8);
      },
      point(x,y,c=red){s+=path([[X(x),241],[X(x),Y(y)]],c,1,'4 4')+dot(X(x),Y(y),5,c)},
      output:()=>s
    };
  }
  const settings={
    photo:['光子能量 / eV',0,4,.1,2.6],
    well:['量子数 n',1,6,1,2],
    phase:['相对相位 / π',0,2,.05,0],
    cell:['晶体结构',['简单立方','体心立方','面心立方','金刚石','NaCl','CsCl','钙钛矿'],0,0,2],
    zone:['构造步骤',['① 近邻','② 中垂线','③ 区界'],0,0,2],
    bragg:['点阵',['SC','BCC','FCC'],0,0,1],
    potential:['距离 r / σ',.95,2,.01,1.12],
    vacancy:['温度 / K',300,1500,10,900],
    chain:['质量比 M/m',1,6,.1,2],
    motion:['振动分支',['声学支','光学支'],0,0,1],
    mode:['维度',['一维','二维','三维'],0,0,1],
    cv:['约化温度',.02,1,.01,.2],
    dos:['维度',['一维','二维','三维'],0,0,1],
    fd:['温度 / K',0,1000,10,300],
    gap:['耦合模 / eV',0,.6,.02,.25],
    band:['ka / π',-1,1,.02,.3]
  };
  function render(name,v,h){
    let s='',desc='',g;
    if(name==='zone'){
      const pt=(j,r)=>[234+r*cos(p*j/6),147-r*sin(p*j/6)];
      for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
        let x=234+106*a,y=147+122*b+61*a;
        if(x>2&&x<468&&y>0&&y<285)s+=dot(x,y,2,line);
      }
      const polygon=Array.from({length:7},(_,i)=>pt(2*i,122/sqrt(3)));
      if(v===2)s+=path(polygon,teal,3,'','#c4e4d8');
      for(let j=1;j<12;j+=2){
        const [x,y]=pt(j,122),[a,b]=pt(j,61),[u,w]=pt(j+3,67);
        s+=path([[234,147],[x,y]],muted,1.25,'4 3')+dot(x,y,5);
        if(v>0)s+=path([[a+u-234,b+w-147],[a-u+234,b-w+147]],v===1?red:teal,1.2,'4 3');
      }
      s+=dot(234,147,4,red)+text(223,163,'Γ',ink,16)+text(365,92,'b₁ + b₂')+text(253,26,'b₂')+text(356,218,'b₁');
      if(v===2)s+=dot(...polygon[0],4,red)+text(319,151,'K',red,16)+dot(234,86,4,red)+text(220,79,'M',red,16);
      desc=['从 Γ 连到六个最近的倒格点。','在六条连线的中点作垂线，取包含 Γ 的一侧。','六条中垂线围成正六边形。M 是边中点，K 是顶点。'][v];
    }else if(name==='cell'){
      const project=([x,y,z])=>{
        const a=h*p/180,U=(x-.5)*cos(a)-(z-.5)*sin(a),V=(x-.5)*sin(a)+(z-.5)*cos(a);
        return [235+167*U,148+158*(.5-y)+64*V,V+.4*(y-.5)];
      };
      let atoms=[];
      const add=(x,y,z,c=teal)=>atoms.push([...project([x,y,z]),c]);
      for(let i=0;i<8;i++){
        const a=[i&1,(i>>1)&1,i>>2];add(...a);
        for(let j=0;j<3;j++)if(a[j]===0){
          const b=[...a];b[j]=1;s+=path([project(a).slice(0,2),project(b).slice(0,2)],muted,1.35);
          const m=[...a];m[j]=.5;if(v===4)add(...m,red);
        }
      }
      if([1,4,5,6].includes(v))add(.5,.5,.5,v===1?teal:red);
      if([2,3,4,6].includes(v))for(let j=0;j<3;j++)for(const n of [0,1]){
        const t=[.5,.5,.5];t[j]=n;add(...t,v===6?'#5368b2':teal);
      }
      if(v===3)for(const t of [[1,1,1],[1,3,3],[3,1,3],[3,3,1]])add(...t.map(a=>a/4));
      for(const [x,y,z,c] of atoms.sort((a,b)=>a[2]-b[2]))s+=dot(x,y,11+z*2,'white')+dot(x,y,10+z*2,c)+dot(x-3,y-3,2.4,'#ffffff88');
      desc=['仅顶角，折合 1 个原子，配位数 6。','顶角与体心等价，折合 2 个原子，配位数 8。','顶角与面心等价，折合 4 个原子，配位数 12。','两套错开四分之一体对角线的 FCC，折合 8 个碳原子，配位数 4。','绿色和橙色各构成一套 FCC，各折合 4 个离子，配位数 6。','异色离子不等价，简单立方点阵加双离子基元，配位数 8。','A 为绿，B 为橙，氧为蓝。6 个面心氧围成 B 位八面体。'][v];
    }else if(name==='motion'){
      const a=cos(h*p/180);
      s+=path([[20,145],[451,145]],line);
      for(let i=0;i<8;i++){
        const x=44+54*i,dx=a*(i%2?14:v?-14/3:14);
        s+=path([[x,104],[x,184]],muted,1,'4 3')+dot(x+dx,145,i%2?9:14,i%2?red:teal)+text(x,204,i%2?'m':'3m');
      }
      desc=v?'反相，重原子位移是轻原子的 −1/3，质心不动。':'同相、近等幅。这里以长波局部同相运动示意。';
    }else if(name==='bragg'){
      g=plot(0,180,0,1,'2θ / °','允许峰（等高示意）');
      const peaks=new Map();
      for(let i=1;i<=5;i++)for(let j=0;j<=i;j++)for(let k=0;k<=j;k++){
        const n=i*i+j*j+k*k,t=.154*sqrt(n)/.8;
        if(t>1 || (v===1&&(i+j+k)%2) || (v===2&&(i%2!==j%2||j%2!==k%2)))continue;
        if(!peaks.has(n))peaks.set(n,''+i+j+k);
      }
      const entries=[...peaks].sort((a,b)=>a[0]-b[0]);
      for(const [n] of entries)g.point(360*Math.asin(.154*sqrt(n)/.8)/p,.8,teal);
      desc='最先出现的四条峰为 '+entries.slice(0,4).map(a=>'('+a[1]+')').join('、')+'。';
    }else if(name==='photo'){
      g=plot(0,4,0,2,'hν / eV','最大初动能 / eV');g.curve(x=>x-2,teal,2);
      if(v>=2)g.point(v,v-2);
      desc=v<2?'频率低于阈值，无光电子。':'最大初动能为 '+(v-2).toFixed(2)+' eV。';
    }else if(name==='well'){
      g=plot(0,1,-2,2,'x / L','约化振幅与密度');
      const psi=x=>sqrt(2)*sin(p*x*v);
      g.curve(psi);g.curve(x=>psi(x)**2,red);
      desc='绿色为 √L ψ，橙色为 L|ψ|²。阱内有 '+(v-1)+' 个节点。';
    }else if(name==='phase'){
      g=plot(0,1,0,4,'x / L','L |ψ|²');
      g.curve(x=>sin(p*x)**2+sin(2*p*x)**2+2*cos(p*v)*sin(p*x)*sin(2*p*x));
      desc='左半区概率 '+(0.5+4*cos(v*p)/(3*p)).toFixed(3)+'。两种能量的概率始终各占一半。';
    }else if(name==='potential'){
      g=plot(.95,2.35,-1.2,2.0,'r / σ','U / ε');
      const u=x=>4*(x**-12-x**-6);g.curve(u);g.point(v,u(v));
      desc='U / ε = '+u(v).toFixed(3)+'。平衡间距为 1.122σ，当前为'+(v<pow(2,1/6)?'斥力':'引力')+'。';
    }else if(name==='vacancy'){
      g=plot(300,1500,-20,0,'T / K','log₁₀ c');
      const c=x=>-1/(8.61733e-5*x);g.curve(x=>c(x)*log10(Math.E));g.point(v,c(v)*log10(Math.E));
      desc='平衡空位浓度约 '+exp(c(v)).toExponential(2)+'。';
    }else if(name==='chain'){
      g=plot(-1,1,0,2,'qa / π','约化角频率');
      const w=(x,n)=>sqrt(Math.max(0,1+1/v+n*sqrt(Math.max(0,(1+1/v)**2-4/v*sin(p*x/2)**2))));
      g.curve(x=>w(x,-1));g.curve(x=>w(x,1),red);
      desc='绿色声学支，橙色光学支。区边界频率比为 '+sqrt(v).toFixed(2)+'。';
    }else if(name==='mode'||name==='dos'){
      const phonon=name==='mode',n=phonon?v:(v-1)/2;
      g=plot(0,2,0,4,phonon?'ω / ω₀':'E / E₀','相对态密度');
      g.curve(x=>pow(x,n),teal,n<0?1/16:0);
      desc='幂指数 '+n+'。'+(n<0?'带底处发散，图中截去超出范围部分。':n===0?'横轴增大，态密度不变。':'曲线从原点向上增长。');
    }else if(name==='fd'){
      g=plot(-.4,.4,0,1,'E − μ / eV','占据概率');
      g.curve(x=>v===0?(x===0?.5:x<0?1:0):1/(exp(x/(8.61733e-5*v))+1));
      desc=v?'E = μ 时占据率为 1/2。热能标度约 '+(.0861733*v).toFixed(1)+' meV。':'零温极限为阶跃，图中取边界的极限中值。';
    }else if(name==='cv'){
      g=plot(0,1,0,1,'T / Θ','Cᵥ / 3NkB');
      const ein=x=>x>100?0:(x/(2*Math.sinh(x/2)))**2;
      const E=t=>!t?0:ein(1/t);
      function D(t){
        if(!t)return 0;
        let a=0;for(let j=0;j<240;j++){const y=(j+.5)/240;a+=3*y*y*ein(y/t)}
        return a/240;
      }
      g.curve(D);g.curve(E,red);g.point(v,D(v),teal);g.point(v,E(v),red);
      desc='德拜（绿）'+D(v).toFixed(4)+'，爱因斯坦（橙）'+E(v).toFixed(4)+'。';
    }else if(name==='gap'){
      g=plot(-1,1,-1.2,1.2,'偏离简并点的约化波矢','相对能量 / eV');
      g.curve(x=>sqrt(x*x+v*v));g.curve(x=>-sqrt(x*x+v*v),red);desc='区界开隙 2|Vɢ| = '+(2*v).toFixed(2)+' eV。';
    }else if(name==='band'){
      g=plot(-1,1,-1,1,'ka / π','归一化能量与速度');
      const E=x=>-cos(p*x),V=x=>sin(p*x);
      g.curve(E);g.curve(V,red);g.point(v,E(v),teal);g.point(v,V(v),red);
      desc='绿色 E/(2J)，橙色 ℏv/(2Ja)。'+(abs(v)===.5?'曲率为零，有效质量倒数为零。':abs(v)<.5?'曲率为正，有效质量为正。':'曲率为负，有效质量为负。');
    }
    return ['<svg viewBox="0 0 470 298" role="img" aria-label="'+desc+'">'+(g?g.output():s)+'</svg>',desc];
  }
  for(const node of document.querySelectorAll('[data-graph]')){
    const id=node.dataset.graph,[title,min,max,step,initial]=settings[id];
    let v=initial,h=id==='cell'?32:0;
    const figure=document.createElement('div'),bar=document.createElement('div'),cap=document.createElement('div');
    bar.className='controls';cap.className='caption';cap.setAttribute('aria-live','polite');
    function draw(){
      const [s,d]=render(id,v,h);figure.innerHTML=s;cap.textContent=d;
      [...bar.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===v)));
    }
    function slider(label,lo,hi,inc,x,fn){
      const l=document.createElement('label');
      l.innerHTML=label+' <output>'+x+'</output><input type="range" min="'+lo+'" max="'+hi+'" step="'+inc+'" value="'+x+'" aria-label="'+label+'">';
      l.lastChild.oninput=e=>{l.querySelector('output').value=e.target.value;fn(+e.target.value);draw()};
      bar.append(l);
    }
    if(Array.isArray(min))min.forEach((label,i)=>{
      const b=document.createElement('button');b.textContent=label;b.onclick=()=>{v=i;draw()};bar.append(b);
    });
    else slider(title,min,max,step,v,x=>v=x);
    if(id==='cell')slider('旋转角 / °',0,180,1,h,x=>h=x);
    if(id==='motion')slider('相位 / °',0,360,2,h,x=>h=x);
    node.append(figure,bar,cap);draw();
  }
})();
