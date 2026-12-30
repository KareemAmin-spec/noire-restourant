document.addEventListener('DOMContentLoaded', async () => {
  const root = document.querySelector('#cartItems'), summary = document.querySelector('#cartSummary');
  if (!root || !summary) return;
  const client = window.noireSupabase;
  const currentCart = getCart().filter(x => /^[0-9a-f-]{36}$/i.test(String(x.id)));
  if (currentCart.length !== getCart().length) saveCart(currentCart);
  let dishes = [];
  if (client) {
    const ids = getCart().map(x => x.id);
    if (ids.length) {
      const { data } = await client.from('dishes').select('id,name_ar,price,image_url,is_available').in('id', ids);
      dishes = data || [];
    }
  }
  function render() {
    const cart = getCart().filter(x => dishes.some(d => d.id === x.id && d.is_available));
    if (!cart.length) { root.innerHTML = '<div class="empty-state">سلتك فارغة حاليًا.<br><a class="under-link" href="menu.html">اكتشف القائمة</a></div>'; summary.innerHTML = ''; return; }
    let total = 0;
    root.innerHTML = cart.map(row => {
      const d = dishes.find(x => x.id === row.id); if (!d) return '';
      total += Number(d.price) * row.qty;
      return `<div class="cart-row"><div><strong>${d.name_ar}</strong><div class="form-note">${row.qty} × ${d.price} EGP</div></div><strong>${Number(d.price) * row.qty} EGP</strong><button type="button" data-remove="${d.id}">حذف</button></div>`;
    }).join('');
    summary.innerHTML = `<h2>الإجمالي التقريبي: ${total.toLocaleString('en-US')} EGP</h2><form id="checkoutForm" class="form-card"><h2>بيانات التوصيل</h2><div class="form-grid"><label>الاسم الكامل<input name="customer_name" required minlength="2" maxlength="120"></label><label>رقم الهاتف<input name="phone" type="tel" required minlength="7" maxlength="24"></label></div><label>العنوان بالتفصيل<input name="address" required minlength="5" maxlength="500"></label><label>ملاحظات إضافية<textarea name="notes" rows="2"></textarea></label><button class="gold-btn" type="submit">تأكيد إرسال الطلب ↗</button><p class="form-note">السعر النهائي يُحسب من قاعدة البيانات عند إرسال الطلب.</p></form>`;
    summary.querySelector('#checkoutForm').addEventListener('submit', submitOrder);
  }
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-remove]'); if (!btn) return;
    saveCart(getCart().filter(x => x.id !== btn.dataset.remove)); render();
  });
  async function submitOrder(e) {
    e.preventDefault(); const form = e.currentTarget; const button = form.querySelector('button[type="submit"]');
    const values = Object.fromEntries(new FormData(form));
    button.disabled = true; button.textContent = 'جارٍ إرسال الطلب...';
    try {
      const { data, error } = await client.functions.invoke('create-order', { body: { ...values, items: getCart().map(x => ({ id: x.id, quantity: x.qty })) } });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'تعذر إرسال الطلب.');
      saveCart([]); dishes = []; root.innerHTML = `<div class="empty-state"><h2>تم استلام طلبك بنجاح</h2><p>رقم الطلب: ${data.order.id}</p><p>سيتم التواصل معك لتأكيد الطلب.</p><a class="under-link" href="index.html">العودة للرئيسية</a></div>`; summary.innerHTML = '';
    } catch (error) { console.error(error); toast(error.message || 'تعذر إرسال الطلب حاليًا.'); button.disabled = false; button.textContent = 'تأكيد إرسال الطلب ↗'; }
  }
  render();
});
