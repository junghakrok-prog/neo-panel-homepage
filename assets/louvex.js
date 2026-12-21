(()=>{
 const scope=document.querySelector('.lv');
 const joint=scope.querySelector('.lv-joint');
 const controls=scope.querySelectorAll('[data-fit]');
 for(const button of controls)button.onclick=()=>{
  joint.dataset.state=button.dataset.fit;
  for(const item of controls)item.setAttribute('aria-pressed',String(item===button));
 };
 const photo=scope.querySelector('.lv-render');
 const samples=[...scope.querySelectorAll('[data-coil]')];
 const cores=[...scope.querySelectorAll('[data-core]')];
 // 16색 모두 같은 입체 렌더(외판·요철 따라 찬 심재·내판), 겉 재질만 색 견본으로 바꿈(12-21)
 const woodOf={G0E050S:'light',G60330S:'medium',G60340S:'dark'};
 const byWood={light:'G0E050S',medium:'G60330S',dark:'G60340S'};
 const requested=new URLSearchParams(location.search).get('wood');
 let panel=cores[1],sample=samples.find(b=>b.dataset.coil===byWood[requested])||samples.find(b=>b.dataset.coil==='G0E050S');
 const miniImg=scope.querySelector('.lv-mini img');
 function render(){
  const glass=panel===cores[1],w=woodOf[sample.dataset.coil];
  const url=w?'img/p/louvex/wood-'+(glass?'':'eps-')+w+'.webp':'img/p/louvex/coil-'+sample.dataset.coil+'-'+(glass?'gw':'eps')+'.webp';
  const caption=panel.dataset.core+' · '+sample.textContent.trim().replace(/\s+/g,' ');
  if(photo.getAttribute('src')!==url){photo.src=url;miniImg.src=url;}
  photo.alt=caption+' 입체 렌더';
  scope.querySelector('output').textContent=caption;
  scope.querySelector('.lv-mini span').textContent=caption;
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
