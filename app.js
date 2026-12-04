(function(){
  var T={
    en:{brand:"Moamen Altanahy",nav_projects:"Projects",nav_contact:"Contact",available:"Available now. Remote only.",name:"Moamen Altanahy",
      role:"Third-year Business Information Systems student in Egypt, working remotely in accounting, web development, data analysis and e-commerce.",
      cta_email:"Email me",cta_github:"GitHub profile",cta_projects:"See projects",
      f_accounting:"Accounting",f_accounting_d:"Bookkeeping, financial statements, variance and receivables analysis.",
      f_web:"Web development",f_web_d:"Responsive sites and web apps in HTML, CSS, JavaScript and Python.",
      f_data:"Data analysis",f_data_d:"Cleaning, analysis and reporting with Python, SQL and Excel.",
      f_ecommerce:"E-commerce",f_ecommerce_d:"Stores, pricing studies, orders and inventory.",
      projects_h:"Projects",projects_note:"18 practice projects built on sample or public data. They are not client work.",
      all:"All",accounting:"Accounting",web:"Web development",data:"Data analysis",ecommerce:"E-commerce",
      practice:"Practice project",live:"Live app",demo:"Open the demo",report:"Open the report",fullapp:"Full app (Python)",docs:"API docs",case:"Case study",repo:"Code on GitHub",
      contact_h:"Contact",contact_p:"Open to remote work and freelance projects. Email is the best way to reach me.",email_l:"Email",
      footer:"Moamen Altanahy. Egypt. Remote only.",title:"Moamen Altanahy | Portfolio",loadfail:"Could not load the project list."},
    ar:{brand:"مؤمن الطناحي",nav_projects:"المشاريع",nav_contact:"التواصل",available:"متاح الآن. عمل عن بعد فقط.",name:"مؤمن الطناحي",
      role:"طالب في السنة الثالثة بنظم المعلومات الإدارية في مصر، أعمل عن بعد في المحاسبة وتطوير المواقع وتحليل البيانات والتجارة الإلكترونية.",
      cta_email:"راسلني",cta_github:"حسابي على GitHub",cta_projects:"شاهد المشاريع",
      f_accounting:"المحاسبة",f_accounting_d:"مسك الدفاتر والقوائم المالية وتحليل الانحرافات والمديونيات.",
      f_web:"تطوير المواقع",f_web_d:"مواقع وتطبيقات ويب متجاوبة بـ HTML وCSS وJavaScript وPython.",
      f_data:"تحليل البيانات",f_data_d:"تنظيف البيانات وتحليلها وإعداد التقارير بـ Python وSQL وExcel.",
      f_ecommerce:"التجارة الإلكترونية",f_ecommerce_d:"المتاجر ودراسات التسعير والطلبات والمخزون.",
      projects_h:"المشاريع",projects_note:"18 مشروع تدريبي مبني على بيانات تجريبية أو عامة. هي ليست أعمالا لعملاء.",
      all:"الكل",accounting:"المحاسبة",web:"تطوير المواقع",data:"تحليل البيانات",ecommerce:"التجارة الإلكترونية",
      practice:"مشروع تدريبي",live:"التطبيق المباشر",demo:"افتح العرض التجريبي",report:"افتح التقرير",fullapp:"التطبيق الكامل ببايثون",docs:"توثيق الـ API",case:"دراسة الحالة",repo:"الكود على GitHub",
      contact_h:"التواصل",contact_p:"متاح للعمل عن بعد ومشاريع العمل الحر. أفضل طريقة للتواصل هي البريد الإلكتروني.",email_l:"البريد",
      footer:"مؤمن الطناحي. مصر. عمل عن بعد فقط.",title:"مؤمن الطناحي | معرض الأعمال",loadfail:"تعذر تحميل قائمة المشاريع."}
  };
  var FIELDS=["accounting","web","data","ecommerce"];
  var lang="en",filter="all",projects=[];
  try{var s=localStorage.getItem("lang");if(s==="ar"||s==="en")lang=s;else if((navigator.language||"").toLowerCase().indexOf("ar")===0)lang="ar";}catch(e){}
  var q=new URLSearchParams(location.search).get("lang");if(q==="ar"||q==="en")lang=q;

  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function link(href,cls,text){var a=el("a",cls,text);a.href=href;a.rel="noopener";return a;}

  function renderFilters(){
    var box=document.getElementById("filters");box.textContent="";
    ["all"].concat(FIELDS).forEach(function(f){
      var b=el("button","chip",T[lang][f]);b.type="button";b.setAttribute("aria-pressed",String(filter===f));
      b.onclick=function(){filter=f;renderFilters();renderGrid();};box.appendChild(b);
    });
  }
  function renderGrid(){
    var g=document.getElementById("grid");g.textContent="";
    projects.filter(function(p){return filter==="all"||p.field===filter;}).forEach(function(p){
      var c=el("article","card");
      c.appendChild(el("span","tag",T[lang][p.field]+" \u00b7 "+T[lang].practice));
      c.appendChild(el("h3",null,p.name[lang]));
      c.appendChild(el("p",null,p.summary[lang]));
      var st=el("ul","stack");p.stack.forEach(function(s){st.appendChild(el("li",null,s));});c.appendChild(st);
      var L=p.links||{},acts=el("div","acts");
      if(L.demo)acts.appendChild(link(L.demo,"live",T[lang].demo));
      else if(L.report)acts.appendChild(link(L.report,"live",T[lang].report));
      else if(L.live)acts.appendChild(link(L.live,"live",T[lang].live));
      if(L.docs)acts.appendChild(link(L.docs,"",T[lang].docs));
      if(L.caseStudy)acts.appendChild(link(L.caseStudy,"",T[lang].case));
      if(L.repo)acts.appendChild(link(L.repo,"",T[lang].repo));
      if(L.fullApp)acts.appendChild(link(L.fullApp,"",T[lang].fullapp));
      if(acts.children.length)c.appendChild(acts);
      if(L.loginNote){var nt=el("p",null,(L.loginNote[lang]||L.loginNote.en));nt.style.cssText="font-size:.78rem;color:#52636d;margin:.5rem 0 0";c.appendChild(nt);}
      g.appendChild(c);
    });
  }
  function apply(){
    var d=document.documentElement;d.lang=lang;d.dir=lang==="ar"?"rtl":"ltr";
    document.title=T[lang].title;
    document.querySelectorAll("[data-i18n]").forEach(function(n){var k=n.getAttribute("data-i18n");if(T[lang][k])n.textContent=T[lang][k];});
    document.querySelectorAll(".lang button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===lang));});
    renderFilters();renderGrid();
  }
  document.querySelectorAll(".lang button").forEach(function(b){
    b.onclick=function(){lang=b.getAttribute("data-lang");try{localStorage.setItem("lang",lang);}catch(e){}apply();};
  });
  apply();
  fetch("projects.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){projects=j.projects;renderGrid();})
    .catch(function(){var g=document.getElementById("grid");g.textContent=T[lang].loadfail;});
})();
