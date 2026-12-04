/*
 * app.js — واجهة صفحة المنيو والسلة (متصفح فقط؛ المنطق القابل للاختبار في js/lib).
 */
(function () {
  'use strict';

  const menu = window.MENU_DATA;
  const Cart = window.RestCart;
  const Hours = window.RestHours;
  const Util = window.RestUtil;

  const state = {
    cart: Cart.loadCart(window.localStorage, menu),
    picked: {}, // itemId → مجموعة الإضافات المختارة حاليًا في الكارت
    open: false,
  };

  const els = {
    hoursChip: document.getElementById('hoursChip'),
    menuRoot: document.getElementById('menuRoot'),
    cartRoot: document.getElementById('cartRoot'),
    historyRoot: document.getElementById('historyRoot'),
    cartBar: document.getElementById('cartBar'),
    cartBarText: document.getElementById('cartBarText'),
    orderArea: document.getElementById('orderArea'),
    orderNote: document.getElementById('orderNote'),
    orderOut: document.getElementById('orderOut'),
    orderHint: document.getElementById('orderHint'),
    prepareBtn: document.getElementById('prepareBtn'),
    copyBtn: document.getElementById('copyBtn'),
  };

  function persist() {
    Cart.saveCart(window.localStorage, state.cart);
  }

  function refreshHours() {
    const now = new Date();
    state.open = Hours.isOpenAt(menu.meta.hours, now);
    if (state.open) {
      els.hoursChip.className = 'chip open';
      els.hoursChip.textContent = 'مفتوح الآن';
    } else {
      const nxt = Hours.nextOpening(menu.meta.hours, now);
      els.hoursChip.className = 'chip closed';
      els.hoursChip.textContent = nxt
        ? 'مغلق الآن — يفتح ' + nxt.toLocaleDateString('ar-EG', { weekday: 'long' }) + ' ' + Util.fmtTime(nxt)
        : 'مغلق الآن';
    }
    els.prepareBtn.disabled = !state.open || state.cart.length === 0;
  }

  function renderMenu() {
    els.menuRoot.innerHTML = '';
    menu.categories.forEach(function (cat) {
      const items = menu.items.filter(function (i) { return i.category === cat.id; });
      if (!items.length) return;
      const section = document.createElement('section');
      section.className = 'menu-section';
      section.id = 'cat-' + cat.id;
      const h = document.createElement('h2');
      h.textContent = cat.name;
      section.appendChild(h);
      const grid = document.createElement('div');
      grid.className = 'items-grid';
      items.forEach(function (item) { grid.appendChild(renderItem(item)); });
      section.appendChild(grid);
      els.menuRoot.appendChild(section);
    });
  }

  function renderItem(item) {
    const card = document.createElement('article');
    card.className = 'item-card' + (item.available ? '' : ' unavailable');
    const addons = item.addons || [];
    const pickedSet = state.picked[item.id] || (state.picked[item.id] = new Set());

    let addonsHtml = '';
    if (item.available && addons.length) {
      addonsHtml = '<fieldset class="addons"><legend>إضافات</legend>' + addons.map(function (a) {
        return '<label class="addon"><input type="checkbox" data-addon="' + Util.esc(a.id) + '"> ' +
          Util.esc(a.name) + ' <span class="addon-price">+' + Util.fmtMoney(a.price) + '</span></label>';
      }).join('') + '</fieldset>';
    }

    card.innerHTML =
      '<img src="' + Util.esc(item.image) + '" alt="' + Util.esc(item.name) + '" loading="lazy">' +
      '<div class="item-body">' +
      '<div class="item-head"><h3>' + Util.esc(item.name) + '</h3>' +
      '<span class="price">' + Util.fmtMoney(item.price) + '</span></div>' +
      '<p class="desc">' + Util.esc(item.desc) + '</p>' +
      addonsHtml +
      (item.available
        ? '<button type="button" class="btn add-btn"' + (state.open ? '' : ' disabled') + '>أضِف إلى الطلب</button>'
        : '<p class="soldout">غير متاح اليوم</p>') +
      '</div>';

    card.querySelectorAll('input[data-addon]').forEach(function (box) {
      box.addEventListener('change', function () {
        if (box.checked) pickedSet.add(box.dataset.addon);
        else pickedSet.delete(box.dataset.addon);
      });
    });

    const btn = card.querySelector('.add-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        const res = Cart.addLine(state.cart, menu, item.id, Array.from(pickedSet), 1);
        if (res.ok) {
          pickedSet.clear();
          card.querySelectorAll('input[data-addon]').forEach(function (b) { b.checked = false; });
          persist();
          renderCart();
        }
      });
    }
    return card;
  }

  function renderCart() {
    els.cartRoot.innerHTML = '';
    const count = Cart.cartCount(state.cart);
    const total = Cart.cartTotal(menu, state.cart);
    els.cartBarText.textContent = count
      ? 'الطلب: ' + count.toLocaleString('ar-EG') + ' صنف — ' + Util.fmtMoney(total)
      : 'السلة فارغة';

    if (!state.cart.length) {
      els.cartRoot.innerHTML = '<p class="empty">السلة فارغة — أضِف أصنافًا من المنيو بالأعلى.</p>';
      refreshHours();
      return;
    }

    state.cart.forEach(function (line) {
      const item = Cart.findItem(menu, line.itemId);
      const addonNames = line.addons.map(function (a) {
        return item.addons.find(function (x) { return x.id === a; }).name;
      });
      const row = document.createElement('div');
      row.className = 'cart-line';
      row.innerHTML =
        '<div class="cart-line-info"><strong>' + Util.esc(item.name) + '</strong>' +
        (addonNames.length ? '<span class="cart-addons">+ ' + Util.esc(addonNames.join('، ')) + '</span>' : '') +
        '<span class="cart-unit">' + Util.fmtMoney(Cart.lineUnitPrice(menu, line)) + ' للواحد</span></div>' +
        '<div class="qty-controls">' +
        '<button type="button" class="qty-btn" data-act="dec" aria-label="قلّل الكمية">−</button>' +
        '<span class="qty">' + line.qty.toLocaleString('ar-EG') + '</span>' +
        '<button type="button" class="qty-btn" data-act="inc" aria-label="زوّد الكمية">+</button>' +
        '<button type="button" class="qty-btn remove" data-act="del" aria-label="احذف الصنف">حذف</button>' +
        '</div>' +
        '<div class="cart-line-total">' + Util.fmtMoney(Cart.lineTotal(menu, line)) + '</div>';
      row.querySelectorAll('button[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.dataset.act === 'inc') Cart.setQty(state.cart, line.itemId, line.addons, line.qty + 1);
          else if (b.dataset.act === 'dec') Cart.setQty(state.cart, line.itemId, line.addons, line.qty - 1);
          else Cart.removeLine(state.cart, line.itemId, line.addons);
          persist();
          renderCart();
        });
      });
      els.cartRoot.appendChild(row);
    });

    const totalRow = document.createElement('div');
    totalRow.className = 'cart-total';
    totalRow.innerHTML = '<strong>الإجمالي</strong><strong>' + Util.fmtMoney(total) + '</strong>';
    els.cartRoot.appendChild(totalRow);
    refreshHours();
  }

  function renderHistory() {
    const list = window.RestHistory.load(window.localStorage);
    els.historyRoot.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'history-section';
    const head = document.createElement('div');
    head.className = 'history-head';
    const h = document.createElement('h3');
    h.textContent = 'طلباتك السابقة على هذا الجهاز';
    const tag = document.createElement('span');
    tag.className = 'history-new';
    tag.textContent = 'جديد: اطلب تاني';
    head.appendChild(h);
    head.appendChild(tag);
    box.appendChild(head);
    const note = document.createElement('p');
    note.className = 'history-note';
    note.textContent = list.length
      ? 'أي طلب جهّزتَ رسالته من قبل يظهر هنا — اضغط «اطلب تاني» لإعادة نفس الأصناف إلى السلة بالأسعار الحالية.'
      : 'بعد أن تجهّز رسالة أول طلب من زر «جهّز رسالة الطلب» أدناه، سيظهر طلبك هنا لتستطيع إعادة طلبه بنقرة واحدة.';
    box.appendChild(note);
    els.historyRoot.appendChild(box);
    if (!list.length) return;
    list.forEach(function (order) {
      const names = order.lines.map(function (l) {
        const it = Cart.findItem(menu, l.itemId);
        return (it ? it.name : 'صنف غير موجود') + ' ×' + l.qty;
      }).join('، ');
      const row = document.createElement('div');
      row.className = 'cart-line';
      const when = new Date(order.at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
      const total = Cart.cartTotal(menu, order.lines);
      row.innerHTML = '<div class="cart-line-info"><strong>' + Util.esc(when) + '</strong><span class="cart-addons">' +
        Util.esc(names) + '</span><span class="history-total">الإجمالي وقتها بالأسعار الحالية: ' +
        Util.fmtMoney(total) + '</span></div>';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn reorder-btn'; b.textContent = 'اطلب تاني';
      b.addEventListener('click', function () {
        const r = window.RestHistory.reorder(state.cart, menu, order);
        persist(); renderCart();
        if (r.skipped.length) els.orderHint.textContent = 'تمت الإضافة، لكن ' + r.skipped.length.toLocaleString('ar-EG') + ' صنف لم يعد متاحًا فتم تخطيه.';
        else els.orderHint.textContent = 'أُضيفت أصناف الطلب السابق إلى السلة.';
      });
      row.appendChild(b);
      box.appendChild(row);
    });
  }

  els.prepareBtn.addEventListener('click', function () {
    if (!state.open || !state.cart.length) return;
    window.RestHistory.save(window.localStorage, state.cart);
    renderHistory();
    const text = window.RestOrder.buildOrderMessage(menu, state.cart, els.orderNote.value);
    els.orderOut.value = text;
    els.orderArea.hidden = false;
    els.copyBtn.disabled = false;
    els.orderHint.textContent = 'الرسالة جاهزة — لم تُرسل أي رسالة. انسخ النص وأرسله بنفسك بالطريقة التي تريدها.';
  });

  els.copyBtn.addEventListener('click', function () {
    els.orderOut.select();
    const done = function () {
      els.orderHint.textContent = 'نُسخ النص إلى الحافظة — لم يُرسل أي شيء.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(els.orderOut.value).then(done, function () {
        document.execCommand('copy');
        done();
      });
    } else {
      document.execCommand('copy');
      done();
    }
  });

  // التهيئة
  document.getElementById('demoNote').textContent = menu.meta.note + ' ' + menu.meta.hoursNote;
  refreshHours();
  renderMenu();
  renderCart();
  renderHistory();
  // حالة الفتح تتغير مع الوقت؛ نعيد فحصها كل دقيقة
  setInterval(function () { refreshHours(); renderMenu(); renderCart(); }, 60000);
})();
