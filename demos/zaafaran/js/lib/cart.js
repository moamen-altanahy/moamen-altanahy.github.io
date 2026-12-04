/*
 * cart.js — سلة الطلب: إضافة وتعديل كمية وحذف، وحساب الإجمالي من بيانات
 * المنيو مباشرة (لا يُخزَّن أي سعر في السلة). تُحفظ على جهاز الزائر فقط
 * (localStorage)؛ في الاختبارات نحقن مخزنًا وهميًا بنفس الواجهة.
 */
(function (g) {
  'use strict';

  const CART_KEY = 'zafaran:cart:v1';
  const MAX_QTY = 20;

  function findItem(menu, id) {
    return menu.items.find(function (i) { return i.id === id; }) || null;
  }

  function addonPrice(item, addonId) {
    const a = (item.addons || []).find(function (x) { return x.id === addonId; });
    return a ? a.price : 0;
  }

  function lineKey(itemId, addonIds) {
    return itemId + '|' + addonIds.slice().sort().join(',');
  }

  function createCart() { return []; }

  function addLine(cart, menu, itemId, addonIds, qty) {
    addonIds = addonIds || [];
    qty = qty || 1;
    const item = findItem(menu, itemId);
    if (!item) return { ok: false, error: 'item_not_found' };
    if (!item.available) return { ok: false, error: 'item_unavailable' };
    const validAddons = addonIds.filter(function (a) {
      return (item.addons || []).some(function (x) { return x.id === a; });
    });
    const key = lineKey(itemId, validAddons);
    const existing = cart.find(function (l) { return lineKey(l.itemId, l.addons) === key; });
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    } else {
      cart.push({ itemId: itemId, qty: Math.max(1, Math.min(MAX_QTY, qty)), addons: validAddons });
    }
    return { ok: true };
  }

  function setQty(cart, itemId, addonIds, qty) {
    const key = lineKey(itemId, addonIds);
    const idx = cart.findIndex(function (l) { return lineKey(l.itemId, l.addons) === key; });
    if (idx === -1) return false;
    if (qty <= 0) cart.splice(idx, 1);
    else cart[idx].qty = Math.min(MAX_QTY, qty);
    return true;
  }

  function removeLine(cart, itemId, addonIds) {
    return setQty(cart, itemId, addonIds, 0);
  }

  function lineUnitPrice(menu, line) {
    const item = findItem(menu, line.itemId);
    if (!item) return 0;
    return item.price + line.addons.reduce(function (s, a) { return s + addonPrice(item, a); }, 0);
  }

  function lineTotal(menu, line) {
    return lineUnitPrice(menu, line) * line.qty;
  }

  function cartTotal(menu, cart) {
    return cart.reduce(function (s, l) { return s + lineTotal(menu, l); }, 0);
  }

  function cartCount(cart) {
    return cart.reduce(function (s, l) { return s + l.qty; }, 0);
  }

  function saveCart(storage, cart) {
    try {
      storage.setItem(CART_KEY, JSON.stringify(cart));
      return true;
    } catch (e) {
      return false;
    }
  }

  // نتجاهل عند التحميل أي صنف لم يعد موجودًا أو أصبح غير متاح، وأي إضافة لم تعد معروفة.
  function loadCart(storage, menu) {
    let raw = null;
    try {
      raw = storage.getItem(CART_KEY);
    } catch (e) {
      return [];
    }
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) {
        const it = findItem(menu, l.itemId);
        return it && it.available && Number.isInteger(l.qty) && l.qty > 0;
      }).map(function (l) {
        const item = findItem(menu, l.itemId);
        return {
          itemId: l.itemId,
          qty: Math.min(MAX_QTY, l.qty),
          addons: (Array.isArray(l.addons) ? l.addons : []).filter(function (a) {
            return (item.addons || []).some(function (x) { return x.id === a; });
          }),
        };
      });
    } catch (e) {
      return [];
    }
  }

  g.RestCart = {
    CART_KEY: CART_KEY,
    MAX_QTY: MAX_QTY,
    createCart: createCart,
    addLine: addLine,
    setQty: setQty,
    removeLine: removeLine,
    lineUnitPrice: lineUnitPrice,
    lineTotal: lineTotal,
    cartTotal: cartTotal,
    cartCount: cartCount,
    saveCart: saveCart,
    loadCart: loadCart,
    lineKey: lineKey,
    findItem: findItem,
  };
})(typeof window !== 'undefined' ? window : globalThis);
