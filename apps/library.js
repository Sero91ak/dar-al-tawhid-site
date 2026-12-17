(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.querySelector('dialog');
  const links = [...document.querySelectorAll('nav a')];
  const quick=document.querySelector('#quick');
  if (/Android/i.test(navigator.userAgent)) quick.href='#android';
  else if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)) quick.href='#ios';
  if(quick.hash){quick.hidden=false;quick.textContent=quick.hash==='#ios'?'Für iOS ↓':'Für Android ↓'}
  let active;
  function motion(el,frames,duration=420) {
    if (!reduced.matches && el.animate) el.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)'});
  }
  function swipe(el, move) {
    let point;
    el.addEventListener('touchstart', e => { point = e.touches.length===1 ? e.touches[0] : null },{passive:true});
    el.addEventListener('touchend', e => {
      if(!point) return;
      const end=e.changedTouches[0], dx=end.clientX-point.clientX;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-point.clientY)*1.6) move(dx<0?1:-1);
      point=null;
    },{passive:true});
  }
  for(const gallery of document.querySelectorAll('.gallery')){
    const screens=[...gallery.querySelectorAll('.screen')];
    const dots=[...gallery.querySelectorAll('[data-slide]')];
    let index=0;
    const peeks=[];
    if(gallery.closest('#ios,#kids')){
      for(const step of [-1,1]){
        const b=document.createElement('button');
        b.className='peek';b.dataset.step=step;
        b.tabIndex=-1;b.setAttribute('aria-hidden','true');
        gallery.querySelector('.screens').append(b);
        peeks.push(b);
      }
    }
    function updatePeeks(){
      const phones=screens.slice(0,3);
      for(const b of peeks){
        b.hidden=index>=3;
        const other=phones[(index+Number(b.dataset.step)+3)%3];
        b.replaceChildren(other.querySelector('img').cloneNode());
      }
    }
    updatePeeks();
    function enlarge(){
      const src=screens[index].querySelector('img');
      const img=viewer.querySelector('img');
      img.src=src.src; img.alt=src.alt;
      viewer.querySelector('output').textContent=gallery.querySelector('output').textContent;
    }
    function show(i){
      const direction=i>index?1:-1;
      index=(i+screens.length)%screens.length;
      screens.forEach((s,j)=>{s.hidden=j!==index;dots[j].setAttribute('aria-pressed',String(j===index))});
      gallery.querySelector('output').textContent=dots[index].getAttribute('aria-label');
      updatePeeks();
      if(viewer.open) enlarge();
      motion(viewer.open ? viewer.querySelector('img') : screens[index],
        [{opacity:.3,transform:'translateX('+direction*28+'px) rotateY('+direction*7+'deg) scale(.96)'},{opacity:1,transform:'none'}]);
    }
    const move=step=>show(index+step);
    gallery.querySelectorAll('.controls,.pips').forEach(el=>el.hidden=false);
    gallery.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.dataset.step)move(Number(button.dataset.step));
      else if(button.dataset.slide)show(Number(button.dataset.slide));
      else {
        active={move,focus:()=>screens[index].focus({preventScroll:true})};
        enlarge(); viewer.showModal();
      }
    });
    gallery.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
      if(e.target.matches('.screen'))screens[index].focus({preventScroll:true});
      if(e.target.matches('[data-slide]'))dots[index].focus({preventScroll:true});
    });
    swipe(gallery.querySelector('.screens'),move);
  }
  viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>active.move(Number(b.dataset.step)));
  viewer.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')active.move(e.key==='ArrowLeft'?-1:1)};
  viewer.onclose=()=>active?.focus();
  swipe(viewer,step=>active.move(step));
  const sections=links.map(a=>document.querySelector(a.hash));
  let last=-1, pending=false;
  function sync(){
    pending=false;
    const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
    let current=0;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=innerHeight*.42||bottom)current=i});
    if(current===last)return;
    last=current;
    links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    const a=links[current], row=a.parentElement;
    if(row.scrollWidth>row.clientWidth)row.scrollLeft=a.offsetLeft-row.clientWidth/2+a.offsetWidth/2;
  }
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(sync)}},{passive:true});
  sync();
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        const el=entry.target;
        motion(el.querySelector('.copy'),[{opacity:.25,transform:'translateY(22px)'},{opacity:1,transform:'none'}],600);
        motion(el.querySelector('.screens'),[{opacity:.35,transform:'scale(.92) translateY(28px)'},{opacity:1,transform:'none'}],850);
        observer.unobserve(el);
      }
    },{threshold:.12});
    document.querySelectorAll('.scene').forEach(s=>observer.observe(s));
  }
})();