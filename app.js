(function(){
  var prod={};
  var T={
    en:{brand:"Moamen Altanahy",nav_work:"Work",nav_projects:"Projects",nav_certs:"Certificates",nav_contact:"Contact",available:"Available now. Remote only.",name:"Moamen Altanahy",
      role:"Works remotely in accounting, e-commerce, data analysis, web development and app development. {n} projects, 30 live right now.",
      cta_email:"Email me",cta_github:"GitHub profile",cta_projects:"See all {n} projects",
      flag_kicker:"Main project",
      flag_name:"ERP: Sales, Purchasing and Accounting",
      flag_num:"An ERP for sales, purchasing and accounting with an interactive data-analytics dashboard. Its modules: dashboard, customers, suppliers, items, invoices, sales, collections, stock and movements, chart of accounts, journal entries, financial reports, data analysis and system status. It writes sales and purchase invoices, returns and credit notes; stock at moving-average cost; payments, collections and receivables; double entry with a trial balance; balance sheet, income statement and cash flow; role permissions and an activity log; and it runs in Arabic right-to-left and English left-to-right. The dashboard adds an executive and profitability view, sales, purchasing, stock, customer and collection analysis, ABC and RFM, data quality and forecasts, search, drill-down, movement and period views, all read live from the API with no invented targets or figures. TypeScript, NestJS, React, PostgreSQL, HTML, CSS and JavaScript, SVG and CSS animations, a REST API, JWT with roles, automated tests and CI, Git, GitHub Pages and Vercel.",
      flag_stack:"NestJS · TypeScript · PostgreSQL · React · Tailwind",
      flag_open:"Open the live app",flag_code:"Code on GitHub",
      f_accounting:"Accounting",f_accounting_d:"Bookkeeping and double-entry, general ledger, trial balance, financial statements, AP/AR aging, VAT and tax compliance, budget vs actual. Excel, QuickBooks and SAP ERP.",
      f_web:"Web development",f_web_d:"Sites and web apps in React, Next.js, JavaScript and TypeScript, HTML and CSS, on REST APIs in Django, FastAPI, Express and NestJS, with PostgreSQL, JWT roles and permissions, Docker and automated tests. Arabic RTL.",
      f_app:"App development",f_app_d:"Business applications built as web apps: a full ERP (sales, purchasing, stock, double-entry accounting) and an orders and bookings API, with roles, an audit row on every write and automated tests behind them.",
      f_data:"Data analysis",f_data_d:"SQL with joins, CTEs and window functions, Python with pandas and scikit-learn, Power BI, Tableau and Cognos, RFM segmentation, churn models and dashboards.",
      f_ecommerce:"E-commerce",f_ecommerce_d:"Online stores built end to end: catalogue, cart, orders, inventory and checkout, pricing and feasibility studies, and multi-channel order and stock systems wired to live accounting.",
      featured:"Featured project",
      projects_h:"Featured projects",
      projects_note:"Four projects to start with: each opens a live app, with its code beside it. Two run on real public datasets.",
      archive_h:"The other projects",archive_note:"{m} more, same standard: each one opens a working page or its code.",
      all:"All",accounting:"Accounting",ecom:"E-commerce",data:"Data analysis",web:"Web development",appdev:"App development",
      live:"Live app",app:"Open the app",try:"Try it now",report:"Open the report",fullapp:"Full app (Python)",analytics:"Open the analytics",dashboard:"Open the dashboard",docs:"API docs",case:"Case study",repo:"Code",
      data_public:"Data: real public dataset",data_own:"Data: its own database, with a starter dataset",
      src_public:"public dataset",src_own:"",
      contact_h:"Contact",contact_p:"Open to remote work and freelance projects. Email is the best way to reach me.",email_l:"Email",
      footer:"Moamen Altanahy. Egypt. Remote only.",title:"Moamen Altanahy | Portfolio",loadfail:"Could not load the project list."},
    ar:{brand:"مؤمن الطناحي",nav_work:"أعمالي",nav_projects:"المشاريع",nav_certs:"الشهادات",nav_contact:"التواصل",available:"متاح الآن. عمل عن بعد فقط.",name:"مؤمن الطناحي",
      role:"أعمل عن بُعد في المحاسبة والتجارة الإلكترونية وتحليل البيانات وتطوير المواقع وتطوير التطبيقات، ولديّ {n} مشروعًا، 30 منهم حي تقدر تفتحهم دلوقتي.",
      cta_email:"راسلني",cta_github:"حسابي على GitHub",cta_projects:"شاهد كل المشاريع ({n})",
      flag_kicker:"المشروع الرئيسي",
      flag_name:"نظام ERP للمبيعات والمشتريات والمحاسبة",
      flag_num:"نظام ERP للمبيعات والمشتريات والمحاسبة مع لوحة تحليل بيانات تفاعلية. وحداته: لوحة تحكم، عملاء، موردين، أصناف، فواتير، مبيعات، تحصيلات، مخزون وحركات، دليل حسابات، قيود يومية، تقارير مالية، تحليل بيانات، حالة نظام. بيعمل فواتير مبيعات وشراء ومرتجعات وإشعارات دائنة، مخزون بتكلفة المتوسط المتحرك، مدفوعات وتحصيلات وذمم، قيد مزدوج وميزان مراجعة، ميزانية عمومية وقائمة دخل وتدفق نقدي، صلاحيات وسجل نشاط، واجهة عربية RTL وإنجليزي LTR. والداشبورد بيضيف نظرة تنفيذية وربحية، تحليل مبيعات ومشتريات ومخزون وعملاء وتحصيل، ABC وRFM وجودة بيانات وتوقعات، بحث وDrill-down وإعادة حركة وفترات، وبيانات حية من API من غير أهداف أو أرقام مخترعة. التقنيات: TypeScript، NestJS، React، PostgreSQL، HTML/CSS/JS، SVG وCSS animations، REST API، JWT وصلاحيات، اختبارات آلية وCI، Git/GitHub/Pages/Vercel.",
      flag_stack:"NestJS · TypeScript · PostgreSQL · React · Tailwind",
      flag_open:"افتح التطبيق المباشر",flag_code:"الكود على GitHub",
      f_accounting:"المحاسبة",f_accounting_d:"مسك الدفاتر والقيد المزدوج، ودفتر الأستاذ، وميزان المراجعة، والقوائم المالية، وتقادم العملاء والموردين، وضريبة القيمة المضافة والامتثال الضريبي، والموازنة مقابل الفعلي. Excel وQuickBooks وSAP ERP.",
      f_web:"تطوير المواقع",f_web_d:"مواقع وتطبيقات ويب بـReact وNext.js وJavaScript وTypeScript وHTML وCSS، على واجهات REST بـDjango وFastAPI وExpress وNestJS، مع PostgreSQL وصلاحيات JWT وDocker واختبارات آلية، ودعم العربية من اليمين لليسار.",
      f_app:"تطوير التطبيقات",f_app_d:"تطبيقات أعمال مبنية كتطبيقات ويب: نظام ERP كامل (مبيعات ومشتريات ومخزون ومحاسبة قيد مزدوج) وواجهة طلبات وحجوزات، ومعاها صلاحيات وسجل تدقيق على كل كتابة واختبارات آلية.",
      f_data:"تحليل البيانات",f_data_d:"SQL بالـ joins وCTEs والدوال النافذية، وPython بـ pandas وscikit-learn، وPower BI وTableau وCognos، وتقسيم RFM، ونماذج التنبؤ بفقدان العملاء، ولوحات المعلومات.",
      f_ecommerce:"التجارة الإلكترونية",f_ecommerce_d:"متاجر إلكترونية مبنية من الصفر: كتالوج وسلة وطلبات ومخزون ودفع، ودراسات تسعير وجدوى، وأنظمة طلبات ومخزون متعددة القنوات مرتبطة بمحاسبة لحظية.",
      featured:"مشروع مختار",
      projects_h:"مشاريع مختارة",
      projects_note:"أربعة مشاريع للبدء: كل واحد يفتح تطبيقًا شغّالًا وجانبه الكود. اثنان منها على بيانات عامة حقيقية.",
      archive_h:"بقية المشاريع",archive_note:"{m} مشروعًا آخر بنفس المستوى: كل واحد يفتح صفحة تعمل أو كوده.",
      all:"الكل",accounting:"المحاسبة",ecom:"التجارة الإلكترونية",data:"تحليل البيانات",web:"تطوير المواقع",appdev:"تطوير التطبيقات",
      live:"التطبيق المباشر",app:"افتح التطبيق",try:"جرّبه الآن",report:"افتح التقرير",fullapp:"التطبيق الكامل ببايثون",analytics:"جرّب التحليل مباشرة",dashboard:"افتح لوحة البيانات",docs:"توثيق الـ API",case:"دراسة الحالة",repo:"الكود",
      data_public:"البيانات: مجموعة بيانات عامة حقيقية",data_own:"البيانات: قاعدة بياناته الخاصة، مع مجموعة بيانات بداية",
      src_public:"بيانات عامة",src_own:"",
      contact_h:"التواصل",contact_p:"متاح للعمل عن بعد ومشاريع العمل الحر. أفضل طريقة للتواصل هي البريد الإلكتروني.",email_l:"البريد",
      footer:"مؤمن الطناحي. مصر. عمل عن بعد فقط.",title:"مؤمن الطناحي | معرض الأعمال",loadfail:"تعذر تحميل قائمة المشاريع."}
  };
  var FIELDS=["accounting","ecom","data","web","appdev"];
  var lang="en",filter="all",projects=[];
  try{var s=localStorage.getItem("lang");if(s==="ar"||s==="en")lang=s;else if((navigator.language||"").toLowerCase().indexOf("ar")===0)lang="ar";}catch(e){}
  var q=new URLSearchParams(location.search).get("lang");if(q==="ar"||q==="en")lang=q;

  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function link(href,cls,text){var a=el("a",cls,text);a.href=href;a.rel="noopener";return a;}
  function primary(p){var L=p.links||{};return L.app||L.report||L.live||L.repo||"#";}

  function renderFilters(){
    var box=document.getElementById("filters");box.textContent="";
    ["all"].concat(FIELDS).forEach(function(f){
      var b=el("button","chip",T[lang][f]);b.type="button";b.setAttribute("aria-pressed",String(filter===f));
      b.onclick=function(){filter=f;renderFilters();renderGrid();renderArchive();};box.appendChild(b);
    });
  }
  function hiddenCards(){var h={};Object.keys(prod||{}).forEach(function(id){if(prod[id]&&prod[id].card_hidden)h[id]=1;});return h;}
  function shown(){var h=hiddenCards();return projects.filter(function(p){return (filter==="all"||p.field===filter)&&!h[p.id];});}
  function cardNode(p){
      var c=el("article","card");
      c.appendChild(el("span","tag",T[lang][p.field]+(p.flagship?" \u00b7 "+T[lang].featured:"")));
      c.appendChild(el("h3",null,p.name[lang]));
      c.appendChild(el("p",null,p.summary[lang]));
      var L0=p.links||{};
      if(L0.demoNote){var dn=el("p",null,(L0.demoNote[lang]||L0.demoNote.en));dn.className="demo";c.appendChild(dn);}
      var st=el("ul","stack");p.stack.forEach(function(s){st.appendChild(el("li",null,s));});c.appendChild(st);
      if(T[lang]["data_"+p.data])c.appendChild(el("p","src",T[lang]["data_"+p.data]));
      var L=p.links||{},acts=el("div","acts");
      if(L.demo)acts.appendChild(link(L.demo,"try",T[lang].try));
      if(L.app)acts.appendChild(link(L.app,(L.demo?"":"live"),T[lang].app));
      if(L.analytics){var db=link(L.analytics,"",T[lang].dashboard||T[lang].analytics);acts.appendChild(db);}
      if(L.report)acts.appendChild(link(L.report,(L.app?"":"live"),T[lang].report));
      else if(L.live)acts.appendChild(link(L.live,"live",T[lang].live));
      if(L.docs)acts.appendChild(link(L.docs,"",T[lang].docs));
      var cs=L.caseStudy||(prod[p.id]&&prod[p.id].case_study&&prod[p.id].case_study.url);
      if(cs)acts.appendChild(link(cs,"",T[lang].case));
      if(L.repo)acts.appendChild(link(L.repo,"",T[lang].repo));

      if(L.fullApp)acts.appendChild(link(L.fullApp,"",T[lang].fullapp));
      if(L.extra&&L.extra.length){L.extra.forEach(function(x){acts.appendChild(link(x.href,"",(x[lang]||x.en)));});}
      if(acts.children.length)c.appendChild(acts);
      if(L.loginNote){var nt=el("p",null,(L.loginNote[lang]||L.loginNote.en));nt.className="login";c.appendChild(nt);}
      return c;
  }
  function renderGrid(){
    var g=document.getElementById("grid");if(!g||!projects.length)return;g.textContent="";
    shown().filter(function(p){return p.flagship;}).forEach(function(p){g.appendChild(cardNode(p));});
  }
  function renderArchive(){
    var g=document.getElementById("archive");if(!g||!projects.length)return;g.textContent="";
    shown().filter(function(p){return !p.flagship&&!p.hero;}).forEach(function(p){g.appendChild(cardNode(p));});
  }
  function counts(){
    var cards=document.querySelectorAll("article.card");
    var h=hiddenCards();
    var n=projects.length?projects.filter(function(p){return !h[p.id];}).length:cards.length;
    var m=projects.length?projects.filter(function(p){return !p.flagship&&!p.hero&&!h[p.id];}).length:document.querySelectorAll("#archive article.card").length;
    return {n:n,m:m};
  }
  function fillNumbers(text){
    var c=counts();
    var out=String(text).replace(/\{n\}/g,c.n).replace(/\{m\}/g,c.m);
    return lang==="ar"?out.replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];}):out;
  }
  function apply(){
    var d=document.documentElement;d.lang=lang;d.dir=lang==="ar"?"rtl":"ltr";
    document.title=T[lang].title;
    document.querySelectorAll("[data-i18n]").forEach(function(n){var k=n.getAttribute("data-i18n");if(T[lang][k])n.textContent=fillNumbers(T[lang][k]);});
    document.querySelectorAll(".lang button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===lang));});
    renderFilters();renderGrid();renderArchive();
  }
  document.querySelectorAll(".lang button").forEach(function(b){
    b.onclick=function(){lang=b.getAttribute("data-lang");try{localStorage.setItem("lang",lang);}catch(e){}apply();};
  });
  apply();
  var loadProd=fetch("production.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():{projects:{}};}).then(function(j){prod=(j&&j.projects)||{};}).catch(function(){prod={};});
  fetch("projects.json?v=37",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){projects=j.projects;return loadProd.then(function(){renderGrid();renderArchive();});})
    .catch(function(){/* keep the static HTML list in place */});
})();
