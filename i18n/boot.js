/* Apply site language before the main app script builds tabs and grids. */
(function () {
  var KEY = "plf-site-lang";

  function readUrlLang() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q === "zh" || q === "ja" || q === "en") return q;
    } catch (e) {}
    return null;
  }

  function persistLang(next) {
    try { localStorage.setItem(KEY, next); } catch (e) {}
  }

  function urlWithLang(next) {
    try {
      var url = new URL(location.href);
      url.searchParams.set("lang", next);
      return url.pathname + url.search + url.hash;
    } catch (e) {
      return location.pathname + location.search + location.hash;
    }
  }

  var urlLang = readUrlLang();
  var lang = urlLang;
  if (!lang) {
    try { lang = localStorage.getItem(KEY) || "en"; } catch (e) { lang = "en"; }
  }
  if (lang !== "zh" && lang !== "ja") lang = "en";
  if (urlLang) persistLang(lang);

  var ui = (window.PLF_UI && window.PLF_UI[lang]) || null;
  window.PLF = {
    lang: lang,
    ui: ui,
    t: function (key, fallback) {
      if (!ui || ui[key] == null || ui[key] === "") return fallback;
      return ui[key];
    },
    tabName: function (id, fallback) {
      if (ui && ui.tabs && ui.tabs[id]) return ui.tabs[id];
      return fallback;
    },
    setLang: function (next) {
      if (next !== "zh" && next !== "ja") next = "en";
      persistLang(next);
      location.href = urlWithLang(next);
    }
  };

  function ready(fn) {
    fn();
  }

  function banner(text) {
    var p = document.createElement("p");
    p.className = "i18n-banner";
    p.textContent = text;
    return p;
  }

  function applyChrome() {
    if (!ui) return;
    document.documentElement.lang = ui.htmlLang || lang;
    document.title = ui.title;
    var brand = document.querySelector(".brandrow .brand");
    var tag = document.querySelector(".brandrow .tagline");
    if (brand) brand.textContent = ui.brand;
    if (tag) tag.textContent = ui.tagline;
    var h1 = document.querySelector("#home h1");
    var lede = document.querySelector("#home .lede");
    var nianfo = document.querySelector("#home .nianfo-line");
    if (h1) h1.textContent = ui.homeTitle;
    if (lede) lede.textContent = ui.homeLede;
    if (nianfo) nianfo.textContent = ui.nianfoLine;
    var play = document.getElementById("intro-play");
    if (play) play.textContent = ui.playIntro;
    var hero = document.querySelector(".hero-img");
    if (hero) hero.alt = ui.heroAlt;
    var catH = document.querySelector(".catpanel h2");
    var catI = document.querySelector(".catpanel .intro");
    if (catH) catH.textContent = ui.allCategories;
    if (catI) catI.textContent = ui.allCategoriesIntro;
    document.querySelectorAll(".cat").forEach(function (btn) {
      var go = btn.getAttribute("data-go");
      var pair = ui.cats && ui.cats[go];
      var strong = btn.querySelector("strong");
      var span = btn.querySelector("span");
      if (pair) {
        if (strong) strong.textContent = pair[0];
        if (span) span.textContent = pair[1];
        return;
      }
      if (ui.tabs && ui.tabs[go] && strong) strong.textContent = ui.tabs[go];
    });
    var meta = document.querySelector(".langbox .meta");
    if (meta) meta.textContent = ui.nameThree;
    var lab40 = document.querySelector('label[for="lang40"]');
    if (lab40) lab40.textContent = ui.nameOther;
    var cmeta = document.querySelector(".counter .meta");
    if (cmeta) cmeta.textContent = ui.nianfoCounter;
    var nbtn = document.getElementById("nianfo-btn");
    if (nbtn) nbtn.setAttribute("aria-label", ui.nianfoAria);
    var nsmall = document.querySelector("#nianfo-btn small");
    if (nsmall) nsmall.textContent = ui.nianfoSmall;
    var save = document.getElementById("nianfo-save");
    var reset = document.getElementById("nianfo-reset");
    if (save) save.textContent = ui.saveDedicate;
    if (reset) reset.textContent = ui.reset;
    var vrT = document.getElementById("vr-title");
    var vrX = document.getElementById("vr-text");
    var vrN = document.getElementById("vr-note");
    var vrL = document.getElementById("vr-link");
    if (vrT && ui.vrTitle) vrT.textContent = ui.vrTitle;
    if (vrX && ui.vrText) vrX.textContent = ui.vrText;
    if (vrN && ui.vrNote) vrN.textContent = ui.vrNote;
    if (vrL && ui.vrLink) vrL.textContent = ui.vrLink;
    var search = document.getElementById("search");
    if (search) search.placeholder = ui.searchHome;
    var find = document.getElementById("find");
    if (find) find.placeholder = ui.searchFind;
    var findLab = document.querySelector('label[for="find"]');
    if (findLab) findLab.textContent = ui.searchFind;
    var bmT = document.getElementById("bm-toggle");
    var bmO = document.getElementById("bm-open");
    var bmP = document.getElementById("bm-plus");
    if (bmT) bmT.textContent = ui.bookmark;
    if (bmO) bmO.textContent = ui.saved;
    if (bmP) {
      bmP.textContent = ui.plusNianfo;
      bmP.title = ui.nianfoLine;
    }
    var foot = document.querySelectorAll("footer p");
    if (foot[0]) foot[0].textContent = ui.footer1;
    if (foot[1]) foot[1].textContent = ui.footer2;
    document.querySelectorAll(".lib-close").forEach(function (btn) {
      btn.textContent = ui.libClose;
    });
  }

  function swapSections() {
    if (lang !== "zh" || !window.PLF_ZH_SECTIONS) return;
    Object.keys(window.PLF_ZH_SECTIONS).forEach(function (id) {
      var old = document.getElementById(id);
      if (!old) return;
      var wrap = document.createElement("div");
      wrap.innerHTML = window.PLF_ZH_SECTIONS[id];
      var neu = wrap.firstElementChild;
      if (neu) old.replaceWith(neu);
    });
  }

  function fillZhLibrary(sec, chapters) {
    var list = sec.querySelector(".lib-list");
    if (!list) return;
    list.replaceChildren();
    chapters.forEach(function (ch, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lib-ch";
      btn.setAttribute("data-file", ch.file);
      btn.textContent = /^\d+\.\s/.test(ch.title) ? ch.title : ((i + 1) + ". " + ch.title);
      btn.addEventListener("click", function () {
        if (window.PLF && window.PLF.openLib) window.PLF.openLib(sec.id, ch.file);
      });
      list.appendChild(btn);
    });
  }

  function markPending() {
    if (lang === "en") return;
    var translated = window.PLF_ZH_SECTIONS || {};
    var zhVols = window.PLF_ZH_LIB_VOLS || {};
    document.querySelectorAll("main > section").forEach(function (sec) {
      if (lang === "zh" && translated[sec.id]) return;
      if (lang === "zh" && zhVols[sec.id]) {
        var h = sec.querySelector("h2");
        var intro = sec.querySelector(".intro");
        if (ui && ui.libHeads && ui.libHeads[sec.id]) {
          if (h) h.textContent = ui.libHeads[sec.id][0];
          if (intro) intro.textContent = ui.libHeads[sec.id][1];
        }
        fetch("./library-zh/catalog.json").then(function (r) { return r.json(); }).then(function (data) {
          var chapters = (data.chapters || []).filter(function (ch) { return ch.vol === sec.id; });
          if (chapters.length) fillZhLibrary(sec, chapters);
        }).catch(function () {});
        return;
      }
      if (ui && ui.tabs && ui.tabs[sec.id]) {
        var h2 = sec.querySelector("h2");
        if (h2 && lang !== "en") h2.textContent = ui.tabs[sec.id];
      }
      if (lang === "zh" && ui && ui.libHeads && ui.libHeads[sec.id]) {
        var hh = sec.querySelector("h2");
        var ii = sec.querySelector(".intro");
        if (hh) hh.textContent = ui.libHeads[sec.id][0];
        if (ii) ii.textContent = ui.libHeads[sec.id][1];
      }
      var text = lang === "ja" ? ui.jaBanner : ui.pendingBanner;
      if (text && !sec.querySelector(".i18n-banner")) {
        var h2b = sec.querySelector("h2");
        if (h2b) h2b.insertAdjacentElement("afterend", banner(text));
        else sec.insertBefore(banner(text), sec.firstChild);
      }
    });
    if (lang === "ja" || lang === "zh") {
      var home = document.getElementById("home");
      if (home && lang === "ja" && !home.querySelector(".i18n-banner")) {
        var lede = home.querySelector(".lede");
        if (lede) lede.insertAdjacentElement("afterend", banner(ui.jaBanner));
      }
    }
  }

  function wireSwitch() {
    var box = document.getElementById("site-lang");
    if (!box) return;
    box.querySelectorAll("button").forEach(function (btn) {
      var id = btn.getAttribute("data-lang");
      btn.classList.toggle("on", id === lang);
      btn.setAttribute("aria-pressed", id === lang ? "true" : "false");
      btn.addEventListener("click", function () { window.PLF.setLang(id); });
    });
  }

  ready(function () {
    wireSwitch();
    if (lang === "en") return;
    applyChrome();
    swapSections();
    markPending();
  });
})();
