/* Pure store logic for "بازار النيل" — no DOM access here.
 * This module is shared between the browser (window.Store) and the Node
 * test suite (module.exports), so every money rule is testable headlessly. */
(function (root, factory) {
    const data = (typeof module !== 'undefined' && module.exports)
        ? require('./data.js')
        : root.StoreData;
    const m = factory(data);
    if (typeof module !== 'undefined' && module.exports) module.exports = m;
    root.Store = m;
})(typeof self !== 'undefined' ? self : globalThis, function (data) {
    const { PRODUCTS, DISCOUNT_CODES, SHIPPING_ZONES, FREE_SHIPPING_THRESHOLD } = data;

    function findProduct(sku) {
        return PRODUCTS.find((p) => p.sku === sku) || null;
    }

    function findVariant(product, variantId) {
        return product.variants.find((v) => v.id === variantId) || null;
    }

    function unitPrice(product, variant) {
        return product.price + variant.priceDelta;
    }

    function productStock(product) {
        return product.variants.reduce((sum, v) => sum + v.stock, 0);
    }

    function isAvailable(product) {
        return productStock(product) > 0;
    }

    function searchCatalog(query, category) {
        const q = (query || '').trim();
        return PRODUCTS.filter((p) => {
            if (category && category !== 'الكل' && p.category !== category) return false;
            if (q && !p.name.includes(q)) return false;
            return true;
        });
    }

    /* Cart: { items: { "SKU::variantId": { sku, variantId, qty } } } */
    function emptyCart() {
        return { items: {} };
    }

    function cartKey(sku, variantId) {
        return sku + '::' + variantId;
    }

    /* Returns { ok, cart, error }. Never mutates the cart it was given. */
    function addToCart(cart, sku, variantId, qty) {
        if (!Number.isInteger(qty) || qty <= 0) return {ok:false,cart,error:'الكمية لازم تكون عدد صحيح موجب'};
        const product = findProduct(sku);
        if (!product) return { ok: false, cart, error: 'منتج غير موجود' };
        const variant = findVariant(product, variantId);
        if (!variant) return { ok: false, cart, error: 'اختر متغيرا صحيحا' };
        if (variant.stock === 0) return { ok: false, cart, error: 'هذا المتغير غير متاح حاليا' };
        const next = { items: Object.assign({}, cart.items) };
        const key = cartKey(sku, variantId);
        const have = next.items[key] ? next.items[key].qty : 0;
        if (have + qty > variant.stock) {
            return { ok: false, cart, error: 'المتاح من هذا المتغير ' + variant.stock + ' فقط' };
        }
        next.items[key] = { sku, variantId, qty: have + qty };
        return { ok: true, cart: next, error: null };
    }

    function setQty(cart, sku, variantId, qty) {
        if (!Number.isInteger(qty) || qty < 0) return {ok:false,cart,error:"كمية غير صالحة"};
        const product = findProduct(sku);
        const variant = product && findVariant(product, variantId);
        if (!variant) return { ok: false, cart, error: 'سطر غير صالح' };
        const next = { items: Object.assign({}, cart.items) };
        const key = cartKey(sku, variantId);
        if (qty <= 0) {
            delete next.items[key];
            return { ok: true, cart: next, error: null };
        }
        if (qty > variant.stock) {
            return { ok: false, cart, error: 'المتاح من هذا المتغير ' + variant.stock + ' فقط' };
        }
        next.items[key] = { sku, variantId, qty };
        return { ok: true, cart: next, error: null };
    }

    function cartLines(cart) {
        return Object.values(cart.items).map((item) => {
            const product = findProduct(item.sku);
            const variant = findVariant(product, item.variantId);
            return {
                sku: item.sku,
                variantId: item.variantId,
                name: product.name,
                variantLabel: variant.label,
                qty: item.qty,
                unitPrice: unitPrice(product, variant),
                lineTotal: unitPrice(product, variant) * item.qty,
            };
        });
    }

    function subtotal(cart) {
        return cartLines(cart).reduce((sum, l) => sum + l.lineTotal, 0);
    }

    /* Discount: one code per order, rules from data.js.
     * Returns { ok, code, amount, freeShipping, error }. */
    function applyDiscount(code, subtotalValue) {
        if (!code) return { ok: true, code: null, amount: 0, freeShipping: false, error: null };
        const rule = DISCOUNT_CODES[String(code).trim().toUpperCase()];
        if (!rule) return { ok: false, code, amount: 0, freeShipping: false, error: 'كود الخصم غير معروف' };
        if (subtotalValue < rule.minSubtotal) {
            return { ok: false, code, amount: 0, freeShipping: false,
                     error: 'هذا الكود يتطلب حد أدنى ' + rule.minSubtotal + ' ج.م' };
        }
        if (rule.kind === 'percent') {
            return { ok: true, code, amount: Math.round(subtotalValue * rule.value / 100),
                     freeShipping: false, error: null };
        }
        if (rule.kind === 'fixed') {
            return { ok: true, code, amount: Math.min(rule.value, subtotalValue),
                     freeShipping: false, error: null };
        }
        return { ok: true, code, amount: 0, freeShipping: true, error: null };
    }

    function shippingFee(zoneId, discountedSubtotal, freeShipping) {
        if (freeShipping) return 0;
        if (discountedSubtotal >= FREE_SHIPPING_THRESHOLD) return 0;
        const zone = SHIPPING_ZONES[zoneId];
        if (!zone) return null; // caller must ask for a zone first
        return zone.fee;
    }

    /* Full order totals. zoneId may be null before the shopper picks one. */
    function totals(cart, discountCode, zoneId) {
        const sub = subtotal(cart);
        const discount = applyDiscount(discountCode, sub);
        const afterDiscount = sub - discount.amount;
        const ship = zoneId ? shippingFee(zoneId, afterDiscount, discount.freeShipping) : null;
        return {
            subtotal: sub,
            discount,
            shipping: ship,
            total: ship === null ? null : afterDiscount + ship,
        };
    }

    /* Which valid code gives the lowest final total for this cart and zone?
     * Returns { code, saves, total } or null (no zone, no valid code, or no code beats having none).
     * Compares real totals, so free shipping is valued at the zone's actual fee. */
    function bestDiscount(cart, zoneId) {
        if (!zoneId || !SHIPPING_ZONES[zoneId] || subtotal(cart) === 0) return null;
        const base = totals(cart, null, zoneId).total;
        let best = null;
        Object.keys(data.DISCOUNT_CODES).forEach(function (code) {
            const t = totals(cart, code, zoneId);
            if (!t.discount.ok || t.total === null) return;
            if (t.total < base && (best === null || t.total < best.total)) {
                best = { code: code, total: t.total, saves: base - t.total };
            }
        });
        return best;
    }

    /* How much more goods value (after discount) is needed for free shipping; 0 if already free. */
    function freeShippingGap(cart, discountCode) {
        const sub = subtotal(cart);
        if (sub === 0) return 0;
        const d = applyDiscount(discountCode || null, sub);
        if (!d.ok || d.freeShipping) return 0;
        return Math.max(0, FREE_SHIPPING_THRESHOLD - (sub - d.amount));
    }

    /* Order reference: NB-<base36 time>-<random suffix>.
     * now and rand are injectable so tests are deterministic. */
    function createOrderId(now, rand) {
        const t = (now === undefined ? Date.now() : now).toString(36).toUpperCase();
        const r = (rand === undefined ? Math.random() : rand)
            .toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
        return 'NB-' + t + '-' + r;
    }

    function validateCheckout(customer) {
        const errors = {};
        if (!customer.name || customer.name.trim().length < 3) {
            errors.name = 'اكتب الاسم بالكامل';
        }
        if (!/^01[0-9]{9}$/.test((customer.phone || '').trim())) {
            errors.phone = 'اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)';
        }
        if (!customer.address || customer.address.trim().length < 10) {
            errors.address = 'اكتب العنوان بتفاصيل كافية';
        }
        if (!SHIPPING_ZONES[customer.zone]) {
            errors.zone = 'اختر منطقة الشحن';
        }
        return { ok: Object.keys(errors).length === 0, errors };
    }

    return {
        findProduct, findVariant, unitPrice, productStock, isAvailable,
        searchCatalog, emptyCart, addToCart, setQty, cartLines, subtotal,
        applyDiscount, shippingFee, totals, bestDiscount, freeShippingGap, createOrderId, validateCheckout,
        SHIPPING_ZONES, DISCOUNT_CODES, FREE_SHIPPING_THRESHOLD,
    };
});
