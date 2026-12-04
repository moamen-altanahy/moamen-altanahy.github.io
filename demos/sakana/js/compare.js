/*
 * compare.js — مقارنة جنبًا إلى جنب حتى ثلاثة إعلانات.
 * القائمة من المخزن المحلي، ويمكن تمرير ?ids=A-101,A-104 للمعاينة والاختبار.
 */
(function () {
  'use strict';
  const U = window.AqarUtil;
  const F = window.AqarFilters;
  const store = window.AqarStore.makeStore();
  const root = document.getElementById('compareRoot');
  const listings = window.AQAR_DATA.listings;

  const params = new URLSearchParams(location.search);
  let ids;
  if (params.get('ids')) {
    ids = params.get('ids').split(',').filter(Boolean).slice(0, store.COMPARE_LIMIT);
  } else {
    ids = store.getCompare();
  }

  document.querySelectorAll('[data-compare-count]').forEach((el) => {
    el.textContent = U.formatNumber(store.getCompare().length);
  });

  function render() {
    root.innerHTML = '';
    const selected = ids.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

    if (selected.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty compare-empty';
      empty.innerHTML = '<p>لم تختر أي إعلان للمقارنة بعد.</p><p>من الصفحة الرئيسية اضغط «قارن» على أي إعلان، حتى ثلاثة إعلانات.</p>';
      const back = document.createElement('a');
      back.className = 'btn-primary';
      back.style.textDecoration = 'none';
      back.href = 'index.html';
      back.textContent = 'تصفح العقارات';
      empty.appendChild(back);
      root.appendChild(empty);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'compare-table-wrap';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'جدول مقارنة العقارات');
    const table = document.createElement('table');
    table.className = 'compare-table';
    const colgroup = document.createElement('colgroup');
    const attrCol = document.createElement('col');
    attrCol.style.width = '110px';
    colgroup.appendChild(attrCol);
    selected.forEach(() => colgroup.appendChild(document.createElement('col')));
    table.appendChild(colgroup);

    const bestId = F.bestValueId(selected);
    const rows = [
      ['الصورة', (l) => {
        const img = U.imageInfo(l);
        if (img.placeholder) {
          const d = document.createElement('div');
          d.className = 'card-placeholder';
          d.style.minHeight = '90px';
          d.textContent = 'بلا صورة';
          return d;
        }
        const image = document.createElement('img');
        image.src = img.src;
        image.alt = l.title;
        return image;
      }],
      ['الإعلان', (l) => {
        const a = document.createElement('a');
        a.href = U.listingUrl(l);
        a.textContent = l.title + ' (' + l.id + ')';
        return a;
      }],
      ['السعر', (l) => document.createTextNode(U.formatPrice(l))],
      ['سعر المتر', (l) => {
        const v = F.pricePerSqm(l);
        const span = document.createElement('span');
        span.textContent = v === null ? '—' : U.formatNumber(v) + (l.purpose === 'rent' ? ' ج/م² شهريًا' : ' ج/م²');
        if (l.id === bestId) {
          const b = document.createElement('strong');
          b.className = 'best-value';
          b.textContent = 'الأرخص للمتر';
          span.appendChild(b);
        }
        return span;
      }],
      ['الغرض', (l) => document.createTextNode(U.purposeLabel(l.purpose))],
      ['النوع', (l) => document.createTextNode(U.typeLabel(l.type))],
      ['المنطقة', (l) => document.createTextNode(l.area)],
      ['المساحة', (l) => document.createTextNode(U.formatNumber(l.size) + ' م²')],
      ['الغرف', (l) => document.createTextNode(U.formatNumber(l.rooms))],
      ['الحمامات', (l) => document.createTextNode(U.formatNumber(l.baths))],
      ['الدور', (l) => document.createTextNode(l.floor === 0 ? 'أرضي' : U.formatNumber(l.floor))],
      ['التشطيب', (l) => document.createTextNode(l.finishing)],
      ['تاريخ الإعلان', (l) => document.createTextNode(U.dateLabel(l.listedAt))],
      ['', (l) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-ghost';
        btn.textContent = 'إزالة من المقارنة';
        btn.addEventListener('click', () => {
          ids = ids.filter((x) => x !== l.id);
          if (store.getCompare().indexOf(l.id) >= 0) store.toggleCompare(l.id);
          render();
          document.querySelectorAll('[data-compare-count]').forEach((el) => {
            el.textContent = U.formatNumber(store.getCompare().length);
          });
        });
        return btn;
      }],
    ];

    rows.forEach(([label, cellFn]) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.className = 'attr';
      th.textContent = label;
      tr.appendChild(th);
      selected.forEach((l) => {
        const td = document.createElement('td');
        td.appendChild(cellFn(l));
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });

    wrap.appendChild(table);
    root.appendChild(wrap);

    /* لافتة «الأرخص للمتر» فوق الجدول حتى تُرى قبل تفاصيل الصفوف. */
    if (bestId) {
      const best = selected.find((l) => l.id === bestId);
      const banner = document.createElement('p');
      banner.className = 'best-value-banner';
      banner.textContent = 'الأرخص للمتر: ' + best.title + ' (' + best.id + ') — ' +
        U.formatNumber(F.pricePerSqm(best)) + (best.purpose === 'rent' ? ' ج/م² شهريًا' : ' ج/م²') + '.';
      root.insertBefore(banner, wrap);
    } else if (selected.length >= 2) {
      const note = document.createElement('p');
      note.className = 'best-value-note';
      note.textContent = 'لا تظهر علامة «الأرخص للمتر» هنا لأن المقارنة تخلط بيعًا وإيجارًا — السعران على مقياسين مختلفين، فقارن إعلانات من الغرض نفسه لتظهر العلامة.';
      root.insertBefore(note, wrap);
    }

    // تلميح التمرير يظهر فقط عندما يتجاوز الجدول عرض حاويته فعلًا.
    const hint = document.createElement('p');
    hint.className = 'compare-scroll-hint';
    hint.textContent = 'مرّر الجدول أفقيًا لرؤية كل الأعمدة — الجدول يتحرك داخل إطاره فقط.';
    if (wrap.scrollWidth > wrap.clientWidth) hint.classList.add('visible');
    root.appendChild(hint);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn-ghost';
    clearBtn.style.marginTop = '14px';
    clearBtn.textContent = 'مسح كل المقارنة';
    clearBtn.addEventListener('click', () => {
      store.clearCompare();
      ids = [];
      render();
      document.querySelectorAll('[data-compare-count]').forEach((el) => {
        el.textContent = U.formatNumber(0);
      });
    });
    root.appendChild(clearBtn);
  }

  render();
})();
