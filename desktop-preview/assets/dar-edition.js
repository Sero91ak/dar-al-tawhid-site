(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const menu=document.querySelector('#darV8Sidebar');
  const root=document.querySelector('#pageRoot');
  if(!menu||!root)return;
  function animate(element,frames,duration,delay=0){
    if(reduced.matches||!element?.animate)return;
    element.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.72,.24,1)',fill:'backwards'});
  }
  function enter(){
    const home=document.body.classList.contains('dar-v8-home');
    const copy=home?document.querySelector('#darV8TopWelcome .v8-copy'):root.querySelector('.dar-v8-route-copy');
    animate(copy,[{opacity:.55,translate:'0 13px'},{opacity:1,translate:'0 0'}],440);
    if(home){
      document.querySelectorAll('#darFamilyApps .dar-stage-tv,#darFamilyApps .dar-stage-ios,#darFamilyApps .dar-stage-kids').forEach((el,i)=>
        animate(el,[{opacity:.25,translate:'0 14px',scale:.94},{opacity:1,translate:'0 0',scale:1}],540,i*80));
    }else{
      animate(root.querySelector('.dar-v8-route-visual'),[{scale:.88,opacity:.35},{scale:1,opacity:1}],530);
    }
    const selected=menu.querySelector('[aria-current]');
    animate(selected,[{translate:'-4px 0'},{translate:'0 0'}],310);
  }
  new MutationObserver(enter).observe(document.body,{attributes:true,attributeFilter:['data-dar-v8-route']});
  enter();
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('button:not(:disabled),a[href]');
    if(!button||!button.closest('#darV8Workspace,#darV8Sidebar,#darV8MobileDock,#darV8MoreSheet'))return;
    if(button.getBoundingClientRect().height>128)return;
    animate(button,[{scale:.965},{scale:1.014,offset:.6},{scale:1}],265);
  },{capture:true,passive:true});
})();