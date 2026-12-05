(function(){
  var T={
    en:{brand:"Moamen Altanahy",nav_work:"Work",nav_projects:"Projects",nav_certs:"Certificates",nav_contact:"Contact",available:"Available now. Remote only.",name:"Moamen Altanahy",
      role:"Third-year Business Information Systems student in Egypt, working remotely in accounting, web development, data analysis and e-commerce.",
      cta_email:"Email me",cta_github:"GitHub profile",cta_projects:"See all 22 projects",
      flag_kicker:"Main project",
      flag_name:"ERP: Sales, Purchasing and Accounting",
      flag_num:"A multi-company ERP for a trading business: sales and purchase invoices, returns and credit notes, stock at moving-average cost, payments, double-entry journals with trial balance, balance sheet and cash flow, role-based permissions and an activity log, in an Arabic right-to-left interface.",
      flag_stack:"NestJS · TypeScript · PostgreSQL · React · Tailwind",
      flag_open:"Open the live app",flag_code:"Code on GitHub",
      f_accounting:"Accounting",f_accounting_d:"Bookkeeping, financial statements, variance and receivables analysis.",
      f_web:"Web development",f_web_d:"Responsive sites and web apps in HTML, CSS, JavaScript and Python.",
      f_data:"Data analysis",f_data_d:"Cleaning, analysis and reporting with Python, SQL and Excel.",
      f_ecommerce:"E-commerce",f_ecommerce_d:"Stores, pricing studies, orders and inventory.",
      f_backend:"Backend",f_backend_d:"REST APIs, roles and permissions, background jobs.",
      projects_h:"Projects",
      projects_note:"22 products I built and run: each opens a live app, with its code beside it. Ten run on real public datasets.",
      archive_h:"The other projects",archive_note:"Fourteen more, same standard: each one opens a working page or its code.",
      all:"All",accounting:"Accounting",web:"Web development",data:"Data analysis",ecommerce:"E-commerce",backend:"Backend",
      live:"Live app",app:"Open the app",report:"Open the report",fullapp:"Full app (Python)",docs:"API docs",case:"Case study",repo:"Code",
      data_public:"Data: real public dataset",data_own:"",
      src_public:"public dataset",src_own:"",
      contact_h:"Contact",contact_p:"Open to remote work and freelance projects. Email is the best way to reach me.",email_l:"Email",
      footer:"Moamen Altanahy. Egypt. Remote only.",title:"Moamen Altanahy | Portfolio",loadfail:"Could not load the project list."},
    ar:{brand:"مؤمن الطناحي",nav_work:"أعمالي",nav_projects:"المشاريع",nav_certs:"الشهادات",nav_contact:"التواصل",available:"متاح الآن. عمل عن بعد فقط.",name:"مؤمن الطناحي",
      role:"طالب في السنة الثالثة بنظم المعلومات الإدارية في مصر، أعمل عن بعد في المحاسبة وتطوير المواقع وتحليل البيانات والتجارة الإلكترونية.",
      cta_email:"راسلني",cta_github:"حسابي على GitHub",cta_projects:"شاهد المشاريع الاثنين والعشرين",
      flag_kicker:"المشروع الرئيسي",
      flag_name:"نظام ERP للمبيعات والمشتريات والمحاسبة",
      flag_num:"نظام ERP متعدد الشركات لنشاط تجاري: فواتير بيع وشراء ومرتجعات وإشعارات دائنة ومخزون بمتوسط التكلفة ومدفوعات وقيود يومية بالقيد المزدوج مع ميزان المراجعة والميزانية والتدفق النقدي وصلاحيات حسب الدور وسجل نشاط، بواجهة عربية من اليمين لليسار.",
      flag_stack:"NestJS · TypeScript · PostgreSQL · React · Tailwind",
      flag_open:"افتح التطبيق المباشر",flag_code:"الكود على GitHub",
      f_accounting:"المحاسبة",f_accounting_d:"مسك الدفاتر والقوائم المالية وتحليل الانحرافات والمديونيات.",
      f_web:"تطوير المواقع",f_web_d:"مواقع وتطبيقات ويب متجاوبة بـ HTML وCSS وJavaScript وPython.",
      f_data:"تحليل البيانات",f_data_d:"تنظيف البيانات وتحليلها وإعداد التقارير بـ Python وSQL وExcel.",
      f_ecommerce:"التجارة الإلكترونية",f_ecommerce_d:"المتاجر ودراسات التسعير والطلبات والمخزون.",
      f_backend:"تطوير الخلفية",f_backend_d:"واجهات برمجية وأدوار وصلاحيات ومهام تعمل في الخلفية.",
      projects_h:"المشاريع",
      projects_note:"٢٢ منتجًا بنيتها وأشغّلها: كل واحد يفتح تطبيقًا شغّالًا وجانبه الكود. عشرة منها على بيانات عامة حقيقية.",
      archive_h:"بقية المشاريع",archive_note:"أربعة عشر مشروعًا آخر بنفس المستوى: كل واحد يفتح صفحة تعمل أو كوده.",
      all:"الكل",accounting:"المحاسبة",web:"تطوير المواقع",data:"تحليل البيانات",ecommerce:"التجارة الإلكترونية",backend:"تطوير الخلفية",
      live:"التطبيق المباشر",app:"افتح التطبيق",report:"افتح التقرير",fullapp:"التطبيق الكامل ببايثون",docs:"توثيق الـ API",case:"دراسة الحالة",repo:"الكود",
      data_public:"البيانات: مجموعة بيانات عامة حقيقية",data_own:"",
      src_public:"بيانات عامة",src_own:"",
      contact_h:"التواصل",contact_p:"متاح للعمل عن بعد ومشاريع العمل الحر. أفضل طريقة للتواصل هي البريد الإلكتروني.",email_l:"البريد",
      footer:"مؤمن الطناحي. مصر. عمل عن بعد فقط.",title:"مؤمن الطناحي | معرض الأعمال",loadfail:"تعذر تحميل قائمة المشاريع."}
  };
  var FIELDS=["accounting","web","data","ecommerce","backend"];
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
  function shown(){return projects.filter(function(p){return filter==="all"||p.field===filter;});}
  function renderGrid(){
    var g=document.getElementById("grid");g.textContent="";
    shown().filter(function(p){return p.flagship&&!p.hero;}).forEach(function(p){
      var c=el("article","card");
      c.appendChild(el("span","tag",T[lang][p.field]));
      c.appendChild(el("h3",null,p.name[lang]));
      c.appendChild(el("p",null,p.summary[lang]));
      var st=el("ul","stack");p.stack.forEach(function(s){st.appendChild(el("li",null,s));});c.appendChild(st);
      if(T[lang]["data_"+p.data])c.appendChild(el("p","src",T[lang]["data_"+p.data]));
      var L=p.links||{},acts=el("div","acts");
      if(L.app)acts.appendChild(link(L.app,"live",T[lang].app));
      if(L.report)acts.appendChild(link(L.report,(L.app?"":"live"),T[lang].report));
      else if(L.live)acts.appendChild(link(L.live,"live",T[lang].live));
      if(L.docs)acts.appendChild(link(L.docs,"",T[lang].docs));
      if(L.caseStudy)acts.appendChild(link(L.caseStudy,"",T[lang].case));
      if(L.repo)acts.appendChild(link(L.repo,"",T[lang].repo));
      if(L.fullApp)acts.appendChild(link(L.fullApp,"",T[lang].fullapp));
      if(acts.children.length)c.appendChild(acts);
      if(L.loginNote){var nt=el("p",null,(L.loginNote[lang]||L.loginNote.en));nt.className="login";c.appendChild(nt);}
      g.appendChild(c);
    });
    if(!g.children.length)g.appendChild(el("p","note",T[lang].archive_note));
  }
  function renderArchive(){
    var ul=document.getElementById("archive");ul.textContent="";
    shown().filter(function(p){return !p.flagship&&!p.hero;}).forEach(function(p){
      var li=el("li");
      var a=link(primary(p),"aname",p.name[lang]);li.appendChild(a);
      li.appendChild(el("span","afield",T[lang][p.field]));
      if(T[lang]["src_"+p.data])li.appendChild(el("span","asrc",T[lang]["src_"+p.data]));
      var L=p.links||{},more=el("span","amore");
      if(L.report&&L.app)more.appendChild(link(L.report,"",T[lang].report));
      if(L.repo)more.appendChild(link(L.repo,"",T[lang].repo));
      if(L.fullApp)more.appendChild(link(L.fullApp,"",T[lang].fullapp));
      li.appendChild(more);
      ul.appendChild(li);
    });
  }
  function apply(){
    var d=document.documentElement;d.lang=lang;d.dir=lang==="ar"?"rtl":"ltr";
    document.title=T[lang].title;
    document.querySelectorAll("[data-i18n]").forEach(function(n){var k=n.getAttribute("data-i18n");if(T[lang][k])n.textContent=T[lang][k];});
    document.querySelectorAll(".lang button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===lang));});
    renderFilters();renderGrid();renderArchive();
  }
  document.querySelectorAll(".lang button").forEach(function(b){
    b.onclick=function(){lang=b.getAttribute("data-lang");try{localStorage.setItem("lang",lang);}catch(e){}apply();};
  });
  apply();
  fetch("projects.json?v=26",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){projects=j.projects;renderGrid();renderArchive();})
    .catch(function(){var g=document.getElementById("grid");g.textContent=T[lang].loadfail;});
})();
