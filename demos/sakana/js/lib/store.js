/*
 * store.js — المفضلة وقائمة المقارنة على جهاز المستخدم فقط (localStorage).
 * لا يوجد خادم ولا تُرسل البيانات لأي جهة؛ لو التخزين غير متاح نستخدم ذاكرة مؤقتة.
 * في الاختبارات نحقن مخزنًا وهميًا بنفس الواجهة فنختبر نفس الكود.
 */
(function (g) {
  'use strict';

  const FAV_KEY = 'aqar:favorites:v1';
  const CMP_KEY = 'aqar:compare:v1';
  const COMPARE_LIMIT = 3;

  function safeGet(storage, key) {
    try { return storage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(storage, key, value) {
    try { storage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function readIds(storage, key) {
    const raw = safeGet(storage, key);
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
    } catch (e) {
      return [];
    }
  }

  function makeStore(storage) {
    let backend = storage;
    if (!backend && typeof localStorage !== 'undefined') backend = localStorage;
    if (!backend) {
      const memory = {};
      backend = {
        getItem: (k) => (Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null),
        setItem: (k, v) => { memory[k] = String(v); },
      };
    }
    return {
      getFavorites() { return readIds(backend, FAV_KEY); },
      isFavorite(id) { return this.getFavorites().indexOf(id) !== -1; },
      toggleFavorite(id) {
        const favs = readIds(backend, FAV_KEY);
        const i = favs.indexOf(id);
        if (i >= 0) favs.splice(i, 1); else favs.push(id);
        safeSet(backend, FAV_KEY, JSON.stringify(favs));
        return favs;
      },
      getCompare() { return readIds(backend, CMP_KEY); },
      // يضيف أو يزيل؛ يرفض الرابع ويعيد full=true حتى توضح الواجهة السبب.
      toggleCompare(id) {
        const cmp = readIds(backend, CMP_KEY);
        const i = cmp.indexOf(id);
        if (i >= 0) {
          cmp.splice(i, 1);
          safeSet(backend, CMP_KEY, JSON.stringify(cmp));
          return { ids: cmp, ok: true, full: false };
        }
        if (cmp.length >= COMPARE_LIMIT) return { ids: cmp, ok: false, full: true };
        cmp.push(id);
        safeSet(backend, CMP_KEY, JSON.stringify(cmp));
        return { ids: cmp, ok: true, full: false };
      },
      clearCompare() { safeSet(backend, CMP_KEY, JSON.stringify([])); },
      COMPARE_LIMIT,
    };
  }

  g.AqarStore = { makeStore, COMPARE_LIMIT, FAV_KEY, CMP_KEY };
})(typeof window !== 'undefined' ? window : globalThis);
