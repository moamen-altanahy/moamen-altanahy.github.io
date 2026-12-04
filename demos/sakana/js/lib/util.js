/*
 * util.js — أدوات عرض مشتركة: تنسيق الأرقام والأسعار والتواريخ وصور الإعلانات.
 * دوال نقية بلا أي اعتماد على DOM، لذلك تعمل في المتصفح وفي اختبارات Node.
 */
(function (g) {
  'use strict';

  const numberFmt = new Intl.NumberFormat('ar-EG');

  // 2350000 -> «٢٬٣٥٠٬٠٠٠»
  function formatNumber(n) {
    return numberFmt.format(n);
  }

  // سعر البيع: «٢٬٣٥٠٬٠٠٠ جنيه» — وسعر الإيجار يضاف له «/ شهريًا» لأنه مبلغ شهري وليس إجماليًا.
  function formatPrice(listing) {
    const base = numberFmt.format(listing.price) + ' جنيه';
    return listing.purpose === 'rent' ? base + ' / شهريًا' : base;
  }

  const TYPE_LABELS = {
    apartment: 'شقة',
    villa: 'فيلا',
    duplex: 'دوبلكس',
    studio: 'استوديو',
    roof: 'رووف',
    chalet: 'شاليه',
  };

  function typeLabel(type) {
    return TYPE_LABELS[type] || type;
  }

  function purposeLabel(purpose) {
    return purpose === 'rent' ? 'إيجار' : 'بيع';
  }

  // إعلان بلا صور لا يظهر مكسورًا: نرجع علامة placeholder والواجهة ترسم غلافًا بديلًا.
  function imageInfo(listing) {
    if (Array.isArray(listing.images) && listing.images.length > 0) {
      return { src: listing.images[0], placeholder: false };
    }
    return { src: null, placeholder: true };
  }

  function listingUrl(listing) {
    return 'details.html?id=' + encodeURIComponent(listing.id);
  }

  // «٢ أكتوبر ٢٠٢٦» — ولو فشل التنسيق نرجع التاريخ الخام كما هو.
  function dateLabel(iso) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })
        .format(new Date(iso + 'T00:00:00'));
    } catch (e) {
      return iso;
    }
  }

  g.AqarUtil = { formatNumber, formatPrice, typeLabel, purposeLabel, imageInfo, listingUrl, dateLabel };
})(typeof window !== 'undefined' ? window : globalThis);
