/* Catalog data for the demo store "بازار النيل" (Nile Bazaar).
 * ALL products, prices and stock numbers are fictional and declared as such.
 * Kept as a script (not JSON + fetch) so the store works opened directly
 * from disk with file:// — no server needed. */
(function (root, factory) {
    const m = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = m;
    root.StoreData = m;
})(typeof self !== 'undefined' ? self : globalThis, function () {
    const PRODUCTS = [
        { sku: 'SK-001', name: 'طقم مجات سيراميك (٤ قطع)', category: 'مطبخ', price: 320, image: 'assets/mugs.svg',
          description: 'طقم أربع مجات سيراميك مصنوع يدويا، مناسب للاستخدام اليومي وآمن في الميكروويف.',
          variants: [
            { id: 'white', label: 'أبيض', priceDelta: 0, stock: 12 },
            { id: 'beige', label: 'بيج', priceDelta: 0, stock: 8 },
            { id: 'blue', label: 'أزرق', priceDelta: 0, stock: 0 } ] },
        { sku: 'SK-002', name: 'طبق تقديم خشب زان', category: 'مطبخ', price: 240, image: 'assets/tray.svg',
          description: 'طبق تقديم من خشب الزان الطبيعي بتشطيب مقاوم للمياه.',
          variants: [
            { id: 'medium', label: 'وسط', priceDelta: 0, stock: 15 },
            { id: 'large', label: 'كبير', priceDelta: 60, stock: 6 } ] },
        { sku: 'SK-003', name: 'شمعة معطرة في برطمان زجاج', category: 'ديكور', price: 150, image: 'assets/candle.svg',
          description: 'شمعة شمع صويا طبيعي بفتيل قطني، مدة احتراق تقريبية ٣٠ ساعة.',
          variants: [
            { id: 'vanilla', label: 'فانيليا', priceDelta: 0, stock: 20 },
            { id: 'lavender', label: 'لافندر', priceDelta: 0, stock: 14 } ] },
        { sku: 'SK-004', name: 'مصباح مكتب معدني', category: 'ديكور', price: 540, image: 'assets/lamp.svg',
          description: 'مصباح مكتب بذراع قابلة للتعديل وقاعدة ثابتة، لمبة LED مرفقة.',
          variants: [
            { id: 'black', label: 'أسود', priceDelta: 0, stock: 5 },
            { id: 'gold', label: 'ذهبي', priceDelta: 40, stock: 3 } ] },
        { sku: 'SK-005', name: 'نبات داخلي في أصيص فخار', category: 'ديكور', price: 210, image: 'assets/plant.svg',
          description: 'نبات داخلي سهل العناية في أصيص فخار مصنوع يدويا.',
          variants: [
            { id: 'small', label: 'صغير', priceDelta: 0, stock: 9 },
            { id: 'medium', label: 'وسط', priceDelta: 70, stock: 4 } ] },
        { sku: 'SK-006', name: 'مفرش طاولة قطن مطرز', category: 'منسوجات', price: 380, image: 'assets/tablecloth.svg',
          description: 'مفرش طاولة قطن ١٠٠٪ بتطريز يدوي على الأطراف.',
          variants: [
            { id: '4seats', label: '٤ كراسي', priceDelta: 0, stock: 7 },
            { id: '8seats', label: '٨ كراسي', priceDelta: 90, stock: 5 } ] },
        { sku: 'SK-007', name: 'منشفة قطن مصري', category: 'منسوجات', price: 130, image: 'assets/towel.svg',
          description: 'منشفة قطن مصري طويل التيلة، عالية الامتصاص.',
          variants: [
            { id: 'white', label: 'أبيض', priceDelta: 0, stock: 25 },
            { id: 'grey', label: 'رمادي', priceDelta: 0, stock: 18 },
            { id: 'green', label: 'أخضر', priceDelta: 0, stock: 10 } ] },
        { sku: 'SK-008', name: 'غطاء وسادة مخمل', category: 'منسوجات', price: 95, image: 'assets/cushion.svg',
          description: 'غطاء وسادة مخمل ناعم بسحاب مخفي، ٤٥×٤٥ سم.',
          variants: [
            { id: 'beige', label: 'بيج', priceDelta: 0, stock: 0 },
            { id: 'teal', label: 'تركواز', priceDelta: 0, stock: 0 } ] },
        { sku: 'SK-009', name: 'دفتر ملاحظات بغلاف قماش', category: 'مكتب', price: 85, image: 'assets/notebook.svg',
          description: 'دفتر ١٩٢ صفحة ورق كريمي ١٠٠ جم، بغلاف قماش وشريط علامة.',
          variants: [
            { id: 'lined', label: 'مسطر', priceDelta: 0, stock: 30 },
            { id: 'dotted', label: 'نقط', priceDelta: 0, stock: 22 } ] },
        { sku: 'SK-010', name: 'زجاجة ماء حرارية ٧٥٠ مل', category: 'مطبخ', price: 350, image: 'assets/bottle.svg',
          description: 'زجاجة ستانلس ستيل بعزل مزدوج، تحفظ البرودة ٢٤ ساعة.',
          variants: [
            { id: 'silver', label: 'فضي', priceDelta: 0, stock: 11 },
            { id: 'olive', label: 'زيتوني', priceDelta: 0, stock: 6 } ] },
    ];

    /* Discount codes: one code per order, applied to the goods subtotal.
     * The same rules are shown to the shopper on the checkout page. */
    const DISCOUNT_CODES = {
        'AHLAN10': { kind: 'percent', value: 10, minSubtotal: 500,
                     description: 'خصم ١٠٪ للطلبات فوق ٥٠٠ ج.م' },
        'SAVE100': { kind: 'fixed', value: 100, minSubtotal: 800,
                     description: 'خصم ١٠٠ ج.م للطلبات فوق ٨٠٠ ج.م' },
        'FREESHIP': { kind: 'free_shipping', value: 0, minSubtotal: 0,
                      description: 'شحن مجاني بدون حد أدنى' },
    };

    /* Shipping zones in EGP. Free shipping when the discounted subtotal
     * reaches FREE_SHIPPING_THRESHOLD. */
    const SHIPPING_ZONES = {
        'cairo-giza': { label: 'القاهرة والجيزة', fee: 35 },
        'delta': { label: 'محافظات الدلتا', fee: 50 },
        'upper-egypt': { label: 'محافظات الصعيد', fee: 65 },
    };
    const FREE_SHIPPING_THRESHOLD = 1200;

    return { PRODUCTS, DISCOUNT_CODES, SHIPPING_ZONES, FREE_SHIPPING_THRESHOLD };
});
