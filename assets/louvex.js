(()=>{
 const scope=document.querySelector('.lv');
 const view=scope.querySelector('canvas'),ctx=view.getContext('2d');
 const samples=[...scope.querySelectorAll('[data-coil]')];
 const cores=[...scope.querySelectorAll('[data-core]')];
 let panel=cores[0],sample=samples[1];
 // Illustrative visible profile. No end locks or nominal thickness assumptions.
 function render(){
  const base=sample.dataset.color,kind=sample.dataset.kind,glass=panel===cores[1];
  const c=ctx; c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,1040,650);c.translate(1040,0);c.scale(-1,1);
  let seed=5163;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const point=(x,z,d=0)=>[143+1.25*x-.78*z,224-.21*x+.82*z+350*d];
  const path=points=>{c.beginPath();for(const p of points)c.lineTo(...p);c.closePath()};
  function paint(points,fill){path(points);c.fillStyle=fill;c.fill()}
  const profile=[[0,0]];
  for(let n=0;n<600;n+=100)profile.push([n+44,0],[n+44,36],[n+100,36],[n+100,0]);
  c.save();c.shadowColor='#14243545';c.shadowBlur=46;c.shadowOffsetY=23;
  paint([...profile.map(([x,z])=>point(x,z,1)),point(600,-68,1),point(0,-68,1)],'#485259');c.restore();
  function surface(x,end,z,height,shade){
   const p=point(x,z),q=point(end,height),delta=[q[0]-p[0],q[1]-p[1]];
   c.save(); c.transform(delta[0],delta[1],0,350,p[0],p[1]);
   c.beginPath();c.rect(0,0,1,1);c.clip();c.fillStyle=base;c.fillRect(0,0,1,1);
   for(let i=0;i<180;i++){
    const u=rand(),a=rand();
    c.fillStyle=i%2?'#fff':'#000';c.globalAlpha=rand()*(kind==='wood'?.14:.10);
    if(kind==='wood'){
     const v=rand()-.35;
     c.beginPath();c.ellipse(u,v,rand()*.013,.05+rand()*.65,.002,0,2*Math.PI);c.fill();
    }
    else c.fillRect(u,a,.014,kind==='metal'?.13:.005);
   }
   if(kind==='stripe')for(let i=0;i<7;i++){
    c.fillStyle='black';c.globalAlpha=.38;c.fillRect(i/7,0,.066,1);
   }
   const g=c.createLinearGradient(0,0,0,1);
   g.addColorStop(0,'#ffffff0b');g.addColorStop(.48,'#00000005');g.addColorStop(.84,'#ffffff27');g.addColorStop(1,'#ffffff0d');
   c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,1,1);
   c.fillStyle='#0c151e';c.globalAlpha=shade;c.fillRect(0,0,1,1);
   const edge=c.createLinearGradient(0,0,1,0);
   edge.addColorStop(0,'#00000033');edge.addColorStop(.18,'#00000000');edge.addColorStop(.96,'#00000000');edge.addColorStop(1,'#ffffff77');
   c.globalAlpha=1;c.fillStyle=edge;c.fillRect(0,0,1,1);c.restore();
  }
  for(let i=1;i<profile.length;i++){
   const [x,z]=profile[i-1],[x1,z1]=profile[i];
   if(z1<=z)surface(x,x1,z,z1,x===x1?.62:z?.02:.38);
  }
  // The fascia closes the end and the top cut reveals the core.
  paint([point(600,0),point(600,-68),point(600,-68,1),point(600,0,1)],'#424951');
  c.globalAlpha=.82;paint([point(600,0),point(600,-68),point(600,-68,1),point(600,0,1)],base);c.globalAlpha=1;
  const front=profile.map(([x,z])=>point(x,z));
  c.save();paint([...front,point(600,-68),point(0,-68)],glass?'#d0a24f':'#e3e0d9');c.clip();
  for(let i=0;i<18500;i++){
   const x=rand()*600,[u,v]=point(x,rand()*110-70);
   c.globalAlpha=.06+rand()*.28;c.fillStyle=i%3?'#fff':glass?'#6f4616':'#655e54';
   c.beginPath();c.ellipse(u,v,glass?rand()*6+.4:rand()*1.6+.4,glass?.38:1.2,rand()*3,0,Math.PI*2);c.fill();
  }
  c.restore();
  c.beginPath();front.forEach(p=>c.lineTo(...p));c.strokeStyle='#323b40';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(...point(0,-68));c.lineTo(...point(600,-68));c.lineTo(...point(600,-68,1));c.lineWidth=3;c.stroke();
  const mini=scope.querySelector('.lv-mini canvas');
  mini.getContext('2d').clearRect(0,0,mini.width,mini.height);
  mini.getContext('2d').drawImage(view,0,0,mini.width,mini.height);
  const caption=panel.dataset.core+' · '+sample.textContent.trim().replace(/\s+/g,' ');
  scope.querySelector('output').textContent=caption;
  scope.querySelector('.lv-mini span').textContent=caption;
  view.setAttribute('aria-label',caption+' 단면 예시');
  for(const b of [...cores,...samples])b.setAttribute('aria-pressed',String(b===sample||b===panel));
 }
 for(const b of samples)b.onclick=()=>{sample=b;render()};
 for(const b of cores)b.onclick=()=>{panel=b;render()};
 render();
 const mini=scope.querySelector('.lv-mini');
 const grid=scope.querySelector('.lv-cards');
 function position(){
  const rect=grid.getBoundingClientRect();
  mini.hidden=rect.top>80||rect.bottom<215||window.innerHeight<490;
 }
 addEventListener('scroll',position,{passive:true});
 addEventListener('resize',position);
 position();
})();
