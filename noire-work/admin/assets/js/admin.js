(() => {
  const k='noire_theme'; const apply=t=>{document.documentElement.dataset.theme=t;localStorage.setItem(k,t)};
  apply(localStorage.getItem(k)||'dark'); document.querySelector('#themeToggle')?.addEventListener('click',()=>apply(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  const parts=location.pathname.split('/').filter(Boolean); const current=parts.length>1?parts[parts.length-1]:'index'; document.querySelector(`[data-page=\"${current}\"]`)?.classList.add('active');
})();
const db=window.noireSupabase;
const $=s=>document.querySelector(s);
const msg=(text,bad=false)=>{const el=$('#adminMessage');if(el){el.textContent=text;el.style.color=bad?'#d98c78':'var(--gold)';}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusOptions={pending:'معلق',confirmed:'مؤكد',cancelled:'ملغي',completed:'مكتمل',accepted:'تم القبول',preparing:'قيد التجهيز',ready:'جاهز'};
let categories=[];
(async()=>{
  try{
    const {data:{user},error}=await db.auth.getUser(); if(error||!user){location.href='/admin/login/';return;}
    const {data:admin,error:adminError}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
    if(adminError||!admin){await db.auth.signOut();location.href='/admin/login/';return;}
    $('#adminWelcome').textContent=`مرحبًا، ${user.email}`;
    $('#logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();location.href='/admin/login/';});
    await refresh();
  }catch(e){msg(e.message||'حدث خطأ أثناء تحميل لوحة التحكم.',true);}
})();
async function refresh(){
  const [catRes,dishRes,resRes,orderRes]=await Promise.all([
    db.from('categories').select('*').order('sort_order'),
    db.from('dishes').select('*,category:categories(name_ar)').order('sort_order'),
    db.from('reservations').select('*').order('created_at',{ascending:false}).limit(100),
    db.from('orders').select('*,order_items(*)').order('created_at',{ascending:false}).limit(100)
  ]);
  for(const r of [catRes,dishRes,resRes,orderRes])if(r.error)throw r.error;
  categories=catRes.data||[]; const dishes=dishRes.data||[], reservations=resRes.data||[], orders=orderRes.data||[];
  if($('#ordersCount'))$('#ordersCount').textContent=orders.length;
  if($('#reservationsCount'))$('#reservationsCount').textContent=reservations.filter(x=>x.status==='pending').length;
  if($('#dishesCount'))$('#dishesCount').textContent=dishes.filter(x=>x.is_available).length;
  if($('#dishCategory'))$('#dishCategory').innerHTML=categories.map(c=>`<option value="${c.id}">${esc(c.name_ar)}</option>`).join('');
  if($('#categoriesList'))$('#categoriesList').innerHTML=categories.length?`<table><thead><tr><th>القسم</th><th>المعرّف</th><th>الحالة</th></tr></thead><tbody>${categories.map(c=>`<tr><td>${esc(c.name_ar)}</td><td>${esc(c.slug)}</td><td>${c.is_active?'نشط':'مخفي'}</td></tr>`).join('')}</tbody></table>`:'لا توجد أقسام بعد.';
  if($('#dishesList'))$('#dishesList').innerHTML=dishes.length?`<table><thead><tr><th>الصنف</th><th>القسم</th><th>السعر</th><th>متاح</th><th>إجراء</th></tr></thead><tbody>${dishes.map(d=>`<tr><td>${esc(d.name_ar)}</td><td>${esc(d.category?.name_ar||'—')}</td><td>${d.price} EGP</td><td><input type="checkbox" data-available="${d.id}" ${d.is_available?'checked':''}></td><td><button type="button" data-delete-dish="${d.id}">حذف</button></td></tr>`).join('')}</tbody></table>`:'لا توجد أصناف.';
  if($('#reservationsList'))$('#reservationsList').innerHTML=reservations.length?`<table><thead><tr><th>العميل</th><th>الهاتف</th><th>الموعد</th><th>الأفراد</th><th>الحالة</th></tr></thead><tbody>${reservations.map(r=>`<tr><td>${esc(r.customer_name)}</td><td>${esc(r.phone)}</td><td>${esc(r.reservation_date)} ${esc(r.reservation_time)}</td><td>${r.guests}</td><td>${statusSelect(r.id,r.status,'reservation')}</td></tr>`).join('')}</tbody></table>`:'لا توجد حجوزات حتى الآن.';
  if($('#ordersList'))$('#ordersList').innerHTML=orders.length?`<table><thead><tr><th>العميل</th><th>الهاتف</th><th>العنوان</th><th>الإجمالي</th><th>الأصناف</th><th>الحالة</th></tr></thead><tbody>${orders.map(o=>`<tr><td>${esc(o.customer_name)}</td><td>${esc(o.phone)}</td><td>${esc(o.address)}</td><td>${o.subtotal} EGP</td><td>${(o.order_items||[]).map(i=>`${esc(i.dish_name_snapshot)} × ${i.quantity}`).join('، ')}</td><td>${statusSelect(o.id,o.status,'order')}</td></tr>`).join('')}</tbody></table>`:'لا توجد طلبات حتى الآن.';
}
function statusSelect(id,current,type){const values=type==='order'?['pending','accepted','preparing','ready','completed','cancelled']:['pending','confirmed','cancelled','completed'];return `<select data-status-id="${id}" data-status-type="${type}">${values.map(v=>`<option value="${v}" ${current===v?'selected':''}>${statusOptions[v]}</option>`).join('')}</select>`;}
$('#categoryForm')?.addEventListener('submit',async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.currentTarget));try{const {error}=await db.from('categories').insert({name_ar:v.name_ar,name_en:v.name_en||null,slug:v.slug});if(error)throw error;e.currentTarget.reset();await refresh();msg('تمت إضافة القسم.');}catch(err){msg(err.message,true);}});
$('#dishForm')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,v=Object.fromEntries(new FormData(f));try{const {error}=await db.from('dishes').insert({name_ar:v.name_ar,category_id:v.category_id,price:Number(v.price),image_url:v.image_url||null,description_ar:v.description_ar||null,is_available:f.elements.is_available.checked});if(error)throw error;f.reset();await refresh();msg('تمت إضافة الصنف.');}catch(err){msg(err.message,true);}});
document.addEventListener('change',async e=>{const a=e.target.closest('[data-available]');const s=e.target.closest('[data-status-id]');try{if(a){const {error}=await db.from('dishes').update({is_available:a.checked}).eq('id',a.dataset.available);if(error)throw error;await refresh();msg('تم تحديث حالة الصنف.');}else if(s){const table=s.dataset.statusType==='order'?'orders':'reservations';const {error}=await db.from(table).update({status:s.value}).eq('id',s.dataset.statusId);if(error)throw error;msg('تم تحديث الحالة.');}}catch(err){msg(err.message,true);}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-delete-dish]');if(!b)return;if(!confirm('هل تريد حذف هذا الصنف؟'))return;try{const {error}=await db.from('dishes').delete().eq('id',b.dataset.deleteDish);if(error)throw error;await refresh();msg('تم حذف الصنف.');}catch(err){msg(err.message,true);}});
