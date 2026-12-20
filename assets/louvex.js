(()=>{
 const scope=document.querySelector('.lv');
 const joint=scope.querySelector('.lv-joint');
 const controls=scope.querySelectorAll('[data-fit]');
 for(const button of controls)button.onclick=()=>{
  joint.dataset.state=button.dataset.fit;
  for(const item of controls)item.setAttribute('aria-pressed',String(item===button));
 };
 const view=scope.querySelector('canvas'),ctx=view.getContext('2d',{willReadFrequently:true});
 const samples=[...scope.querySelectorAll('[data-coil]')];
 const cores=[...scope.querySelectorAll('[data-core]')];
 const natural=scope.querySelector('[data-natural]');
 const woods=[...scope.querySelectorAll('[data-wood]')];
 const photo=scope.querySelector('.lv-render');
 const requested=new URLSearchParams(location.search).get('wood');
 const wood=new Image();
 let panel=cores[1],sample=woods.find(b=>b.dataset.wood===requested)||natural;
 // 600 mm module. Fold radii, hooks and liner offsets are schematic.
 const tongue=[[-56,-10],[-56,0],[-10,0],[-10,34],[-7,34],[0,12],[-8,9],[-8,0],[0,0]];
 const profile=[[0,0]];
 for(let n=0;n<500;n+=100)profile.push([n+44,0],[n+44,36],[n+100,36],[n+100,0]);
 profile.push([544,0]);
 const hood=[[544,-10],[544,0],[544,17],[547,20],[544,23],[544,36],[600,36],[600,12],[592,9],[594,2]];
 const liner=[[544,-54],[524,-54],[524,-61],[-76,-61],[-76,-54],[-56,-54],[-56,-47]];
 const core=[[-56,0],...profile,[544,-54],[524,-54],[524,-61],[-56,-61]];
 woods[1].dataset.kind=woods[2].dataset.kind='wood';
 woods[1].dataset.color='#795a40';woods[2].dataset.color='#342524';
 const textures=new Map();
 const corePhotos={gw:new Image(),eps:new Image()};
 for(const [k,im] of Object.entries(corePhotos)){im.onload=()=>render();im.src='img/p/louver/core-photo-'+k+'.jpg';}
 function render(){
  const finish=sample.dataset.wood;
  const showPhoto=!!finish;
  photo.hidden=!showPhoto;
  view.hidden=showPhoto;
  if(showPhoto){
   const url='img/p/louvex/wood-'+(panel===cores[1]?'':'eps-')+finish+'.webp';
   if(photo.getAttribute('src')!==url)photo.src=url;
   photo.alt=(sample.dataset.name||sample.textContent)+' 적용 예시';
  }
  const base=sample.dataset.color,kind=sample.dataset.kind,glass=panel===cores[1];
  const c=ctx; c.setTransform(1.5,0,0,1.5,0,0);c.fillStyle='#f1f2f0';c.fillRect(0,0,1040,650);
  let seed=5163;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const point=(x,z,d=0)=>[128+1.4*x-.46*z,147+1.25*z+383*d];
  const path=points=>{c.beginPath();for(const p of points)c.lineTo(...p);c.closePath()};
  function paint(points,fill){path(points);c.fillStyle=fill;c.fill()}
  function seam(line,color,width){
   c.beginPath();line.forEach(([x,z])=>c.lineTo(...point(x,z)));
   c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.stroke();
  }
  function sweep(line,colors){
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    paint([point(...a),point(...b),point(...b,1),point(...a,1)],colors[(i-1)%colors.length]);
   }
  }
  c.save();c.shadowColor='#14243545';c.shadowBlur=42;c.shadowOffsetY=21;
  paint(core.map(([x,z])=>point(x,z,1)),'#485259');c.restore();
  sweep(liner,['#687378','#303942','#939ca1','#56626a']);
  sweep([[544,-54],[544,0]],['#9a8d79']);
  sweep(tongue.slice(1,7),['#635d56','#303940','#d8d7cf','#837a69','#37332e']);
  sweep(hood.slice(1,6),['#50483e','#736854','#40382f','#4c443a']);
  sweep(hood.slice(6).reverse(),['#63594d','#a29b8c']);
  surface(544,600,36,36,.02);
  surface(600,600,36,12,.55);
  function surface(x,end,z,height,shade){
   const p=point(x,z),q=point(end,height),delta=[q[0]-p[0],q[1]-p[1]];
   c.save(); c.transform(delta[0],delta[1],0,383,p[0],p[1]);
   c.beginPath();c.rect(0,0,1,1);c.clip();c.fillStyle=base;c.fillRect(0,0,1,1);
   if(sample===natural && wood.naturalWidth){
    // Sample the actual face and recess strips, accounting for camera perspective.
    const rib=Math.floor((x===end?x-1:x)/100);
    const key=rib*2+Number(z>0);
    if(!textures.has(key)){
     const grain=document.createElement("canvas");grain.width=90;grain.height=620;
     const gctx=grain.getContext("2d",{willReadFrequently:true});
     const strips=z===0?[[110,151,152,191],[272,321,291,325],[438,478,422,451]]:
       [[162,253,206,277],[339,424,339,405],[510,590,466,535]];
     const [l,r,L,R]=strips[rib%3];
     const sy=111+(rib>=3?86:0);
     for(let i=0;i<620;i++){
      const t=(sy+i-101)/735;
      const left=l+(L-l)*t,right=r+(R-r)*t;
      gctx.drawImage(wood,left,sy+i,right-left,1,0,i,90,1);
     }
     textures.set(key,grain);
    }
    c.drawImage(textures.get(key),0,0,1,1);
   } else {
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
   }
   const g=c.createLinearGradient(0,0,0,1);
   g.addColorStop(0,'#ffffff0b');g.addColorStop(.48,'#00000005');g.addColorStop(.84,'#ffffff27');g.addColorStop(1,'#ffffff0d');
   c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,1,1);
   c.fillStyle='#0c151e';c.globalAlpha=sample===natural?shade*.7:shade;c.fillRect(0,0,1,1);
   const edge=c.createLinearGradient(0,0,1,0);
   edge.addColorStop(0,'#00000033');edge.addColorStop(.18,'#00000000');edge.addColorStop(.96,'#00000000');edge.addColorStop(1,'#ffffff77');
   c.globalAlpha=1;c.fillStyle=edge;c.fillRect(0,0,1,1);c.restore();
  }
  for(let i=1;i<profile.length;i++){
   const [x,z]=profile[i-1],[x1,z1]=profile[i];
   if(z1<=z)surface(x,x1,z,z1,x===x1?.62:z?.02:.38);
  }
  // 심재 = 사장님 실물 사진(그라스울·EPS 준불연, 앱 src/assets/cores 와 같은 파일) — 손으로 그린 알갱이 금지(12-21)
  const corePhoto=corePhotos[glass?'gw':'eps'];
  c.save();paint(core.map(([x,z])=>point(x,z)),glass?'#c2a161':'#7a7b81');
  if(corePhoto.naturalWidth){c.clip();const pat=c.createPattern(corePhoto,'repeat');pat.setTransform(new DOMMatrix().scale(glass?.3:.16));c.fillStyle=pat;c.globalAlpha=1;c.fillRect(0,0,1040,650);}
  c.restore();
  seam(profile,'#413b35',2);
  for(const line of [liner,tongue,hood]){
   seam(line,'#232f36',3.4);
   seam(line,'#b4bfc2',.95);
  }
  const mini=scope.querySelector('.lv-mini canvas');
  mini.getContext('2d').clearRect(0,0,mini.width,mini.height);
  mini.getContext('2d').drawImage(view,0,0,mini.width,mini.height);
  const caption=panel.dataset.core+' · '+(sample.dataset.name||sample.textContent.trim().replace(/\s+/g,' '));
  scope.querySelector('output').textContent=caption;
  scope.querySelector('.lv-mini span').textContent=caption;
  view.setAttribute('aria-label',caption+' 단면 예시');
  for(const b of [...cores,...woods,...samples])b.setAttribute('aria-pressed',String(b===sample||b===panel));
 }
 render();view.dataset.texture='ready';
 for(const b of [...woods,...samples])b.onclick=()=>{sample=b;render()};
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
(()=>{
 const box=document.querySelector('.lv-box'); if(!box||!box.showModal)return;
 const list=[...document.querySelectorAll('.lv-zoom')], img=box.querySelector('img');
 let at=0;
 const show=i=>{at=(i+list.length)%list.length;const b=list[at];img.src=b.dataset.big;img.alt=b.dataset.name+' '+b.dataset.code+' 견본';
  box.querySelector('b').textContent=b.dataset.name;box.querySelector('small').textContent=b.dataset.code;box.querySelector('.lv-box-n').textContent=(at+1)+' / '+list.length};
 list.forEach((b,i)=>b.onclick=()=>{show(i);box.showModal()});
 box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(at+Number(b.dataset.step)));
 box.querySelector('[data-close]').onclick=()=>box.close();
 box.addEventListener('click',e=>{if(e.target===box)box.close()});
 box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});
 let x0=null;img.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 img.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)show(at+(d<0?1:-1));x0=null});
})();
