/*
 * slots.js — توليد الخانات المتاحة: من مواعيد العمل ومدة الخدمة،
 * مع استبعاد فترات الراحة، والخانات المحجوزة، والخانات الماضية.
 * كل الحسابات بتوقيت جهاز الزائر. دوال نقية قابلة للاختبار.
 */
(function (g) {
  'use strict';

  function toMin(hhmm) {
    const p = hhmm.split(':').map(Number);
    return p[0] * 60 + p[1];
  }

  // تقاطع فترتين [aStart,aEnd) و[bStart,bEnd) بالدقائق
  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  // كل خانات اليوم لخدمة معينة: [{ start: دقائق, end: دقائق, blocked: 'break'|null }]
  function daySlots(meta, service, date) {
    const wd = String(date.getDay());
    const ranges = meta.hours[wd] || [];
    const breaks = meta.breaks[wd] || [];
    const step = meta.slotStepMinutes || 15;
    const out = [];
    for (const range of ranges) {
      const open = toMin(range[0]);
      const close = toMin(range[1]) === 0 ? 1440 : toMin(range[1]);
      for (let s = open; s + service.duration <= close; s += step) {
        const e = s + service.duration;
        const inBreak = breaks.some(function (b) {
          return overlaps(s, e, toMin(b[0]), toMin(b[1]));
        });
        out.push({ start: s, end: e, blocked: inBreak ? 'break' : null });
      }
    }
    return out;
  }

  // الخانات المتاحة فعلًا: لا راحة، لا حجز متعارض، لا ماضٍ (لو اليوم هو اليوم الحالي)
  function availableSlots(meta, service, date, bookings, now) {
    const Util = g.SalonUtil;
    const key = Util.dayKey(date);
    const nowMin = now ? now.getHours() * 60 + now.getMinutes() : -1;
    const isToday = now ? Util.dayKey(now) === key : false;
    return daySlots(meta, service, date).filter(function (slot) {
      if (slot.blocked) return false;
      if (isToday && slot.start <= nowMin) return false; // الماضي يُستبعد (الحالية أيضًا لأنها بدأت)
      const taken = bookings.some(function (b) {
        return b.date === key && overlaps(slot.start, slot.end, b.start, b.end);
      });
      return !taken;
    });
  }

  // أقرب خانة متاحة خلال daysAhead يومًا (يشمل اليوم): { date, slot } أو null
  function nextAvailable(meta, service, bookings, now, daysAhead) {
    const n = daysAhead || 14;
    for (let i = 0; i < n; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const free = availableSlots(meta, service, d, bookings, now);
      if (free.length) return { date: d, slot: free[0] };
    }
    return null;
  }

  g.SalonSlots = { nextAvailable: nextAvailable, toMin: toMin, overlaps: overlaps, daySlots: daySlots, availableSlots: availableSlots };
})(typeof window !== 'undefined' ? window : globalThis);
