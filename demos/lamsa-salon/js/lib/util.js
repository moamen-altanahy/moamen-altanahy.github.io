/*
 * util.js — أدوات عرض مشتركة: تنسيق الأسعار والأوقات، وتهريب نصوص HTML.
 */
(function (g) {
  'use strict';
  function fmtMoney(n) { return n.toLocaleString('ar-EG') + ' ج.م'; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(date) {
    return date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function fmtTime(date) {
    return date.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  }
  // مفتاح يوم محلي YYYY-MM-DD بدون مشاكل المناطق الزمنية
  function dayKey(date) {
    const p = (n) => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + p(date.getMonth() + 1) + '-' + p(date.getDate());
  }
  function minToHHMM(min) {
    const p = (n) => String(n).padStart(2, '0');
    return p(Math.floor(min / 60)) + ':' + p(min % 60);
  }
  g.SalonUtil = { fmtMoney, esc, fmtDate, fmtTime, dayKey, minToHHMM };
})(typeof window !== 'undefined' ? window : globalThis);
