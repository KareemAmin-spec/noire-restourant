document.addEventListener('DOMContentLoaded',()=>{
  const header=document.querySelector('.site-header');
  const syncHeader=()=>header?.classList.toggle('is-scrolled',window.scrollY>32);
  syncHeader();window.addEventListener('scroll',syncHeader,{passive:true});
  const toggle=document.querySelector('.menu-toggle'),drawer=document.querySelector('.site-drawer'),backdrop=document.querySelector('.drawer-backdrop');
  const desktopQuery=window.matchMedia('(min-width: 851px)');
  const syncDesktopDrawer=()=>{
    if(!drawer)return;
    if(desktopQuery.matches){
      document.body.classList.remove('drawer-open');
      drawer.classList.remove('is-open');
      if(backdrop){backdrop.classList.remove('is-visible');backdrop.hidden=true}
      drawer.setAttribute('aria-hidden',document.body.classList.contains('desktop-drawer-collapsed')?'true':'false');
      const collapsed=document.body.classList.contains('desktop-drawer-collapsed');
      toggle?.setAttribute('aria-expanded',String(!collapsed));
      toggle?.setAttribute('aria-label',collapsed?'فتح القائمة الجانبية':'إغلاق القائمة الجانبية');
      const icon=toggle?.querySelector('i');
      icon?.classList.toggle('fa-bars',collapsed);
      icon?.classList.toggle('fa-xmark',!collapsed);
    }else{
      document.body.classList.remove('desktop-drawer-collapsed');
      drawer.setAttribute('aria-hidden',String(!drawer.classList.contains('is-open')));
      toggle?.setAttribute('aria-expanded',String(drawer.classList.contains('is-open')));
    }
  };
  const closeDrawer=()=>{drawer?.classList.remove('is-open');backdrop?.classList.remove('is-visible');document.body.classList.remove('drawer-open');drawer?.setAttribute('aria-hidden','true');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','فتح القائمة الجانبية');const icon=toggle?.querySelector('i');icon?.classList.remove('fa-xmark');icon?.classList.add('fa-bars');if(backdrop)backdrop.hidden=true};
  const openDrawer=()=>{if(!drawer)return;drawer.classList.add('is-open');if(backdrop){backdrop.hidden=false;requestAnimationFrame(()=>backdrop.classList.add('is-visible'))}document.body.classList.add('drawer-open');drawer.setAttribute('aria-hidden','false');toggle?.setAttribute('aria-expanded','true');toggle?.setAttribute('aria-label','إغلاق القائمة الجانبية');const icon=toggle?.querySelector('i');icon?.classList.remove('fa-bars');icon?.classList.add('fa-xmark')};
  toggle?.addEventListener('click',()=>{
    if(desktopQuery.matches){
      document.body.classList.toggle('desktop-drawer-collapsed');
      syncDesktopDrawer();
    }else{
      drawer?.classList.contains('is-open')?closeDrawer():openDrawer();
    }
  });
  desktopQuery.addEventListener?.('change',syncDesktopDrawer);
  syncDesktopDrawer();
  document.querySelectorAll('[data-drawer-close]').forEach(el=>el.addEventListener('click',closeDrawer));
  drawer?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeDrawer));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
  if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
  updateCartCount();
  const langBtn=document.querySelector('#languageBtn');
  langBtn?.addEventListener('click',()=>{const english=document.documentElement.lang!=='en';document.documentElement.lang=english?'en':'ar';document.documentElement.dir=english?'ltr':'rtl';langBtn.textContent=english?'AR':'EN';document.querySelectorAll('[data-ar][data-en]').forEach(el=>{el.textContent=english?el.dataset.en:el.dataset.ar});document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach(el=>el.placeholder=english?el.dataset.placeholderEn:el.dataset.placeholderAr);document.querySelectorAll('[data-ar-label][data-en-label]').forEach(el=>el.setAttribute('aria-label',english?el.dataset.enLabel:el.dataset.arLabel));document.querySelectorAll('title[data-ar][data-en]').forEach(el=>el.textContent=english?el.dataset.en:el.dataset.ar);localStorage.setItem('noire_language',english?'en':'ar');document.dispatchEvent(new CustomEvent('noire:languagechange',{detail:{language:english?'en':'ar'}}))});
  const saved=localStorage.getItem('noire_language');if(saved==='en'&&langBtn)langBtn.click();
});
function getCart(){try{const value=JSON.parse(localStorage.getItem('noire_cart')||'[]');return Array.isArray(value)?value.filter(x=>x&&x.id!==undefined&&Number.isInteger(Number(x.qty))&&Number(x.qty)>0).map(x=>({...x,qty:Math.min(50,Number(x.qty))})):[]}catch{return []}}
function saveCart(cart){localStorage.setItem('noire_cart',JSON.stringify(cart));updateCartCount()}
function updateCartCount(){const count=getCart().reduce((n,x)=>n+x.qty,0);document.querySelectorAll('#cartCount,#mobileCartCount').forEach(el=>el.textContent=count)}
function addToCart(id){const cart=getCart(),item=cart.find(x=>String(x.id)===String(id));if(item)item.qty=Math.min(50,item.qty+1);else cart.push({id:String(id),qty:1});saveCart(cart);toast('تمت إضافة الطبق إلى السلة')}
function toast(message){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');Object.assign(el.style,{position:'fixed',bottom:'25px',right:'25px',background:'#c7a46a',color:'#111',padding:'12px 20px',zIndex:50,fontSize:'12px',boxShadow:'0 8px 30px #0008',borderRadius:'2px',maxWidth:'calc(100vw - 32px)'});document.body.append(el)}el.textContent=message;el.style.opacity=1;clearTimeout(window.noireToastTimer);window.noireToastTimer=setTimeout(()=>el.style.opacity=0,2400)}
