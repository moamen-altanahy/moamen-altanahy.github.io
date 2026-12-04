/* DOM layer for the demo store. All money/stock rules live in store.js;
 * this file only renders and wires events. */
(function () {
    const S = window.Store;
    const DATA = window.StoreData;
    const app = document.getElementById('app');
    const CART_KEY = 'nb_cart_v1';
    const ORDERS_KEY = 'nb_orders_v1';

    /* --- persistence (device-local; the store is a demo, nothing leaves it) --- */
    function loadCart() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            if (raw) {
                const saved=JSON.parse(raw); let clean=S.emptyCart();
                if (!saved || typeof saved.items!=='object' || !saved.items) return clean;
                for(const item of Object.values(saved.items)) {
                    if(!item || !Number.isInteger(item.qty)) continue;
                    const r=S.addToCart(clean,item.sku,item.variantId,item.qty); if(r.ok) clean=r.cart;
                }
                return clean;
            }
        } catch (e) { /* corrupted or unavailable storage: start empty */ }
        return S.emptyCart();
    }
    function saveCart(cart) {
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
        renderCartCount(cart);
    }
    function loadOrders() {
        try {
            const raw = localStorage.getItem(ORDERS_KEY);
            if (raw) { const obj=JSON.parse(raw); return obj && typeof obj==='object' && !Array.isArray(obj) ? obj : {}; }
        } catch (e) {}
        return {};
    }
    function saveOrder(order) {
        const orders = memoryOrders;
        orders[order.id] = order;
        try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
    }

    let cart = loadCart();
    let memoryOrders = loadOrders();
    let discountCode = null;

    /* Demo helper for screenshots and walkthroughs: ?demo=1 seeds a cart and
     * one past order when storage is empty. Documented in the README. */
    if (new URLSearchParams(location.search).get('demo') === '1') {
        if (Object.keys(cart.items).length === 0) {
            let r = S.addToCart(cart, 'SK-001', 'white', 1);
            if (r.ok) { cart = r.cart; }
            r = S.addToCart(cart, 'SK-007', 'grey', 2);
            if (r.ok) { cart = r.cart; }
            saveCart(cart);
        }
        if (Object.keys(loadOrders()).length === 0) {
            saveOrder({
                id: 'NB-DEMO1-X7K2',
                createdAt: '2026-11-20T14:30:00',
                customer: { name: 'عميل تجريبي', phone: '01000000000', zone: 'cairo-giza', address: 'عنوان تجريبي للعرض فقط' },
                lines: [{ name: 'منشفة قطن مصري', variantLabel: 'أبيض', qty: 1, unitPrice: 130, lineTotal: 130 }],
                totals: { subtotal: 130, discountAmount: 0, discountCode: null, shipping: 35, total: 165 },
                status: 'received',
            });
        }
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[c]));
    }
    function egp(n) { return n + ' ج.م'; }

    function renderCartCount(c) {
        const count = Object.values(c.items).reduce((sum, i) => sum + i.qty, 0);
        document.getElementById('cart-count').textContent = count;
    }

    /* --- views --------------------------------------------------------- */

    function viewCatalog(params) {
        const q = params.get('q') || '';
        const cat = params.get('cat') || 'الكل';
        const products = S.searchCatalog(q, cat);
        const categories = ['الكل'].concat([...new Set(DATA.PRODUCTS.map((p) => p.category))]);
        app.innerHTML = `
            <section class="nb-hero">
                <p class="nb-hero-kicker">ملخص سريع · مشروع تدريبي ببيانات تجريبية معلنة</p>
                <h1>كل احتياجات بيتك في مكان واحد</h1>
                <p class="nb-hero-lead">رحلة شراء كاملة مُحاكاة: كتالوج بمتغيرات ومخزون لكل متغير، سلة تحفظ على جهازك، أكواد خصم بقواعد صريحة، مناطق شحن، وإتمام طلب وتتبعه برقم مرجعي — بلا دفع حقيقي وبلا إرسال.</p>
                <ul class="nb-hero-stats">
                    <li><strong>١٠ منتجات</strong> في ٤ فئات</li>
                    <li><strong>٣ أكواد خصم</strong> بقواعد موثقة</li>
                    <li><strong>شحن مجاني</strong> فوق ١٢٠٠ ج.م</li>
                </ul>
                <p class="nb-hero-tools"><span class="nb-hero-new">جديد: أفضل كود خصم + نصيحة الشحن المجاني عند الدفع</span><span>الأدوات: HTML + CSS + JavaScript خالص (بدون مكتبات)</span></p>
            </section>
            <div class="nb-toolbar">
                <input id="nb-search" class="nb-search" type="search" placeholder="ابحث بالاسم…" value="${esc(q)}">
                <div class="nb-chips">
                    ${categories.map((c) => `<button type="button" class="nb-chip ${c === cat ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
                </div>
            </div>
            ${products.length === 0
                ? `<div class="nb-empty">لا توجد منتجات مطابقة للبحث الحالي. جرّب كلمة أخرى أو صفّر الفلاتر.</div>`
                : `<div class="nb-grid">${products.map(cardHtml).join('')}</div>`}
        `;
        document.getElementById('nb-search').addEventListener('input', (e) => {
            const value=e.target.value; const pos=e.target.selectionStart;
            history.replaceState(null,'','#/?'+new URLSearchParams({q:value,cat}));
            viewCatalog(new URLSearchParams({q:value,cat}));
            const field=document.getElementById('nb-search'); field.focus();
            if(pos!==null) field.setSelectionRange(pos,pos);
        });
        app.querySelectorAll('.nb-chip').forEach((btn) => {
            btn.addEventListener('click', () => go('/', { q, cat: btn.dataset.cat }));
        });
    }

    function cardHtml(p) {
        const available = S.isAvailable(p);
        return `
        <a class="nb-card" href="#/product/${p.sku}">
            <img src="${p.image}" alt="${esc(p.name)}" loading="lazy">
            <span class="nb-card-body">
                <span class="nb-card-name">${esc(p.name)}</span>
                <span class="nb-card-meta">
                    <span class="nb-price">${egp(p.price)}</span>
                    ${available
                        ? `<span class="nb-badge">متاح</span>`
                        : `<span class="nb-badge out">غير متاح</span>`}
                </span>
            </span>
        </a>`;
    }

    function viewProduct(sku) {
        const product = S.findProduct(sku);
        if (!product) { app.innerHTML = '<div class="nb-empty">المنتج غير موجود.</div>'; return; }
        const firstInStock = product.variants.find((v) => v.stock > 0) || product.variants[0];
        let selected = firstInStock.id;
        let qty = 1;
        let error = '';

        function render() {
            const variant = S.findVariant(product, selected);
            const price = S.unitPrice(product, variant);
            const available = S.isAvailable(product);
            app.innerHTML = `
            <article class="nb-product">
                <img src="${product.image}" alt="${esc(product.name)}">
                <div>
                    <h1>${esc(product.name)}</h1>
                    <p class="nb-note">${esc(product.category)}</p>
                    <p>${esc(product.description)}</p>
                    <p class="nb-price" style="font-size:1.4rem">${egp(price)}</p>
                    <div class="nb-variant-group" role="group" aria-label="المتغيرات">
                        ${product.variants.map((v) => `
                            <button type="button" class="nb-variant ${v.id === selected ? 'selected' : ''}"
                                data-vid="${v.id}" ${v.stock === 0 ? 'disabled' : ''}>
                                ${esc(v.label)}${v.priceDelta ? ' (+' + v.priceDelta + ')' : ''}
                                ${v.stock === 0 ? ' — نفد' : ''}
                            </button>`).join('')}
                    </div>
                    <div class="nb-qty">
                        <button type="button" id="nb-dec" aria-label="أقل">−</button>
                        <strong id="nb-qty">${qty}</strong>
                        <button type="button" id="nb-inc" aria-label="أكتر">+</button>
                        <span class="nb-note">المتاح: ${variant.stock}</span>
                    </div>
                    ${error ? `<p class="nb-error">${esc(error)}</p>` : ''}
                    <button type="button" class="nb-btn" id="nb-add" ${available && variant.stock > 0 ? '' : 'disabled'}>
                        ${available ? 'أضف إلى السلة' : 'غير متاح حاليا'}
                    </button>
                    <p><a href="#/">← الرجوع للكتالوج</a></p>
                </div>
            </article>`;
            app.querySelectorAll('.nb-variant').forEach((btn) => {
                btn.addEventListener('click', () => { selected = btn.dataset.vid; qty = 1; error = ''; render(); });
            });
            document.getElementById('nb-dec').addEventListener('click', () => { if (qty > 1) { qty--; render(); } });
            document.getElementById('nb-inc').addEventListener('click', () => { if (qty < variant.stock) { qty++; render(); } });
            document.getElementById('nb-add').addEventListener('click', () => {
                const r = S.addToCart(cart, product.sku, selected, qty);
                if (!r.ok) { error = r.error; render(); return; }
                cart = r.cart;
                saveCart(cart);
                location.hash = '#/cart';
            });
        }
        render();
    }

    function totalsBlock(t) {
        return `
        <div class="nb-summary">
            <div class="nb-summary-row"><span>إجمالي المنتجات</span><span>${egp(t.subtotal)}</span></div>
            ${t.discount.amount ? `<div class="nb-summary-row"><span>الخصم (${esc(t.discount.code)})</span><span>− ${egp(t.discount.amount)}</span></div>` : ''}
            <div class="nb-summary-row"><span>الشحن</span><span>${t.shipping === null ? 'يُحدد عند إتمام الطلب' : (t.shipping === 0 ? 'مجاني' : egp(t.shipping))}</span></div>
            ${t.total !== null ? `<div class="nb-summary-row total"><span>الإجمالي</span><span>${egp(t.total)}</span></div>` : ''}
        </div>`;
    }

    function viewCart() {
        const lines = S.cartLines(cart);
        if (lines.length === 0) {
            app.innerHTML = `<div class="nb-empty">سلتك فارغة. <a href="#/">تصفح الكتالوج</a></div>`;
            return;
        }
        const t = S.totals(cart, discountCode, null);
        app.innerHTML = `
            <h1>سلة التسوق</h1>
            ${lines.map((l) => `
                <div class="nb-line">
                    <div>
                        <div class="nb-line-name">${esc(l.name)}</div>
                        <div class="nb-note">${esc(l.variantLabel)} × ${l.qty} — ${egp(l.unitPrice)} للقطعة</div>
                    </div>
                    <div>
                        <strong>${egp(l.lineTotal)}</strong>
                        <input type="number" min="0" step="1" value="${l.qty}" aria-label="الكمية" data-qty="${esc(l.sku)}|${esc(l.variantId)}" style="width:65px">
                        <button type="button" class="nb-btn secondary" data-remove="${esc(l.sku)}|${esc(l.variantId)}">حذف</button>
                    </div>
                </div>`).join('')}
            <div class="nb-field" style="max-width:320px">
                <label for="nb-code">كود الخصم (اختياري)</label>
                <div style="display:flex;gap:8px">
                    <input id="nb-code" type="text" value="${discountCode ? esc(discountCode) : ''}" placeholder="مثال: AHLAN10" style="direction:ltr">
                    <button type="button" class="nb-btn secondary" id="nb-apply">تطبيق</button>
                </div>
                ${t.discount.error ? `<span class="nb-error">${esc(t.discount.error)}</span>` : ''}
            </div>
            <div class="nb-discounts">
                أكواد متاحة للتجربة:
                ${Object.entries(DATA.DISCOUNT_CODES).map(([code, r]) => `${code} (${esc(r.description)})`).join(' — ')}.
                الشحن مجاني للطلبات فوق ${DATA.FREE_SHIPPING_THRESHOLD} ج.م.
            </div>
            ${totalsBlock(t)}
            <p style="margin-top:16px"><a class="nb-btn" href="#/checkout">إتمام الطلب</a></p>
        `;
        app.querySelectorAll('[data-qty]').forEach(el=>el.addEventListener('change',()=>{
            const [sku,vid]=el.dataset.qty.split('|'); const r=S.setQty(cart,sku,vid,Number(el.value));
            if(r.ok){cart=r.cart;saveCart(cart);} viewCart();
        }));
        app.querySelectorAll('[data-remove]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const [sku, vid] = btn.dataset.remove.split('|');
                const r = S.setQty(cart, sku, vid, 0);
                cart = r.cart;
                saveCart(cart);
                viewCart();
            });
        });
        document.getElementById('nb-apply').addEventListener('click', () => {
            const v = document.getElementById('nb-code').value.trim();
            discountCode = v || null;
            viewCart();
        });
    }

    function viewCheckout() {
        const lines = S.cartLines(cart);
        if (lines.length === 0) {
            app.innerHTML = `<div class="nb-empty">سلتك فارغة. <a href="#/">تصفح الكتالوج</a></div>`;
            return;
        }
        app.innerHTML = `
            <h1>إتمام الطلب</h1>
            <p class="nb-note">محاكاة تعليمية: لا توجد مدفوعات، ولن يغادر طلبك هذا الجهاز.</p>
            <form class="nb-form" id="nb-form" novalidate>
                <div class="nb-field"><label>الاسم بالكامل</label><input name="name" type="text"><span class="nb-error" data-err="name"></span></div>
                <div class="nb-field"><label>رقم الموبايل</label><input name="phone" type="tel" inputmode="numeric" style="direction:ltr" placeholder="01xxxxxxxxx"><span class="nb-error" data-err="phone"></span></div>
                <div class="nb-field"><label>منطقة الشحن</label>
                    <select name="zone">
                        <option value="">اختر…</option>
                        ${Object.entries(DATA.SHIPPING_ZONES).map(([id, z]) => `<option value="${id}">${esc(z.label)} — ${egp(z.fee)}</option>`).join('')}
                    </select>
                    <span class="nb-error" data-err="zone"></span>
                </div>
                <div class="nb-field"><label>العنوان</label><textarea name="address" rows="3"></textarea><span class="nb-error" data-err="address"></span></div>
                <div id="nb-totals"></div>
                <button type="button" class="nb-btn" id="nb-place">تأكيد الطلب</button>
            </form>
        `;
        const form = document.getElementById('nb-form');
        const totalsDiv = document.getElementById('nb-totals');
        function refreshTotals() {
            const zone = form.zone.value || null;
            totalsDiv.innerHTML = totalsBlock(S.totals(cart, discountCode, zone));
            const tipParts = [];
            const best = S.bestDiscount(cart, zone);
            if (best && best.code !== discountCode) {
                tipParts.push(`وفّر ${egp(best.saves)} باستخدام كود ${esc(best.code)}. <button type="button" class="nb-btn secondary nb-apply-best" data-code="${esc(best.code)}">طبّق كود ${esc(best.code)}</button>`);
            }
            const gap = S.freeShippingGap(cart, discountCode);
            if (gap > 0) tipParts.push(`أضف منتجات بقيمة ${egp(gap)} للحصول على شحن مجاني.`);
            if (tipParts.length) {
                totalsDiv.insertAdjacentHTML('beforeend', `<div class="nb-tip" role="status"><strong>نصيحة توفير:</strong> ${tipParts.join(' ')}</div>`);
                const applyBtn = totalsDiv.querySelector('.nb-apply-best');
                if (applyBtn) applyBtn.addEventListener('click', () => {
                    discountCode = applyBtn.dataset.code;
                    refreshTotals();
                });
            }
        }
        form.zone.addEventListener('change', refreshTotals);
        refreshTotals();
        document.getElementById('nb-place').addEventListener('click', () => {
            const customer = {
                name: form.elements.namedItem('name').value, phone: form.phone.value,
                zone: form.zone.value, address: form.address.value,
            };
            const check = S.validateCheckout(customer);
            form.querySelectorAll('[data-err]').forEach((el) => { el.textContent = ''; });
            if (!check.ok) {
                Object.entries(check.errors).forEach(([k, msg]) => {
                    const el = form.querySelector(`[data-err="${k}"]`);
                    if (el) el.textContent = msg;
                });
                return;
            }
            const t = S.totals(cart, discountCode, customer.zone);
            const order = {
                id: S.createOrderId(),
                createdAt: new Date().toISOString(),
                customer,
                lines,
                totals: {
                    subtotal: t.subtotal,
                    discountAmount: t.discount.amount,
                    discountCode: t.discount.code,
                    shipping: t.shipping,
                    total: t.total,
                },
                status: 'received',
            };
            saveOrder(order);
            cart = S.emptyCart();
            discountCode = null;
            saveCart(cart);
            location.hash = '#/confirm/' + order.id;
        });
    }

    function statusSteps() {
        /* Simulated progress for the demo; a real store would read this from
         * a backend. Labelled as simulation in the UI. */
        return ['تم استلام الطلب', 'قيد التجهيز', 'تم الشحن', 'تم التسليم'];
    }

    function viewConfirm(id) {
        const order = memoryOrders[id];
        if (!order) { app.innerHTML = '<div class="nb-empty">الطلب غير موجود على هذا الجهاز.</div>'; return; }
        app.innerHTML = `
            <div class="nb-confirm">
                <h1>تم تسجيل طلبك (محاكاة)</h1>
                <p>رقمك المرجعي:</p>
                <div class="nb-order-id">${esc(order.id)}</div>
                <h2>معاينة رسالة الطلب فقط، بدون إرسال</h2>
                <pre style="white-space:pre-wrap;text-align:start">${esc('طلب تجريبي '+order.id+'\n'+order.lines.map(l=>l.name+' / '+l.variantLabel+' × '+l.qty+' = '+egp(l.lineTotal)).join('\n')+'\nالإجمالي: '+egp(order.totals.total))}</pre>
                <p class="nb-note">احتفظ بالرقم لتتبع الطلب من صفحة «تتبع طلبك». لا يتم إرسال أي شيء لتاجر حقيقي.</p>
                <div class="nb-summary" style="text-align:start">
                    <div class="nb-summary-row"><span>إجمالي المنتجات</span><span>${egp(order.totals.subtotal)}</span></div>
                    ${order.totals.discountAmount ? `<div class="nb-summary-row"><span>الخصم</span><span>− ${egp(order.totals.discountAmount)}</span></div>` : ''}
                    <div class="nb-summary-row"><span>الشحن</span><span>${order.totals.shipping === 0 ? 'مجاني' : egp(order.totals.shipping)}</span></div>
                    <div class="nb-summary-row total"><span>الإجمالي</span><span>${egp(order.totals.total)}</span></div>
                </div>
                <p style="margin-top:16px"><a class="nb-btn" href="#/">العودة للكتالوج</a></p>
            </div>
        `;
    }

    function viewTrack() {
        app.innerHTML = `
            <h1>تتبع طلبك</h1>
            <div class="nb-form">
                <div class="nb-field"><label>الرقم المرجعي</label>
                    <input id="nb-track-id" type="text" style="direction:ltr" placeholder="NB-…">
                </div>
                <button type="button" class="nb-btn" id="nb-track-go">بحث</button>
                <div id="nb-track-result" style="margin-top:18px"></div>
            </div>
        `;
        document.getElementById('nb-track-go').addEventListener('click', () => {
            const id = document.getElementById('nb-track-id').value.trim();
            const order = memoryOrders[id];
            const out = document.getElementById('nb-track-result');
            if (!order) {
                out.innerHTML = '<div class="nb-empty">لا يوجد طلب بهذا الرقم على هذا الجهاز.</div>';
                return;
            }
            const steps = statusSteps();
            out.innerHTML = `
                <div class="nb-summary">
                    <div class="nb-summary-row"><span>الطلب</span><strong style="direction:ltr">${esc(order.id)}</strong></div>
                    <div class="nb-summary-row"><span>الإجمالي</span><span>${egp(order.totals.total)}</span></div>
                    <div class="nb-summary-row"><span>عدد الأصناف</span><span>${order.lines.reduce((s, l) => s + l.qty, 0)}</span></div>
                </div>
                <div class="nb-steps">
                    ${steps.map((s, i) => `<span class="nb-step ${i === 0 ? 'done' : ''}">${s}</span>`).join('')}
                </div>
                <p class="nb-note">تتبع محاكاة: الحالة محفوظة على جهازك فقط وليست تحديثا من تاجر.</p>
            `;
        });
    }

    /* --- router ---------------------------------------------------------- */
    function go(path, params) {
        const qs = new URLSearchParams();
        Object.entries(params || {}).forEach(([k, v]) => { if (v) qs.set(k, v); });
        const target = '#' + path + (qs.toString() ? '?' + qs.toString() : '');
        if (location.hash === target) { route(); } else { location.hash = target; }
    }

    function route() {
        const raw = location.hash.slice(1) || '/';
        const [path, query] = raw.split('?');
        const params = new URLSearchParams(query || '');
        const parts = path.split('/').filter(Boolean);
        if (parts.length === 0) viewCatalog(params);
        else if (parts[0] === 'product' && parts[1]) viewProduct(parts[1]);
        else if (parts[0] === 'cart') viewCart();
        else if (parts[0] === 'checkout') viewCheckout();
        else if (parts[0] === 'confirm' && parts[1]) viewConfirm(parts[1]);
        else if (parts[0] === 'track') viewTrack();
        else viewCatalog(params);
        renderCartCount(cart);
        window.scrollTo(0, 0);
    }

    window.addEventListener('hashchange', route);
    route();
})();
