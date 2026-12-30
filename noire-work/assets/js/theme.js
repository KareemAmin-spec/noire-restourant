(()=>{
 const KEY='noire_theme';
 const saved=localStorage.getItem(KEY);
 const preferred=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
 const apply=(theme)=>{
  document.documentElement.dataset.theme=theme;
  const light=theme==='light';
  document.querySelectorAll('#themeToggle').forEach(btn=>{
   const icon=btn.querySelector('i'); if(icon){icon.classList.toggle('fa-sun',!light);icon.classList.toggle('fa-moon',light);}
   const label=light?'تفعيل الوضع الداكن':'تفعيل الوضع الفاتح';
   btn.setAttribute('aria-label',label);btn.setAttribute('title',label);
  });
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content='#171717';
 };
 const toggle=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem(KEY,next);apply(next)};
 apply(saved==='light'||saved==='dark'?saved:preferred);
 document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('#themeToggle').forEach(btn=>btn.addEventListener('click',toggle));
  apply(document.documentElement.dataset.theme);
 });
})();
