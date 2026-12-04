/*
 * home.js — الصفحة الرئيسية: البحث والفلاتر والشبكة والمفضلة والمقارنة.
 * حالة الفلاتر تُحفظ في رابط الصفحة (query string) فتُنسخ أو تُحفظ أو تُعاد مشاركتها كما هي.
 */
(function () {
  'use strict';
  const U = window.AqarUtil;
  const F = window.AqarFilters;
  const store = window.AqarStore.makeStore();
  const listings = window.AQAR_DATA.listings;

  const els = {
    q: document.getElementById('q'),
    minPrice: document.getElementById('minPrice'),
    maxPrice: document.getElementById('maxPrice'),
    purpose: document.getElementById('purpose'),
    minRooms: document.getElementById('minRooms'),
    sort: document.getElementById('sort'),
    favOnly: document.getElementById('favOnly'),
    areaChecks: document.getElementById('areaChecks'),
    typeChecks: document.getElementById('typeChecks'),
    grid: document.getElementById('grid'),
    resultsCount: document.getElementById('resultsCount'),
    emptyState: document.getElementById('emptyState'),
    resetBtn: document.getElementById('resetBtn'),
    resetFromEmpty: document.getElementById('resetFromEmpty'),
  };

  const AREAS = Array.from(new Set(listings.map((l) => l.area))).sort();
  const TYPES = Array.from(new Set(listings.map((l) => l.type)));

  // بناء اختيارات المناطق والأنواع من البيانات نفسها، لا مكتوبة يدويًا.
  function buildChecks(container, values, name, labelFn) {
    values.forEach((v) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = name;
      input.value = v;
      label.appendChild(input);
      label.appendChild(document.createTextNode(' ' + labelFn(v)));
      container.appendChild(label);
    });
  }
  buildChecks(els.areaChecks, AREAS, 'areas', (v) => v);
  buildChecks(els.typeChecks, TYPES, 'types', U.typeLabel);

  function checkedValues(name) {
    return Array.from(document.querySelectorAll('input[name="' + name + '"]:checked')).map((i) => i.value);
  }

  function currentFilters() {
    return {
      q: els.q.value,
      minPrice: els.minPrice.value,
      maxPrice: els.maxPrice.value,
      purpose: els.purpose.value,
      minRooms: els.minRooms.value,
      sort: els.sort.value,
      areas: checkedValues('areas'),
      types: checkedValues('types'),
      favoritesOnly: els.favOnly.checked,
    };
  }

  // قراءة الحالة من الرابط عند الفتح (تصلح للمشاركة وللاختبار اليدوي).
  function applyParams(params) {
    els.q.value = params.get('q') || '';
    els.minPrice.value = params.get('min') || '';
    els.maxPrice.value = params.get('max') || '';
    els.purpose.value = ['sale', 'rent'].indexOf(params.get('purpose')) >= 0 ? params.get('purpose') : 'any';
    els.minRooms.value = params.get('rooms') || '';
    els.sort.value = ['newest', 'priceAsc', 'priceDesc'].indexOf(params.get('sort')) >= 0 ? params.get('sort') : 'newest';
    els.favOnly.checked = params.get('fav') === '1';
    const areas = (params.get('areas') || '').split(',').filter(Boolean);
    const types = (params.get('types') || '').split(',').filter(Boolean);
    document.querySelectorAll('input[name="areas"]').forEach((i) => { i.checked = areas.indexOf(i.value) >= 0; });
    document.querySelectorAll('input[name="types"]').forEach((i) => { i.checked = types.indexOf(i.value) >= 0; });
  }

  function writeParams() {
    const f = currentFilters();
    const p = new URLSearchParams();
    if (f.q.trim()) p.set('q', f.q.trim());
    if (f.minPrice) p.set('min', f.minPrice);
    if (f.maxPrice) p.set('max', f.maxPrice);
    if (f.purpose !== 'any') p.set('purpose', f.purpose);
    if (f.minRooms) p.set('rooms', f.minRooms);
    if (f.sort !== 'newest') p.set('sort', f.sort);
    if (f.favoritesOnly) p.set('fav', '1');
    if (f.areas.length) p.set('areas', f.areas.join(','));
    if (f.types.length) p.set('types', f.types.join(','));
    const qs = p.toString();
    history.replaceState(null, '', qs ? '?' + qs : location.pathname.split('/').pop());
  }

  function placeholderBlock() {
    const div = document.createElement('div');
    div.className = 'card-placeholder';
    div.innerHTML =
      '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#5c5550" stroke-width="1.5" aria-hidden="true">' +
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><rect x="10" y="14" width="4" height="7"/></svg>' +
      '<span>لا توجد صورة لهذا الإعلان بعد</span>';
    return div;
  }

  function card(listing) {
    const article = document.createElement('article');
    article.className = 'card';

    const media = document.createElement('a');
    media.className = 'card-media';
    media.href = U.listingUrl(listing);
    const img = U.imageInfo(listing);
    if (img.placeholder) {
      media.appendChild(placeholderBlock());
    } else {
      const image = document.createElement('img');
      image.src = img.src;
      image.alt = listing.title;
      image.loading = 'lazy';
      media.appendChild(image);
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const price = document.createElement('p');
    price.className = 'card-price';
    price.textContent = U.formatPrice(listing);

    const title = document.createElement('h3');
    title.className = 'card-title';
    const titleLink = document.createElement('a');
    titleLink.href = U.listingUrl(listing);
    titleLink.textContent = listing.title;
    title.appendChild(titleLink);

    const meta = document.createElement('p');
    meta.className = 'card-meta';
    meta.textContent = listing.area + ' · ' + U.typeLabel(listing.type) + ' · ' +
      U.formatNumber(listing.rooms) + ' غرف · ' + U.formatNumber(listing.size) + ' م²';

    const badges = document.createElement('div');
    badges.className = 'card-badges';
    const purpose = document.createElement('span');
    purpose.className = 'badge purpose-' + listing.purpose;
    purpose.textContent = U.purposeLabel(listing.purpose);
    badges.appendChild(purpose);

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'icon-btn';
    const syncFav = () => {
      const on = store.isFavorite(listing.id);
      favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      favBtn.textContent = on ? '♥ في المفضلة' : '♡ أضف للمفضلة';
    };
    favBtn.addEventListener('click', () => { store.toggleFavorite(listing.id); syncFav(); render(); });
    syncFav();

    const cmpBtn = document.createElement('button');
    cmpBtn.type = 'button';
    cmpBtn.className = 'icon-btn';
    const syncCmp = () => {
      const on = store.getCompare().indexOf(listing.id) >= 0;
      cmpBtn.classList.toggle('in-compare', on);
      cmpBtn.textContent = on ? '✓ في المقارنة' : 'قارن';
    };
    cmpBtn.addEventListener('click', () => {
      const res = store.toggleCompare(listing.id);
      if (!res.ok && res.full) {
        cmpBtn.textContent = 'المقارنة ممتلئة (٣ كحد أقصى)';
        setTimeout(syncCmp, 1600);
        return;
      }
      syncCmp();
      updateNavCount();
    });
    syncCmp();

    actions.appendChild(favBtn);
    actions.appendChild(cmpBtn);

    body.appendChild(price);
    body.appendChild(title);
    body.appendChild(meta);
    body.appendChild(badges);
    body.appendChild(actions);

    article.appendChild(media);
    article.appendChild(body);
    return article;
  }

  function updateNavCount() {
    document.querySelectorAll('[data-compare-count]').forEach((el) => {
      el.textContent = U.formatNumber(store.getCompare().length);
    });
  }

  function render() {
    const filtered = F.applyFilters(listings, currentFilters(), { favorites: store.getFavorites() });
    els.grid.innerHTML = '';
    filtered.forEach((l) => els.grid.appendChild(card(l)));
    els.emptyState.hidden = filtered.length > 0;
    els.resultsCount.innerHTML = 'عدد النتائج: <strong>' + U.formatNumber(filtered.length) +
      '</strong> من إجمالي ' + U.formatNumber(listings.length) + ' إعلانًا';
    updateNavCount();
  }

  function resetAll() {
    els.q.value = '';
    els.minPrice.value = '';
    els.maxPrice.value = '';
    els.purpose.value = 'any';
    els.minRooms.value = '';
    els.sort.value = 'newest';
    els.favOnly.checked = false;
    document.querySelectorAll('input[name="areas"], input[name="types"]').forEach((i) => { i.checked = false; });
    writeParams();
    render();
  }

  // أي تغيير في أي فلتر يعيد الحساب فورًا.
  document.getElementById('filtersForm').addEventListener('input', () => { writeParams(); render(); });
  els.q.addEventListener('input', () => { writeParams(); render(); });
  els.resetBtn.addEventListener('click', resetAll);
  els.resetFromEmpty.addEventListener('click', resetAll);

  applyParams(new URLSearchParams(location.search));
  render();
})();
