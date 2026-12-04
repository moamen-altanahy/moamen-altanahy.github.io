/* مولّد تلقائيًا من data/menu.json بواسطة tools/build-data.mjs — لا تعدّله يدويًا */
window.MENU_DATA = {
  "meta": {
    "brand": "مطعم زعفران",
    "note": "نموذج تجريبي: اسم وهمي وبيانات منيو وأسعار تجريبية معلنة، لا يمثل مطعمًا حقيقيًا ولا يستقبل طلبات فعلية.",
    "currency": "EGP",
    "hoursNote": "المواعيد تُحسب بتوقيت جهاز الزائر.",
    "hours": {
      "0": [
        [
          "12:00",
          "00:00"
        ]
      ],
      "1": [
        [
          "12:00",
          "00:00"
        ]
      ],
      "2": [
        [
          "12:00",
          "00:00"
        ]
      ],
      "3": [
        [
          "12:00",
          "00:00"
        ]
      ],
      "4": [
        [
          "12:00",
          "00:00"
        ]
      ],
      "5": [
        [
          "13:00",
          "01:00"
        ]
      ],
      "6": [
        [
          "12:00",
          "00:00"
        ]
      ]
    }
  },
  "categories": [
    {
      "id": "grills",
      "name": "المشويات"
    },
    {
      "id": "meals",
      "name": "الوجبات"
    },
    {
      "id": "sandwiches",
      "name": "السندويتشات"
    },
    {
      "id": "drinks",
      "name": "المشروبات"
    },
    {
      "id": "desserts",
      "name": "الحلويات"
    }
  ],
  "items": [
    {
      "id": "M1",
      "category": "grills",
      "name": "فرخة مشوية كاملة",
      "desc": "فرخة كاملة على الفحم مع الخبز والسلطة.",
      "price": 260,
      "image": "assets/img/m1.jpg",
      "available": true,
      "addons": [
        {
          "id": "rice",
          "name": "أرز إضافي",
          "price": 15
        },
        {
          "id": "garlic",
          "name": "صوص ثوم",
          "price": 5
        },
        {
          "id": "bread",
          "name": "خبز إضافي",
          "price": 5
        }
      ]
    },
    {
      "id": "M2",
      "category": "grills",
      "name": "نصف فرخة مشوية",
      "desc": "نصف فرخة على الفحم مع الأرز والسلطة.",
      "price": 145,
      "image": "assets/img/m2.jpg",
      "available": true,
      "addons": [
        {
          "id": "rice",
          "name": "أرز إضافي",
          "price": 15
        },
        {
          "id": "garlic",
          "name": "صوص ثوم",
          "price": 5
        }
      ]
    },
    {
      "id": "M3",
      "category": "grills",
      "name": "كفتة مشوية (٢٥٠ جم)",
      "desc": "كفتة بلدي على الفحم مع بصل وطماطم مشوية.",
      "price": 195,
      "image": "assets/img/m3.jpg",
      "available": true,
      "addons": [
        {
          "id": "rice",
          "name": "أرز إضافي",
          "price": 15
        },
        {
          "id": "bread",
          "name": "خبز إضافي",
          "price": 5
        }
      ]
    },
    {
      "id": "V1",
      "category": "meals",
      "name": "وجبة شاورما لحمة",
      "desc": "شاورما لحمة مع أرز وطحينة ومخلل.",
      "price": 165,
      "image": "assets/img/v1.jpg",
      "available": true,
      "addons": [
        {
          "id": "large",
          "name": "حجم كبير",
          "price": 40
        },
        {
          "id": "sauce",
          "name": "صوص إضافي",
          "price": 10
        }
      ]
    },
    {
      "id": "V2",
      "category": "meals",
      "name": "وجبة كباب حلال",
      "desc": "قطع كباب على الفحم مع أرز وخضار مشوي.",
      "price": 240,
      "image": "assets/img/v2.jpg",
      "available": true,
      "addons": [
        {
          "id": "large",
          "name": "حجم كبير",
          "price": 40
        },
        {
          "id": "sauce",
          "name": "صوص إضافي",
          "price": 10
        }
      ]
    },
    {
      "id": "V3",
      "category": "meals",
      "name": "مكس جريل",
      "desc": "تشكيلة مشويات مشكلة تكفي شخصين.",
      "price": 320,
      "image": "assets/img/v3.jpg",
      "available": false,
      "addons": []
    },
    {
      "id": "S1",
      "category": "sandwiches",
      "name": "سندويتش شاورما لحمة",
      "desc": "عيش سوري وشاورما لحمة وطحينة.",
      "price": 85,
      "image": "assets/img/s1.jpg",
      "available": true,
      "addons": [
        {
          "id": "cheese",
          "name": "جبنة",
          "price": 15
        },
        {
          "id": "sauce",
          "name": "صوص إضافي",
          "price": 10
        }
      ]
    },
    {
      "id": "S2",
      "category": "sandwiches",
      "name": "سندويتش كفتة",
      "desc": "كفتة مشوية في عيش بلدي مع سلطة.",
      "price": 75,
      "image": "assets/img/s2.jpg",
      "available": true,
      "addons": [
        {
          "id": "cheese",
          "name": "جبنة",
          "price": 15
        },
        {
          "id": "sauce",
          "name": "صوص إضافي",
          "price": 10
        }
      ]
    },
    {
      "id": "D1",
      "category": "drinks",
      "name": "عصير مانجو طازج",
      "desc": "مانجو طبيعي يُعصر عند الطلب.",
      "price": 35,
      "image": "assets/img/d1.jpg",
      "available": true,
      "addons": [
        {
          "id": "large",
          "name": "حجم كبير",
          "price": 15
        }
      ]
    },
    {
      "id": "D2",
      "category": "drinks",
      "name": "مياه معدنية",
      "desc": "زجاجة مياه ٦٠٠ مل.",
      "price": 10,
      "image": "assets/img/d2.jpg",
      "available": true,
      "addons": []
    },
    {
      "id": "H1",
      "category": "desserts",
      "name": "أم علي",
      "desc": "أم علي ساخنة بالمكسرات.",
      "price": 45,
      "image": "assets/img/h1.jpg",
      "available": true,
      "addons": [
        {
          "id": "icecream",
          "name": "آيس كريم",
          "price": 20
        }
      ]
    },
    {
      "id": "H2",
      "category": "desserts",
      "name": "كنافة",
      "desc": "كنافة بالسمن البلدي.",
      "price": 55,
      "image": "assets/img/h2.jpg",
      "available": true,
      "addons": [
        {
          "id": "icecream",
          "name": "آيس كريم",
          "price": 20
        }
      ]
    }
  ]
};
