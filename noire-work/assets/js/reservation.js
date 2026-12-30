document.querySelector('#reservationForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const button = form.querySelector('[type="submit"]');
  button.disabled = true; button.textContent = 'جارٍ إرسال الحجز...';
  try {
    if (!window.noireSupabase) throw new Error('تعذر الاتصال بالخدمة. حدّث الصفحة وحاول مرة أخرى.');
    const { error } = await window.noireSupabase.from('reservations').insert({
      customer_name: data.name.trim(), phone: data.phone.trim(), reservation_date: data.date,
      reservation_time: data.time, guests: Number(data.guests), occasion: data.occasion || null, notes: data.notes || null
    });
    if (error) throw error;
    toast('تم إرسال طلب الحجز بنجاح. سنتواصل معك لتأكيده.');
    form.reset();
  } catch (error) {
    console.error(error); toast(error.message || 'تعذر إرسال الحجز حاليًا.');
  } finally { button.disabled = false; button.textContent = 'إرسال طلب الحجز ↗'; }
});
