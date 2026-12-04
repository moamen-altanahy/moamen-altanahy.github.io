/*
 * app.js — واجهة الحجز (متصفح فقط؛ المنطق القابل للاختبار في js/lib).
 * كل شيء محلي على جهاز الزائر: لا خادم ولا إرسال.
 */
(function () {
  'use strict';

  const data = window.SALON_DATA;
  const meta = data.meta;
  const services = data.services;
  const Slots = window.SalonSlots;
  const Book = window.SalonBookings;
  const Util = window.SalonUtil;

  const state = {
    bookings: Book.loadBookings(window.localStorage, services),
    service: services[0],
    day: null,        // Date
    slot: null,       // دقائق بداية
    adminDay: null,   // Date
    editing: null,    // id حجز يُعدَّل أو null
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    serviceList: $('serviceList'), dayList: $('dayList'), slotGrid: $('slotGrid'),
    slotsFor: $('slotsFor'), confirmBox: $('confirmBox'), confirmSummary: $('confirmSummary'),
    customerName: $('customerName'), confirmBtn: $('confirmBtn'), bookMsg: $('bookMsg'),
    mineList: $('mineList'), mineCount: $('mineCount'),
    adminDayList: $('adminDayList'), adminSchedule: $('adminSchedule'),
  };

  function persist() { Book.saveBookings(window.localStorage, state.bookings); }

  function nextDays(n) {
    const out = [];
    const today = new Date();
    for (let i = 0; i < n; i++) {
      out.push(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
    }
    return out;
  }

  function renderServices() {
    els.serviceList.innerHTML = '';
    services.forEach(function (s) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'service-card' + (state.service.id === s.id ? ' active' : '');
      b.innerHTML = '<strong>' + Util.esc(s.name) + '</strong><span>' +
        s.duration.toLocaleString('ar-EG') + ' دقيقة · ' + Util.fmtMoney(s.price) + '</span>';
      b.addEventListener('click', function () {
        if (state.editing) return; /* an edit keeps the booking's own service */
        state.service = s;
        state.slot = null;
        renderServices();
        renderSlots();
      });
      els.serviceList.appendChild(b);
    });
  }

  function isClosedDay(d) { return (meta.hours[String(d.getDay())] || []).length === 0; }

  function renderDays(container, selected, onPick) {
    container.innerHTML = '';
    nextDays(14).forEach(function (d) {
      const b = document.createElement('button');
      b.type = 'button';
      const closed = isClosedDay(d);
      b.className = 'day-chip' + (selected && Util.dayKey(selected) === Util.dayKey(d) ? ' active' : '');
      b.disabled = closed;
      b.innerHTML = '<span class="dow">' + d.toLocaleDateString('ar-EG', { weekday: 'short' }) + '</span>' +
        '<span class="dnum">' + d.getDate().toLocaleString('ar-EG') + '</span>' +
        (closed ? '<span class="closed">مغلق</span>' : '');
      b.addEventListener('click', function () { onPick(d); });
      container.appendChild(b);
    });
  }

  function renderSlots() {
    els.slotGrid.innerHTML = '';
    state.slot = null;
    els.confirmBox.hidden = true;
    if (!state.day) return;
    const now = new Date();
    const avail = Slots.availableSlots(meta, state.service, state.day, state.bookings, now);
    els.slotsFor.textContent = '— ' + Util.fmtDate(state.day) + '، ' + state.service.name +
      ' (' + state.service.duration.toLocaleString('ar-EG') + ' دقيقة)';
    if (!avail.length) {
      els.slotGrid.innerHTML = '<p class="empty">لا توجد خانات متاحة في هذا اليوم لهذه الخدمة — جرّب يومًا آخر أو خدمة أقصر.</p>';
      return;
    }
    avail.forEach(function (slot) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot-chip';
      b.textContent = Util.minToHHMM(slot.start);
      b.addEventListener('click', function () {
        els.slotGrid.querySelectorAll('.slot-chip').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.slot = slot.start;
        showConfirm();
      });
      els.slotGrid.appendChild(b);
    });
  }

  function showConfirm() {
    const editingNote = state.editing ? ' (تعديل حجز موجود)' : '';
    els.confirmSummary.textContent = state.service.name + ' — ' + Util.fmtDate(state.day) +
      ' الساعة ' + Util.minToHHMM(state.slot) + editingNote;
    els.confirmBox.hidden = false;
    els.bookMsg.textContent = '';
    els.confirmBtn.textContent = state.editing ? 'احفظ التعديل' : 'أكّد الحجز';
  }

  els.confirmBtn.addEventListener('click', function () {
    const name = els.customerName.value;
    let res;
    if (state.editing) {
      res = Book.edit(state.bookings, meta, services, state.editing, state.day, state.slot, name === '' ? undefined : name);
    } else {
      res = Book.book(state.bookings, meta, state.service, state.day, state.slot, name);
    }
    if (!res.ok) {
      els.bookMsg.className = 'hint error';
      if (res.error === 'customer_required') {
        /* Keep the chosen slot and the confirm box so the user can just type the name. */
        els.bookMsg.textContent = 'اكتب اسم الزبون أولًا.';
        els.customerName.focus();
        return;
      }
      els.bookMsg.textContent = res.error === 'slot_taken'
        ? 'هذه الخانة محجوزة — اختر موعدًا آخر.'
        : res.error === 'customer_required'
          ? 'اكتب اسم الزبون أولًا.'
          : 'هذه الخانة غير صالحة — اختر من الخانات المعروضة.';
      renderSlots();
      return;
    }
    persist();
    els.bookMsg.className = 'hint success';
    els.bookMsg.textContent = (state.editing ? 'تم تعديل الحجز. ' : 'تم تأكيد الحجز. ') +
      'محفوظ على هذا الجهاز فقط — لم يُرسل أي شيء لأي جهة.';
    state.editing = null;
    els.customerName.value = '';
    renderSlots();
    renderMine();
  });

  function renderMine() {
    const sorted = state.bookings.slice().sort(function (a, b) {
      return a.date === b.date ? a.start - b.start : (a.date < b.date ? -1 : 1);
    });
    els.mineCount.textContent = sorted.length ? '(' + sorted.length.toLocaleString('ar-EG') + ')' : '';
    els.mineList.innerHTML = sorted.length ? '' : '<p class="empty">لا حجوزات بعد — احجز من التبويب الأول.</p>';
    sorted.forEach(function (b) {
      const svc = services.find(function (s) { return s.id === b.serviceId; });
      const card = document.createElement('div');
      card.className = 'booking-card';
      card.innerHTML =
        '<div class="booking-info"><strong>' + Util.esc(svc.name) + '</strong>' +
        '<span>' + Util.esc(b.customer) + ' · ' + Util.esc(b.date) + ' · ' +
        '<span class="time-range">' + Util.minToHHMM(b.start) + '–' + Util.minToHHMM(b.end) + '</span></span>' +
        '<span class="booking-id">رقم الحجز: ' + Util.esc(b.id) + '</span></div>' +
        '<div class="booking-actions">' +
        '<button type="button" class="btn small" data-act="edit">تعديل</button>' +
        '<button type="button" class="btn small danger" data-act="cancel">إلغاء</button>' +
        '</div>';
      card.querySelector('[data-act="cancel"]').addEventListener('click', function () {
        if (!window.confirm('إلغاء الحجز ' + b.id + '؟')) return;
        Book.cancel(state.bookings, b.id);
        persist();
        renderMine();
        renderSlots();
      });
      card.querySelector('[data-act="edit"]').addEventListener('click', function () {
        state.editing = b.id;
        state.service = svc;
        els.customerName.value = b.customer;
        activateTab('book');
        renderServices();
        els.bookMsg.className = 'hint';
        els.bookMsg.textContent = 'وضع التعديل: اختر اليوم والموعد الجديدين ثم «احفظ التعديل». الحجز الحالي: ' +
          b.date + ' ' + Util.minToHHMM(b.start) + '.';
      });
      els.mineList.appendChild(card);
    });
  }

  function renderAdmin() {
    els.adminSchedule.innerHTML = '';
    if (!state.adminDay) return;
    const key = Util.dayKey(state.adminDay);
    const list = Book.daySchedule(state.bookings, key);
    if (!list.length) {
      els.adminSchedule.innerHTML = '<p class="empty">لا حجوزات في ' + Util.fmtDate(state.adminDay) + '.</p>';
      return;
    }
    const table = document.createElement('table');
    table.className = 'schedule-table';
    table.innerHTML = '<thead><tr><th>الموعد</th><th>الخدمة</th><th>الزبون</th><th>رقم الحجز</th></tr></thead>';
    const tbody = document.createElement('tbody');
    list.forEach(function (b) {
      const svc = services.find(function (s) { return s.id === b.serviceId; });
      const tr = document.createElement('tr');
      tr.innerHTML = '<td class="time-cell"><span class="time-range">' + Util.minToHHMM(b.start) + '–' + Util.minToHHMM(b.end) + '</span></td>' +
        '<td>' + Util.esc(svc.name) + '</td><td>' + Util.esc(b.customer) + '</td><td>' + Util.esc(b.id) + '</td>';
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    els.adminSchedule.appendChild(table);
  }

  function activateTab(name) {
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    document.querySelectorAll('.tab-panel').forEach(function (p) {
      p.hidden = p.id !== 'tab-' + name;
    });
  }

  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () { activateTab(t.dataset.tab); });
  });

  // التهيئة
  document.getElementById('demoNote').textContent = meta.note + ' المواعيد تُحسب بتوقيت جهاز الزائر.';
  state.day = nextDays(14).find(function (d) { return !isClosedDay(d); }) || null;
  state.adminDay = new Date();
  renderServices();
  function pickDay(d) {
    state.day = d;
    /* keep edit mode: the edit flow is "pick the new day and slot" */
    renderDays(els.dayList, state.day, pickDay);
    renderSlots();
  }
  function pickAdminDay(d) {
    state.adminDay = d;
    renderDays(els.adminDayList, state.adminDay, pickAdminDay);
    renderAdmin();
  }
  $('nearestBtn').addEventListener('click', function () {
    const hit = Slots.nextAvailable(meta, state.service, state.bookings, new Date(), 14);
    if (!hit) {
      els.bookMsg.className = 'hint error';
      els.bookMsg.textContent = 'لا توجد خانات متاحة لهذه الخدمة خلال الأسبوعين القادمين.';
      return;
    }
    pickDay(hit.date);
    const chip = Array.from(els.slotGrid.querySelectorAll('.slot-chip'))
      .find(function (c) { return c.textContent === Util.minToHHMM(hit.slot.start); });
    if (chip) chip.click();
    /* showConfirm() above clears bookMsg, so report the jump after it. */
    els.bookMsg.className = 'hint success';
    els.bookMsg.textContent = 'أقرب موعد متاح: ' + Util.fmtDate(hit.date) + ' الساعة ' +
      Util.minToHHMM(hit.slot.start) + ' — اكتب الاسم ثم «أكّد الحجز».';
  });
  renderDays(els.dayList, state.day, pickDay);
  renderSlots();
  renderMine();
  renderDays(els.adminDayList, state.adminDay, pickAdminDay);
  renderAdmin();
  // الخانات الماضية تتغير مع الوقت؛ نعيد بناءها كل دقيقة
  setInterval(renderSlots, 60000);
})();
