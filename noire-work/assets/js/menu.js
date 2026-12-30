document.addEventListener('DOMContentLoaded', async () => {
  const root = document.querySelector('#menuDishes');
  const filters = document.querySelector('#menuFilters');
  if (!root) return;
  let dishes = [];
  let remoteLoaded = false;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  root.innerHTML = '<p class="form-note">جارٍ تحميل القائمة...</p>';
  const client = window.noireSupabase;
  if (client) {
    const { data, error } = await client.from('dishes').select('id,name_ar,name_en,description_ar,price,image_url,category_id,is_featured,category:categories(slug)').eq('is_available', true).order('sort_order');
    if (!error && data) { remoteLoaded = true; dishes = data.map(d => ({...d, name:d.name_ar, description:d.description_ar, image:d.image_url, category:d.category?.slug || ''})); }
  }
  if (!remoteLoaded) dishes = (window.NOIRE_DISHES || []).map(d => ({...d, category:d.category}));
  function render(category = 'all') {
    const rows = dishes.filter(d => category === 'all' || d.category === category || (category === 'main' && d.category === 'main'));
    root.innerHTML = rows.length ? rows.map(d => `<article class="dish-card"><div class="dish-image" style="background-image:url('${esc(d.image)}')"></div><div class="dish-info"><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p><div class="dish-bottom"><span>${Number(d.price).toLocaleString('en-US')} EGP</span><button class="add-btn" data-add="${esc(d.id)}" aria-label="إضافة للسلة">+</button></div></div></article>`).join('') : '<p class="form-note">لا توجد أصناف متاحة في هذا القسم حاليًا.</p>';
  }
  filters?.addEventListener('click', e => {
    const btn = e.target.closest('[data-category]'); if (!btn) return;
    filters.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); render(btn.dataset.category);
  });
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]'); if (!btn) return;
    addToCart(btn.dataset.add);
  });
  render();
});
