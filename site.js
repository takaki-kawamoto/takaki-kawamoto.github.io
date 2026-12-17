document.documentElement.classList.add("js");
document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const en = document.documentElement.lang === 'en';
  const nav = $('#nav'), menu = $('.menu'), toc = $('.toc');
  const small = matchMedia('(max-width:940px)');
  function toggle(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick=()=>{toggle(!nav.classList.contains('open'));if(toc)toc.open=false;if(nav.classList.contains('open'))nav.querySelector('a').focus()};
  document.addEventListener('click', e=>{
    if(!menu.contains(e.target))toggle(false);
    if(toc && small.matches && (!toc.contains(e.target)|| e.target.closest('a')))toc.open=false;
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(nav.classList.contains('open')){toggle(false);menu.focus()}
    else if(toc && small.matches && toc.open){toc.open=false;toc.querySelector('summary').focus()}
  });
  const counterpart=document.querySelector('.language a:not([aria-current])');
  if(counterpart){
    const base=counterpart.getAttribute('href');
    const sync=()=>{
      const key=location.hash.slice(1);
      counterpart.setAttribute('href',base+(key && document.getElementById(key) && !['research','home','main-title'].includes(key)?'#'+key:''));
    };
    sync();window.addEventListener('hashchange',sync);
  }
  function resize(){toggle(false);if(toc)toc.open=!small.matches}
  resize();small.addEventListener('change',resize);
  if(toc){
    const items=[...toc.querySelectorAll('a')].map(a=>[a,$(a.hash)]).filter(v=>v[1]);
    let last;
    function watch(){
      const active=items.filter(([,h])=>h.getBoundingClientRect().top<=165).pop();
      const current=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3 ? items[items.length-1]?.[0] : active?.[0];
      if(current===last)return;
      last?.removeAttribute('aria-current');last=current;
      if(!current)return;
      current.setAttribute('aria-current','location');
      if(toc.open&&!small.matches){
        const y=current.offsetTop-toc.scrollTop;
        if(y<0||y+current.offsetHeight>toc.clientHeight)toc.scrollTop=current.offsetTop-toc.clientHeight*.45;
      }
    }
    window.addEventListener('scroll',watch,{passive:true});watch();
  }
  const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.append(toast);
  let timeout;
  async function copy(value){
    let ok=false;
    try{await navigator.clipboard.writeText(value);ok=true}
    catch{
      const prev=document.activeElement;
      const area=document.createElement('textarea');
      area.style.cssText='position:fixed;top:0;opacity:0';document.body.append(area);area.value=value;area.select();
      try{ok=document.execCommand('copy')}catch{}
      area.remove();prev.focus({preventScroll:true});
    }
    if(!ok){window.prompt(en?'Copy the text below':'以下をコピーしてください',value);return}
    toast.textContent=en?'Copied to clipboard':'コピーしました';clearTimeout(timeout);timeout=setTimeout(()=>toast.textContent='',2000);
  }
  const email=$('[data-email]');
  if(email){email.hidden=false;email.onclick=()=>copy($('#email').textContent.replace('◎','@'))}
  document.querySelectorAll('pre code').forEach(code=>{
    const b=document.createElement('button');b.textContent=en?'Copy':'コピー';b.setAttribute('aria-label',en?'Copy code':'コードをコピー');b.onclick=()=>copy(code.textContent.trim());code.parentNode.prepend(b);
  });
  const modal=$('dialog');
  if(modal && modal.showModal){
    const photo=modal.querySelector('img');
    document.querySelectorAll('.zoom').forEach(anchor=>anchor.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();photo.src=anchor.href;photo.alt=anchor.querySelector('img').alt;
      modal.showModal();
    });
    photo.onclick=e=>{
      const r=photo.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
      if(modal.classList.toggle('full'))modal.scrollTo(x*photo.width-innerWidth/2,y*photo.height-innerHeight/2);
    };
    modal.onclick=e=>{if(e.target===modal||e.target.closest('button'))modal.close()};
    modal.onclose=()=>{modal.classList.remove('full');photo.removeAttribute('src')};
  }
});
