/*
 * util.js — أدوات عرض مشتركة: تنسيق الأسعار بالأرقام العربية، وتهريب نصوص HTML.
 */
(function (g) {
  'use strict';

  function fmtMoney(n) {
    return n.toLocaleString('ar-EG') + ' ج.م';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtTime(date) {
    return date.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  }

  g.RestUtil = { fmtMoney: fmtMoney, esc: esc, fmtTime: fmtTime };
})(typeof window !== 'undefined' ? window : globalThis);
