/*
 * details.js — صفحة تفاصيل الإعلان + زر «أنا مهتم» الذي يجهّز نص رسالة فقط.
 * لا يوجد أي إرسال فعلي: النص يظهر لينسخه المستخدم بنفسه، وهذا موثق في الصفحة.
 */
(function () {
  'use strict';
  const U = window.AqarUtil;
  const F = window.AqarFilters;
  const store = window.AqarStore.makeStore();
  const root = document.getElementById('detailsRoot');

  document.querySelectorAll('[data-compare-count]').forEach((el) => {
    el.textContent = U.formatNumber(store.getCompare().length);
  });

  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const listing = window.AQAR_DATA.listings.find((l) => l.id === id);

  if (!listing) {
    const box = document.createElement('div');
    box.className = 'empty';
    box.innerHTML = '<p>هذا الإعلان غير موجود. ربما حُذف أو أن الرابط غير صحيح.</p>';
    const back = document.createElement('a');
    back.className = 'btn btn-primary';
    back.style.textDecoration = 'none';
    back.href = 'index.html';
    back.textContent = 'العودة لكل العقارات';
    box.appendChild(back);
    root.appendChild(box);
    return;
  }

  document.title = listing.title + ' — سكنى (نموذج تجريبي)';

  const backLink = document.createElement('a');
  backLink.className = 'back-link';
  backLink.href = 'index.html';
  backLink.textContent = '→ العودة للنتائج';
  root.appendChild(backLink);

  const grid = document.createElement('div');
  grid.className = 'details-grid';

  // الصورة أو الغلاف البديل
  const media = document.createElement('div');
  media.className = 'details-media';
  const img = U.imageInfo(listing);
  if (img.placeholder) {
    const ph = document.createElement('div');
    ph.className = 'card-placeholder';
    ph.innerHTML =
      '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#5c5550" stroke-width="1.5" aria-hidden="true">' +
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><rect x="10" y="14" width="4" height="7"/></svg>' +
      '<span>لا توجد صورة لهذا الإعلان بعد — يظهر بغلاف بديل بدل أن يبدو مكسورًا</span>';
    media.appendChild(ph);
  } else {
    const image = document.createElement('img');
    image.src = img.src;
    image.alt = listing.title;
    media.appendChild(image);
  }

  const info = document.createElement('div');

  const badges = document.createElement('div');
  badges.className = 'card-badges';
  badges.innerHTML =
    '<span class="badge purpose-' + listing.purpose + '">' + U.purposeLabel(listing.purpose) + '</span>' +
    '<span class="badge">' + U.typeLabel(listing.type) + '</span>' +
    '<span class="badge">كود ' + listing.id + '</span>';

  const title = document.createElement('h1');
  title.className = 'details-title';
  title.textContent = listing.title;

  const price = document.createElement('p');
  price.className = 'details-price';
  price.textContent = U.formatPrice(listing);

  const meta = document.createElement('p');
  meta.className = 'details-meta';
  meta.textContent = listing.area + ' · أُعلن في ' + U.dateLabel(listing.listedAt);

  const facts = document.createElement('dl');
  facts.className = 'facts';
  const ppm = F.pricePerSqm(listing);
  const factItems = [
    ['المساحة', U.formatNumber(listing.size) + ' م²'],
    ['سعر المتر', ppm === null ? '—' : U.formatNumber(ppm) + (listing.purpose === 'rent' ? ' ج/م² شهريًا' : ' ج/م²')],
    ['الغرف', U.formatNumber(listing.rooms)],
    ['الحمامات', U.formatNumber(listing.baths)],
    ['الدور', listing.floor === 0 ? 'أرضي' : U.formatNumber(listing.floor)],
    ['التشطيب', listing.finishing],
    ['المنطقة', listing.area],
    ['الغرض', U.purposeLabel(listing.purpose)],
    ['تاريخ الإعلان', U.dateLabel(listing.listedAt)],
  ];
  factItems.forEach(([k, v]) => {
    const cell = document.createElement('div');
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    cell.appendChild(dt); cell.appendChild(dd);
    facts.appendChild(cell);
  });

  const desc = document.createElement('p');
  desc.textContent = listing.description;

  const featTitle = document.createElement('h2');
  featTitle.style.fontSize = '18px';
  featTitle.textContent = 'المميزات';
  const featList = document.createElement('ul');
  featList.className = 'features-list';
  (listing.features || []).forEach((f) => {
    const li = document.createElement('li');
    li.textContent = f;
    featList.appendChild(li);
  });

  const interestBtn = document.createElement('button');
  interestBtn.type = 'button';
  interestBtn.className = 'btn-primary';
  interestBtn.textContent = 'أنا مهتم — جهّز رسالة';
  interestBtn.style.marginTop = '10px';

  info.appendChild(badges);
  info.appendChild(title);
  info.appendChild(price);
  info.appendChild(meta);
  info.appendChild(facts);
  info.appendChild(desc);
  info.appendChild(featTitle);
  info.appendChild(featList);
  info.appendChild(interestBtn);

  grid.appendChild(media);
  grid.appendChild(info);
  root.appendChild(grid);

  // لوحة الرسالة المجهزة: نص للنسخ فقط، بلا إرسال.
  function openInterestPanel() {
    if (document.getElementById('interestPanel')) return;
    const panel = document.createElement('div');
    panel.className = 'interest-panel';
    panel.id = 'interestPanel';

    const h = document.createElement('h2');
    h.style.fontSize = '17px';
    h.textContent = 'نص الرسالة المجهز';

    const note = document.createElement('p');
    note.className = 'interest-note';
    note.textContent = 'هذا نموذج تدريبي: لا يوجد رقم وسيط حقيقي ولا يُرسل أي شيء. النص جاهز لتنسخه بنفسك، وفي موقع حقيقي كان سيُرسل لرقم النشاط.';

    const area = document.createElement('textarea');
    area.readOnly = true;
    area.value = window.AqarMessage.buildInterestMessage(listing, window.AqarUtil);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-primary';
    copyBtn.textContent = 'انسخ النص';
    const status = document.createElement('p');
    status.className = 'interest-note';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(area.value);
        status.textContent = 'تم النسخ إلى الحافظة.';
      } catch (e) {
        area.focus();
        area.select();
        status.textContent = 'النسخ التلقائي غير متاح هنا — حدّد النص وانسخه يدويًا.';
      }
    });

    panel.appendChild(h);
    panel.appendChild(note);
    panel.appendChild(area);
    panel.appendChild(copyBtn);
    panel.appendChild(status);
    info.appendChild(panel);
    area.focus();
  }

  interestBtn.addEventListener('click', openInterestPanel);
  if (params.get('msg') === '1') openInterestPanel(); // وسيط مساعد للمعاينة والاختبار
})();
