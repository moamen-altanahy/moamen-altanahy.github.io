/*
 * history.js — آخر الطلبات التي جهّزها الزائر، محفوظة على جهازه فقط، مع "اطلب تاني".
 * لا تُحفظ أسعار: الإجمالي يُحسب دائمًا من المنيو الحالي، والصنف الذي أصبح غير متاح يُتخطى ويُبلَّغ عنه.
 */
(function (g) {
  'use strict';
  const KEY = 'zafaran:history:v1';
  const MAX = 5;

  function save(storage, cart, when) {
    if (!cart.length) return false;
    let list = load(storage);
    list.unshift({ at: (when || new Date()).toISOString(),
      lines: cart.map(function (l) { return { itemId: l.itemId, qty: l.qty, addons: l.addons.slice() }; }) });
    list = list.slice(0, MAX);
    try { storage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }

  function load(storage) {
    try {
      const arr = JSON.parse(storage.getItem(KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (o) {
        return o && typeof o.at === 'string' && Array.isArray(o.lines);
      }).slice(0, MAX);
    } catch (e) { return []; }
  }

  // يضيف أصناف طلب قديم للسلة الحالية. يرجع ما أُضيف وما تُخطي (لم يعد متاحًا).
  function reorder(cart, menu, order) {
    const added = []; const skipped = [];
    order.lines.forEach(function (l) {
      const res = g.RestCart.addLine(cart, menu, l.itemId, l.addons || [], l.qty);
      (res.ok ? added : skipped).push(l.itemId);
    });
    return { added: added, skipped: skipped };
  }

  g.RestHistory = { KEY: KEY, MAX: MAX, save: save, load: load, reorder: reorder };
})(typeof window !== 'undefined' ? window : globalThis);
