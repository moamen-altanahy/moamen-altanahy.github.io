/*
 * bookings.js — سجل الحجوزات على جهاز الزائر فقط (localStorage).
 * تأكيد الحجز يرفض أي تعارض مع حجز موجود (منع الحجز المزدوج).
 * التعديل ينقل الحجز لخانة جديدة بعد نفس الفحص. لا يوجد خادم.
 */
(function (g) {
  'use strict';

  const BOOK_KEY = 'lamssa:bookings:v1';

  // الحجز: { id, date: 'YYYY-MM-DD', start, end (دقائق), serviceId, customer }
  function makeId(existing) {
    let n = 1;
    while (existing.some(function (b) { return b.id === 'B' + n; })) n++;
    return 'B' + n;
  }

  function conflicts(bookings, date, start, end, ignoreId) {
    const Slots = g.SalonSlots;
    return bookings.some(function (b) {
      if (ignoreId && b.id === ignoreId) return false;
      return b.date === date && Slots.overlaps(start, end, b.start, b.end);
    });
  }

  // يعيد { ok, booking?, error? } — لا يعدّل المصفوفة عند الفشل
  function book(bookings, meta, service, dateObj, startMin, customer) {
    const Util = g.SalonUtil;
    const date = Util.dayKey(dateObj);
    const end = startMin + service.duration;
    if (!customer || !customer.trim()) return { ok: false, error: 'customer_required' };
    // الخانة لازم تكون من خانات اليوم الصالحة (داخل الدوام وليست راحة)
    const valid = Slots_dayValid(meta, service, dateObj, startMin);
    if (!valid) return { ok: false, error: 'slot_invalid' };
    if (conflicts(bookings, date, startMin, end, null)) return { ok: false, error: 'slot_taken' };
    const booking = { id: makeId(bookings), date: date, start: startMin, end: end, serviceId: service.id, customer: customer.trim() };
    bookings.push(booking);
    return { ok: true, booking: booking };
  }

  function Slots_dayValid(meta, service, dateObj, startMin) {
    return g.SalonSlots.daySlots(meta, service, dateObj).some(function (s) {
      return s.start === startMin && !s.blocked;
    });
  }

  function cancel(bookings, id) {
    const i = bookings.findIndex(function (b) { return b.id === id; });
    if (i === -1) return false;
    bookings.splice(i, 1);
    return true;
  }

  function find(bookings, id) {
    return bookings.find(function (b) { return b.id === id; }) || null;
  }

  // تعديل حجز موجود: خانة جديدة و/أو اسم جديد؛ يرفض التعارض مع غيره
  function edit(bookings, meta, services, id, newDateObj, newStartMin, newCustomer) {
    const b = find(bookings, id);
    if (!b) return { ok: false, error: 'not_found' };
    const service = services.find(function (s) { return s.id === b.serviceId; });
    if (!service) return { ok: false, error: 'service_missing' };
    const Util = g.SalonUtil;
    const date = newDateObj ? Util.dayKey(newDateObj) : b.date;
    const start = (typeof newStartMin === 'number') ? newStartMin : b.start;
    const end = start + service.duration;
    if (newDateObj && !Slots_dayValid(meta, service, newDateObj, start)) {
      return { ok: false, error: 'slot_invalid' };
    }
    if (conflicts(bookings, date, start, end, id)) return { ok: false, error: 'slot_taken' };
    if (newCustomer !== undefined && !newCustomer.trim()) return { ok: false, error: 'customer_required' };
    b.date = date;
    b.start = start;
    b.end = end;
    if (newCustomer !== undefined) b.customer = newCustomer.trim();
    return { ok: true, booking: b };
  }

  function saveBookings(storage, bookings) {
    try {
      storage.setItem(BOOK_KEY, JSON.stringify(bookings));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadBookings(storage, services) {
    let raw = null;
    try {
      raw = storage.getItem(BOOK_KEY);
    } catch (e) {
      return [];
    }
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (b) {
        return b && typeof b.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') &&
          Number.isInteger(b.start) && Number.isInteger(b.end) && b.end > b.start &&
          services.some(function (s) { return s.id === b.serviceId; }) &&
          typeof b.customer === 'string' && b.customer.trim();
      });
    } catch (e) {
      return [];
    }
  }

  // حجوزات يوم معين مرتبة بالبداية (لشاشة النشاط)
  function daySchedule(bookings, dateKey) {
    return bookings.filter(function (b) { return b.date === dateKey; })
      .slice()
      .sort(function (a, b) { return a.start - b.start; });
  }

  g.SalonBookings = {
    BOOK_KEY: BOOK_KEY,
    book: book,
    cancel: cancel,
    edit: edit,
    find: find,
    conflicts: conflicts,
    saveBookings: saveBookings,
    loadBookings: loadBookings,
    daySchedule: daySchedule,
  };
})(typeof window !== 'undefined' ? window : globalThis);
