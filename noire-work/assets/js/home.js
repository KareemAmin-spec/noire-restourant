document.addEventListener('DOMContentLoaded', async () => {
  const root=document.querySelector('#featuredDishes'); if(!root)return;
  let dishes=[];
  if(window.noireSupabase){
    const {data,error}=await window.noireSupabase.from('dishes').select('id,name_ar,description_ar,price,image_url').eq('is_available',true).eq('is_featured',true).order('sort_order').limit(3);
    if(!error&&data?.length)dishes=data;
    if(!dishes.length){const fallback=await window.noireSupabase.from('dishes').select('id,name_ar,description_ar,price,image_url').eq('is_available',true).order('sort_order').limit(3);if(!fallback.error)dishes=fallback.data||[];}
  }
  if(!dishes.length)dishes=(window.NOIRE_DISHES||[]).slice(0,3).map(d=>({id:d.id,name_ar:d.name,description_ar:d.description,price:d.price,image_url:d.image}));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  root.innerHTML=dishes.map(d=>`<article class="dish-card reveal"><div class="dish-image" style="background-image:url('${esc(d.image_url)}')"></div><div class="dish-info"><h3>${esc(d.name_ar)}</h3><p>${esc(d.description_ar)}</p><div class="dish-bottom"><span>${Number(d.price).toLocaleString('en-US')} EGP</span><button class="add-btn" data-add="${esc(d.id)}" aria-label="إضافة للسلة">+</button></div></div></article>`).join('');
  root.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addToCart(b.dataset.add);});
  root.querySelectorAll('.reveal').forEach(el=>requestAnimationFrame(()=>el.classList.add('is-visible')));
});
