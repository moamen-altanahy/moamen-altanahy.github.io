/*
 * order-message.js — تجهيز نص رسالة الطلب للنسخ اليدوي.
 * لا يُرسل أي شيء: لا واتساب ولا خادم؛ النص يظهر للزائر لينسخه بنفسه.
 */
(function (g) {
  'use strict';

  function buildOrderMessage(menu, cart, note) {
    const Cart = g.RestCart;
    const Util = g.RestUtil;
    const lines = ['طلب جديد من ' + menu.meta.brand + ' (نموذج تجريبي):', ''];
    cart.forEach(function (l) {
      const item = Cart.findItem(menu, l.itemId);
      const addonNames = l.addons.map(function (a) {
        return item.addons.find(function (x) { return x.id === a; }).name;
      });
      const addonsText = addonNames.length ? ' — إضافات: ' + addonNames.join('، ') : '';
      lines.push('• ' + l.qty.toLocaleString('ar-EG') + ' × ' + item.name + addonsText +
        ' = ' + Util.fmtMoney(Cart.lineTotal(menu, l)));
    });
    lines.push('', 'الإجمالي: ' + Util.fmtMoney(Cart.cartTotal(menu, cart)));
    if (note && note.trim()) lines.push('', 'ملاحظات: ' + note.trim());
    return lines.join('\n');
  }

  g.RestOrder = { buildOrderMessage: buildOrderMessage };
})(typeof window !== 'undefined' ? window : globalThis);
