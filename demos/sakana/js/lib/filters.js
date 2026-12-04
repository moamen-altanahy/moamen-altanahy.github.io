/*
 * filters.js — منطق البحث والفلترة والترتيب.
 * كل الدوال نقية وتستقبل البيانات كمعطيات، فتُختبر في Node دون متصفح.
 * القاعدة الأهم: الفلاتر تعمل معًا (AND)، وحدود نطاق السعر شاملة للطرفين.
 */
(function (g) {
  'use strict';

  // يقبل الأرقام كنص أو رقم، ويرفض الفراغ والسالب وغير الرقمي بإرجاع null.
  function parseNumberOrNull(value) {
    if (value === null || value === undefined) return null;
    const s = String(value).trim();
    if (s === '') return null;
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }

  const SORT_KEYS = ['newest', 'priceAsc', 'priceDesc'];

  // توحيد شكل الفلاتر مهما كان مصدرها (نموذج الصفحة أو رابط URL).
  function normalizeFilters(raw) {
    raw = raw || {};
    return {
      q: String(raw.q || '').trim(),
      minPrice: parseNumberOrNull(raw.minPrice),
      maxPrice: parseNumberOrNull(raw.maxPrice),
      areas: Array.isArray(raw.areas) ? raw.areas.slice() : [],
      types: Array.isArray(raw.types) ? raw.types.slice() : [],
      purpose: raw.purpose === 'rent' || raw.purpose === 'sale' ? raw.purpose : 'any',
      minRooms: parseNumberOrNull(raw.minRooms),
      sort: SORT_KEYS.indexOf(raw.sort) >= 0 ? raw.sort : 'newest',
      favoritesOnly: raw.favoritesOnly === true,
    };
  }

  // نص البحث يشمل العنوان والمنطقة والوصف والمميزات، ويتجاهل حالة الأحرف اللاتينية.
  function searchableText(listing) {
    return [listing.title, listing.area, listing.description, (listing.features || []).join(' ')]
      .join(' ')
      .toLowerCase();
  }

  function matches(listing, f) {
    if (f.q && searchableText(listing).indexOf(f.q.toLowerCase()) === -1) return false;
    if (f.minPrice !== null && listing.price < f.minPrice) return false; // الحد الأدنى شامل
    if (f.maxPrice !== null && listing.price > f.maxPrice) return false; // الحد الأقصى شامل
    if (f.areas.length && f.areas.indexOf(listing.area) === -1) return false;
    if (f.types.length && f.types.indexOf(listing.type) === -1) return false;
    if (f.purpose !== 'any' && listing.purpose !== f.purpose) return false;
    if (f.minRooms !== null && listing.rooms < f.minRooms) return false;
    return true;
  }

  function sortListings(listings, sortKey) {
    const arr = listings.slice();
    if (sortKey === 'priceAsc') {
      arr.sort((a, b) => a.price - b.price);
    } else if (sortKey === 'priceDesc') {
      arr.sort((a, b) => b.price - a.price);
    } else {
      // الأحدث أولًا حسب تاريخ الإعلان
      arr.sort((a, b) => (a.listedAt < b.listedAt ? 1 : a.listedAt > b.listedAt ? -1 : 0));
    }
    return arr;
  }

  // الترتيب: فلترة بكل الشروط معًا، ثم قصر على المفضلة إن طُلب، ثم ترتيب.
  function applyFilters(listings, rawFilters, opts) {
    const f = normalizeFilters(rawFilters);
    let out = (listings || []).filter((l) => matches(l, f));
    if (f.favoritesOnly && opts && Array.isArray(opts.favorites)) {
      out = out.filter((l) => opts.favorites.indexOf(l.id) !== -1);
    }
    return sortListings(out, f.sort);
  }

  // سعر المتر: السعر ÷ المساحة (جنيه/م² للبيع، أو إيجار شهري/م² للإيجار). null لو المساحة غير صالحة.
  function pricePerSqm(listing) {
    if (!listing || !(listing.size > 0) || !(listing.price >= 0)) return null;
    return Math.round(listing.price / listing.size);
  }

  // الأرخص سعرًا للمتر بين إعلانات المقارنة. لا مقارنة ذات معنى بين بيع وإيجار أو إعلان واحد فقط.
  function bestValueId(listings) {
    const ok = (listings || []).filter((l) => pricePerSqm(l) !== null);
    if (ok.length < 2) return null;
    if (new Set(ok.map((l) => l.purpose)).size > 1) return null;
    return ok.slice().sort((a, b) => pricePerSqm(a) - pricePerSqm(b))[0].id;
  }

  g.AqarFilters = { pricePerSqm, bestValueId, parseNumberOrNull, normalizeFilters, matches, sortListings, applyFilters };
})(typeof window !== 'undefined' ? window : globalThis);
