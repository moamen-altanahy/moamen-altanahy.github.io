/*
 * message.js — تجهيز رسالة «أنا مهتم» كنص فقط.
 * النموذج لا يرسل أي رسالة ولا يحتوي أي رقم هاتف أو رابط تواصل حقيقي:
 * يعرض النص للمستخدم لينسخه بنفسه لو أراد، وهذا مقصود وموثق.
 */
(function (g) {
  'use strict';

  function buildInterestMessage(listing, util) {
    const price = util.formatPrice(listing);
    return [
      'مرحبًا،',
      'أنا مهتم بالإعلان: «' + listing.title + '» (كود ' + listing.id + ').',
      'المنطقة: ' + listing.area + ' — السعر المعروض: ' + price + '.',
      'أرجو التواصل لترتيب معاينة.',
      '',
      '— أُعدّت هذه الرسالة من نموذج تدريبي ولم تُرسل لأي جهة.',
    ].join('\n');
  }

  g.AqarMessage = { buildInterestMessage };
})(typeof window !== 'undefined' ? window : globalThis);
