/*
 * hours.js — منطق مواعيد العمل: هل المطعم مفتوح الآن؟ ومتى يفتح تاليًا؟
 * يدعم النطاقات الممتدة بعد منتصف الليل (مثل الجمعة ١ظهرًا–١صباحًا)،
 * ويعامل الإغلاق «00:00» كنهاية اليوم. كل الحسابات بتوقيت جهاز الزائر.
 */
(function (g) {
  'use strict';

  function toMin(hhmm) {
    const parts = hhmm.split(':').map(Number);
    return parts[0] * 60 + parts[1];
  }

  // «00:00» كإغلاق تعني منتصف الليل نهاية اليوم، لا بداية يوم جديد.
  function closeMin(hhmm) {
    return hhmm === '00:00' ? 1440 : toMin(hhmm);
  }

  function rangesFor(hours, weekday) {
    return hours[String(weekday)] || [];
  }

  function isOpenAt(hours, date) {
    const wd = date.getDay();
    const t = date.getHours() * 60 + date.getMinutes();
    for (const range of rangesFor(hours, wd)) {
      const om = toMin(range[0]);
      const cm = closeMin(range[1]);
      if (cm > om) {
        if (t >= om && t < cm) return true;
      } else if (t >= om) {
        return true; // نطاق يمتد بعد منتصف الليل: الجزء المسائي
      }
    }
    // الجزء الصباحي من نطاق الأمس الممتد بعد منتصف الليل
    const ywd = (wd + 6) % 7;
    for (const range of rangesFor(hours, ywd)) {
      const om = toMin(range[0]);
      const cm = closeMin(range[1]);
      if (cm <= om && t < cm) return true;
    }
    return false;
  }

  // أقرب موعد فتح بعد اللحظة المعطاة؛ null لو المطعم مفتوح أصلًا.
  function nextOpening(hours, from) {
    if (isOpenAt(hours, from)) return null;
    const fromMin = from.getHours() * 60 + from.getMinutes();
    for (let d = 0; d < 8; d++) {
      const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + d);
      const opens = rangesFor(hours, day.getDay())
        .map(function (r) { return toMin(r[0]); })
        .sort(function (a, b) { return a - b; });
      for (const om of opens) {
        if (d > 0 || om > fromMin) {
          return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(om / 60), om % 60);
        }
      }
    }
    return null;
  }

  g.RestHours = { isOpenAt: isOpenAt, nextOpening: nextOpening, toMin: toMin, closeMin: closeMin };
})(typeof window !== 'undefined' ? window : globalThis);
