document.addEventListener('DOMContentLoaded', async () => {
  const root = document.querySelector('#cartItems');
  const summary = document.querySelector('#cartSummary');
  if (!root || !summary) return;

  const client = window.noireSupabase;
  let dishes = [];
  const initialCart = getCart();
  const ids = initialCart.map(item => String(item.id)).filter(id => /^[0-9a-f-]{36}$/i.test(id));
  if (client && ids.length) {
    const { data, error } = await client.from('dishes')
      .select('id,name_ar,name_en,price,image_url,is_available').in('id', ids);
    if (!error) dishes = data || [];
  }

  const fallback = (window.NOIRE_DISHES || []).map(dish => ({
    id: String(dish.id), name_ar: dish.name, name_en: dish.name_en || dish.name, price: dish.price,
    image_url: dish.image, is_available: true
  }));

  const translations = {
    ar: {
      emptyTitle:'سلتك فارغة حاليًا', emptyText:'اختار أطباقك المفضلة، وإحنا نهتم بالباقي.', explore:'اكتشف القائمة',
      yourOrder:'YOUR ORDER', summary:'ملخص طلبك', items:'أصناف', subtotal:'قيمة المنتجات', delivery:'التوصيل',
      pending:'يحدد عند التأكيد', estimated:'الإجمالي المبدئي', secure:'يتم تأكيد تفاصيل الطلب والتكلفة النهائية معك.',
      unavailable:'إتمام الطلب غير متاح حاليًا', unavailableText:'بعض الأصناف المعروضة غير مرتبطة بقاعدة بيانات الطلبات. حدّث القائمة من لوحة الإدارة ثم حاول مرة أخرى.',
      backMenu:'العودة إلى قائمة الطعام', complete:'خلّينا نكمل طلبك', customerIntro:'بيانات بسيطة عشان نجهز طلبك.', fullName:'الاسم بالكامل',
      namePlaceholder:'اكتب اسمك بالكامل', phone:'رقم الموبايل', area:'المنطقة / الحي', areaPlaceholder:'مثال: وسط البلد',
      address:'العنوان بالتفصيل', addressPlaceholder:'اسم الشارع، رقم العقار، الدور والشقة', notes:'علامة مميزة أو تفاصيل إضافية',
      notesPlaceholder:'أي تفاصيل تساعدنا نوصل لك بسهولة (اختياري)', receive:'طريقة الاستلام', receiveIntro:'اختار الطريقة المناسبة ليك.', home:'توصيل للمنزل',
      homeDesc:'هنوصل طلبك لعنوانك', pickup:'الاستلام من المطعم', pickupDesc:'استلم طلبك بنفسك من المطعم', payment:'طريقة الدفع',
      paymentIntro:'اختار وسيلة الدفع المناسبة.', cash:'الدفع عند الاستلام', cashDesc:'ادفع نقدًا عند استلام طلبك', cards:'Visa / Mastercard', cardsDesc:'الدفع بالبطاقة غير متاح حاليًا', vodafone:'Vodafone Cash', walletDesc:'حوّل إلى الرقم التالي', orange:'Orange Cash',
      etisalat:'Etisalat Cash', instapay:'InstaPay', wepay:'WE Pay', electronicNote:'حوّل المبلغ إلى الرقم الموضح، ثم أرسل صورة التحويل عبر واتساب أو اكتب رقم الهاتف الذي تم التحويل منه.', transferNumber:'رقم التحويل', senderNumber:'الرقم المحوّل منه', senderPlaceholder:'01xxxxxxxxx', proofImage:'صورة التحويل (اختياري)', proofHint:'اختر صورة التحويل، ثم أرفقها في محادثة واتساب التي ستفتح بعد تأكيد الطلب.', whatsappProof:'إرسال إثبات التحويل عبر واتساب', proofRequired:'اكتب رقم الهاتف المحوّل منه أو اختر صورة التحويل.',
      submit:'تأكيد وإرسال الطلب', sending:'جارٍ إرسال الطلب...', privacy:'بياناتك تستخدم فقط لتجهيز وتأكيد طلبك.', success:'طلبك وصلنا بنجاح!', orderNo:'رقم الطلب:',
      successText:'هنراجع طلبك ونتواصل معك لتأكيد التفاصيل.', homeLink:'العودة للرئيسية', serviceUnavailable:'خدمة الطلبات غير متاحة حاليًا.',
      sendFailed:'تعذر إرسال الطلب.', decrease:'تقليل الكمية', increase:'زيادة الكمية', remove:'حذف الصنف',
      areaNote:'المنطقة', receiveNote:'طريقة الاستلام', paymentNote:'طريقة الدفع', deliveryHome:'توصيل للمنزل', pickupValue:'الاستلام من المطعم'
    },
    en: {
      emptyTitle:'Your cart is empty', emptyText:'Choose your favorite dishes and we’ll take care of the rest.', explore:'Explore the menu',
      yourOrder:'YOUR ORDER', summary:'Order summary', items:'items', subtotal:'Items subtotal', delivery:'Delivery',
      pending:'Confirmed with your order', estimated:'Estimated total', secure:'We will confirm your order details and final cost with you.',
      unavailable:'Checkout is currently unavailable', unavailableText:'Some items are not connected to the ordering database. Please refresh the menu from the admin dashboard and try again.',
      backMenu:'Back to menu', complete:'Let’s complete your order', customerIntro:'A few details so we can prepare your order.', fullName:'Full name',
      namePlaceholder:'Enter your full name', phone:'Phone number', area:'Area / District', areaPlaceholder:'e.g. Downtown',
      address:'Full address', addressPlaceholder:'Street, building number, floor and apartment', notes:'Landmark or extra details',
      notesPlaceholder:'Anything that helps us reach you easily (optional)', receive:'Fulfilment method', receiveIntro:'Choose the option that suits you.', home:'Home delivery',
      homeDesc:'We’ll deliver your order to your address', pickup:'Pickup from restaurant', pickupDesc:'Collect your order from the restaurant', payment:'Payment method',
      paymentIntro:'Choose your preferred payment method.', cash:'Cash on delivery', cashDesc:'Pay in cash when your order arrives', cards:'Visa / Mastercard', cardsDesc:'Card payments are currently unavailable', vodafone:'Vodafone Cash', walletDesc:'Transfer to the number below', orange:'Orange Cash',
      etisalat:'Etisalat Cash', instapay:'InstaPay', wepay:'WE Pay', electronicNote:'Transfer the amount to the number shown, then send the transfer screenshot via WhatsApp or enter the phone number the transfer was sent from.', transferNumber:'Transfer number', senderNumber:'Sender phone number', senderPlaceholder:'01xxxxxxxxx', proofImage:'Transfer screenshot (optional)', proofHint:'Choose the screenshot, then attach it in the WhatsApp chat that opens after order confirmation.', whatsappProof:'Send transfer proof via WhatsApp', proofRequired:'Enter the sender phone number or choose a transfer screenshot.',
      submit:'Confirm and place order', sending:'Sending your order...', privacy:'Your details are used only to prepare and confirm your order.', success:'Your order has been received!', orderNo:'Order number:',
      successText:'We’ll review your order and contact you to confirm the details.', homeLink:'Back to home', serviceUnavailable:'Ordering service is currently unavailable.',
      sendFailed:'Unable to submit your order.', decrease:'Decrease quantity', increase:'Increase quantity', remove:'Remove item',
      areaNote:'Area', receiveNote:'Fulfilment method', paymentNote:'Payment method', deliveryHome:'Home delivery', pickupValue:'Pickup from restaurant'
    }
  };
  const lang = () => localStorage.getItem('noire_language') === 'en' ? 'en' : 'ar';
  const t = key => translations[lang()][key] || key;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function render() {
    const currentLang = lang();
    const isEnglish = currentLang === 'en';
    const items = getCart().map(row => {
      const dish = dishes.find(item => String(item.id) === String(row.id)) || fallback.find(item => String(item.id) === String(row.id));
      return dish ? { ...row, dish: { ...dish, display_name: isEnglish ? (dish.name_en || dish.name_ar) : dish.name_ar } } : null;
    }).filter(Boolean);

    if (!items.length) {
      root.innerHTML = `<div class="checkout-empty"><span class="checkout-empty-icon"><i class="fa-solid fa-basket-shopping"></i></span><h2>${t('emptyTitle')}</h2><p>${t('emptyText')}</p><a class="gold-btn" href="menu.html">${t('explore')} <i class="fa-solid fa-arrow-${isEnglish?'right':'left'}"></i></a></div>`;
      summary.innerHTML = '';
      return;
    }

    const total = items.reduce((sum, item) => sum + Number(item.dish.price) * item.qty, 0);
    const allRemote = items.every(item => /^[0-9a-f-]{36}$/i.test(String(item.id)) && dishes.some(dish => String(dish.id) === String(item.id) && dish.is_available));
    summary.innerHTML = `
      <div class="order-summary-head"><div><span class="checkout-kicker">${t('yourOrder')}</span><h2>${t('summary')}</h2></div><span class="summary-count">${items.reduce((n,item)=>n+item.qty,0)} ${t('items')}</span></div>
      <div class="summary-items">${items.map(item => `<article class="summary-item">
        <div class="summary-item-photo">${item.dish.image_url ? `<img src="${esc(item.dish.image_url)}" alt="${esc(item.dish.display_name)}" loading="lazy">` : `<i class="fa-solid fa-utensils"></i>`}</div>
        <div class="summary-item-info"><strong>${esc(item.dish.display_name)}</strong><small>${item.qty} × ${Number(item.dish.price).toLocaleString('en-US')} EGP</small>
          <div class="summary-quantity"><button type="button" data-qty="-1" data-id="${esc(item.id)}" aria-label="${t('decrease')}">−</button><b>${item.qty}</b><button type="button" data-qty="1" data-id="${esc(item.id)}" aria-label="${t('increase')}">+</button><button type="button" class="summary-remove" data-remove="${esc(item.id)}" aria-label="${t('remove')}"><i class="fa-regular fa-trash-can"></i></button></div>
        </div><strong class="summary-item-price">${(Number(item.dish.price)*item.qty).toLocaleString('en-US')} <small>EGP</small></strong></article>`).join('')}</div>
      <div class="summary-totals"><div><span>${t('subtotal')}</span><strong>${total.toLocaleString('en-US')} EGP</strong></div><div><span>${t('delivery')}</span><strong class="delivery-pending">${t('pending')}</strong></div><div class="summary-grand-total"><span>${t('estimated')}</span><strong>${total.toLocaleString('en-US')} EGP</strong></div></div>
      <p class="summary-footnote"><i class="fa-solid fa-shield-halved"></i> ${t('secure')}</p>`;

    if (!allRemote || !client) {
      root.innerHTML = `<div class="checkout-unavailable"><i class="fa-solid fa-circle-info"></i><div><h2>${t('unavailable')}</h2><p>${t('unavailableText')}</p><a class="under-link" href="menu.html">${t('backMenu')}</a></div></div>`;
      return;
    }

    // Order mirrors the reference layout in RTL: cash / InstaPay, Vodafone / Orange, Etisalat / WE Pay, then disabled cards.
    const paymentMethods = [
      // Brand-like marks follow the supplied reference: money note, IP monogram,
      // colored wallet/device symbols, and the Visa + Mastercard marks together.
      {key:'cash', logoClass:'pay-logo-cash', icon:'fa-solid fa-money-bill-1-wave', desc:'cashDesc'},
      {key:'instapay', logoClass:'pay-logo-instapay', mark:'IP', desc:'walletDesc'},
      {key:'vodafone', logoClass:'pay-logo-vodafone', icon:'fa-solid fa-wallet', desc:'walletDesc'},
      {key:'orange', logoClass:'pay-logo-orange', icon:'fa-solid fa-wallet', desc:'walletDesc'},
      {key:'etisalat', logoClass:'pay-logo-etisalat', icon:'fa-solid fa-wallet', desc:'walletDesc'},
      {key:'wepay', logoClass:'pay-logo-we', icon:'fa-solid fa-wallet', desc:'walletDesc'},
      {key:'cards', logoClass:'pay-logo-cards', mark:'<i class="fa-brands fa-cc-mastercard"></i><i class="fa-brands fa-cc-visa"></i>', desc:'cardsDesc', disabled:true}
    ];
    root.innerHTML = `
      <form id="checkoutForm" class="checkout-form">
        <section class="checkout-section"><div class="checkout-section-title"><span class="section-number">01</span><div><h2>${t('complete')}</h2><p>${t('customerIntro')}</p></div><i class="fa-regular fa-user section-icon"></i></div>
          <div class="checkout-fields">
            <label class="checkout-field field-wide">${t('fullName')}<input name="customer_name" required minlength="2" maxlength="120" autocomplete="name" placeholder="${t('namePlaceholder')}"></label>
            <label class="checkout-field">${t('phone')}<input name="phone" type="tel" required minlength="7" maxlength="24" autocomplete="tel" placeholder="01xxxxxxxxx" inputmode="tel"></label>
            <label class="checkout-field delivery-address-field">${t('area')}<input name="area" required minlength="2" maxlength="100" placeholder="${t('areaPlaceholder')}"></label>
            <label class="checkout-field field-wide delivery-address-field">${t('address')}<input name="address" required minlength="5" maxlength="500" autocomplete="street-address" placeholder="${t('addressPlaceholder')}"></label>
            <label class="checkout-field field-wide">${t('notes')}<textarea name="notes" rows="2" maxlength="700" placeholder="${t('notesPlaceholder')}"></textarea></label>
          </div>
        </section>
        <section class="checkout-section"><div class="checkout-section-title"><span class="section-number">02</span><div><h2>${t('receive')}</h2><p>${t('receiveIntro')}</p></div><i class="fa-solid fa-truck-fast section-icon"></i></div>
          <div class="choice-grid delivery-choices">
            <label class="choice-card is-selected"><input type="radio" name="delivery_method" value="${t('deliveryHome')}" checked><span class="choice-icon"><i class="fa-solid fa-house"></i></span><span class="choice-copy"><b>${t('home')}</b><small>${t('homeDesc')}</small></span><i class="fa-solid fa-circle-check choice-check"></i></label>
            <label class="choice-card"><input type="radio" name="delivery_method" value="${t('pickupValue')}"><span class="choice-icon"><i class="fa-solid fa-store"></i></span><span class="choice-copy"><b>${t('pickup')}</b><small>${t('pickupDesc')}</small></span><i class="fa-solid fa-circle-check choice-check"></i></label>
          </div>
        </section>
        <section class="checkout-section"><div class="checkout-section-title"><span class="section-number">03</span><div><h2>${t('payment')}</h2><p>${t('paymentIntro')}</p></div><i class="fa-regular fa-credit-card section-icon"></i></div>
          <div class="choice-grid payment-choices">${paymentMethods.map((method,index)=>`<label class="choice-card ${index===0?'is-selected':''} ${method.disabled?'is-disabled':''}"><input type="radio" name="payment_method" value="${method.key}" ${index===0?'checked':''} ${method.disabled?'disabled':''}><span class="payment-radio" aria-hidden="true"></span><span class="payment-brand ${method.logoClass}" aria-hidden="true">${method.mark ? (method.key==='cards' ? method.mark : `<b class="payment-monogram">${method.mark}</b>`) : `<i class="${method.icon}"></i>`}</span><span class="choice-copy"><b>${t(method.key)}</b><small>${t(method.desc)}</small></span>${method.disabled?`<span class="payment-unavailable">${isEnglish?'Unavailable':'غير متاح'}</span>`:''}</label>`).join('')}</div>
          <div class="transfer-details" id="transferDetails" hidden>
            <p class="transfer-number-label">${t('transferNumber')}</p><strong class="transfer-number" dir="ltr">01108785584</strong>
            <p class="transfer-instructions">${t('electronicNote')}</p>
            <div class="transfer-proof-fields">
              <label class="checkout-field">${t('senderNumber')}<input name="sender_phone" type="tel" inputmode="tel" maxlength="24" placeholder="${t('senderPlaceholder')}"></label>
              <label class="checkout-field">${t('proofImage')}<input name="transfer_proof" type="file" accept="image/*"></label>
            </div>
            <small class="transfer-proof-hint">${t('proofHint')}</small>
          </div>
        </section>
        <div class="checkout-submit-wrap"><button class="gold-btn checkout-submit" type="submit"><span>${t('submit')}</span><i class="fa-solid fa-arrow-${isEnglish?'right':'left'}"></i></button><p><i class="fa-solid fa-lock"></i> ${t('privacy')}</p></div>
      </form>`;

    const form = root.querySelector('#checkoutForm');
    form?.addEventListener('submit', submitOrder);
    form?.querySelectorAll('input[type="radio"]').forEach(input => input.addEventListener('change', () => {
      const group = input.closest('.choice-grid');
      group.querySelectorAll('.choice-card').forEach(card => card.classList.remove('is-selected'));
      input.closest('.choice-card')?.classList.add('is-selected');
      if (input.name === 'delivery_method') updateAddressRequirement(form);
      if (input.name === 'payment_method') updateTransferDetails(form);
    }));
    updateAddressRequirement(form);
    updateTransferDetails(form);
  }

  function updateAddressRequirement(form) {
    const pickup = form.querySelector('input[name="delivery_method"]:checked')?.value === t('pickupValue');
    form.querySelectorAll('.delivery-address-field').forEach(field => {
      const input = field.querySelector('input');
      if (input) input.required = !pickup;
      field.hidden = pickup;
    });
  }

  function updateTransferDetails(form) {
    const selected = form.querySelector('input[name="payment_method"]:checked')?.value;
    const panel = form.querySelector('#transferDetails');
    if (panel) panel.hidden = !selected || selected === 'cash';
  }

  summary.addEventListener('click', event => {
    const remove = event.target.closest('[data-remove]');
    const quantity = event.target.closest('[data-qty]');
    if (remove) saveCart(getCart().filter(item => String(item.id) !== remove.dataset.remove));
    if (quantity) saveCart(getCart().map(item => String(item.id) === quantity.dataset.id ? { ...item, qty: Math.max(1, Math.min(50, item.qty + Number(quantity.dataset.qty))) } : item));
    if (remove || quantity) render();
  });

  async function submitOrder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const electronic = values.payment_method !== 'cash';
    const proofFile = form.querySelector('[name="transfer_proof"]')?.files?.[0] || null;
    if (electronic && !String(values.sender_phone || '').trim() && !proofFile) { toast(t('proofRequired')); return; }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    button.innerHTML = `<span>${t('sending')}</span><i class="fa-solid fa-spinner fa-spin"></i>`;
    try {
      if (!client) throw new Error(t('serviceUnavailable'));
      const notes = [values.notes, values.area ? `${t('areaNote')}: ${values.area}` : '', `${t('receiveNote')}: ${values.delivery_method}`, `${t('paymentNote')}: ${t(values.payment_method)}`, electronic ? `${t('transferNumber')}: 01108785584` : '', electronic && values.sender_phone ? `${t('senderNumber')}: ${values.sender_phone.trim()}` : '', electronic && proofFile ? (lang()==='en'?'Transfer screenshot will be sent via WhatsApp':'سيتم إرسال صورة التحويل عبر واتساب') : ''].filter(Boolean).join('\n');
      const { data, error } = await client.functions.invoke('create-order', { body: {
        customer_name: values.customer_name.trim(), phone: values.phone.trim(), address: values.address?.trim() || (lang()==='en'?'Restaurant pickup':'استلام من المطعم'), notes,
        items: getCart().map(item => ({ id: item.id, quantity: item.qty }))
      }});
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || t('sendFailed'));
      saveCart([]);
      const orderId = data.order?.id || '—';
      const whatsappText = lang()==='en' ? `Hello NOIRÉ, I placed order ${orderId}. Payment method: ${t(values.payment_method)}. Transfer number: 01108785584. ${values.sender_phone ? `Sender number: ${values.sender_phone}` : 'I will attach my transfer screenshot.'}` : `مرحباً NOIRÉ، أرسلت الطلب رقم ${orderId}. طريقة الدفع: ${t(values.payment_method)}. رقم التحويل: 01108785584. ${values.sender_phone ? `رقم المحوّل منه: ${values.sender_phone}` : 'سأرفق صورة التحويل.'}`;
      const whatsappUrl = `https://wa.me/201108785584?text=${encodeURIComponent(whatsappText)}`;
      root.innerHTML = `<div class="checkout-success"><span><i class="fa-solid fa-check"></i></span><h2>${t('success')}</h2><p>${t('orderNo')} ${esc(orderId)}</p><small>${t('successText')}</small>${electronic?`<a class="gold-btn whatsapp-proof-btn" href="${whatsappUrl}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> ${t('whatsappProof')}</a>${proofFile?`<p class="proof-attach-reminder">${t('proofHint')}</p>`:''}`:''}<a class="under-link" href="index.html">${t('homeLink')}</a></div>`;
      summary.innerHTML = '';
    } catch (error) {
      console.error(error);
      toast(error.message || t('sendFailed'));
      button.disabled = false;
      button.innerHTML = `<span>${t('submit')}</span><i class="fa-solid fa-arrow-${lang()==='en'?'right':'left'}"></i>`;
    }
  }

  document.addEventListener('noire:languagechange', render);
  render();
});
