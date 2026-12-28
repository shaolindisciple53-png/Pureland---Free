/* Pure Land Free — expanded teachings embed (updated 21 Dec 2026 night).
   Short Teachers/Sutras/Stories entries are the INTRO. This script adds,
   directly under each matching short-entry heading (so it cannot be missed,
   e.g. Nagarjuna's short card -> his six expanded chapters), a prominent
   gold direct link to the full expanded volume — and, where a whole-sutra
   full-text volume exists, a second gold link to the full text.
   Chapters lazy-load one JSON at a time (cheap phones / low data): nothing
   fetched until a tap, then only the small manifest, then one chapter.
   Source names in Source:/来源 lines and source tables become clickable
   links to the source volume; URLs in chapter source blocks are clickable.
   Original scripture / intro text is never modified; only elements added.
   Removing the script tag fully reverts. */
(function () {
  "use strict";
  function isZH() {
    return /[?&]lang=zh\b/.test(location.search) ||
      /^zh\b/.test(document.documentElement.lang || "") ||
      document.documentElement.lang === "zh-CN";
  }
  var ZH = isZH();
  function labels() {
    return ZH ? {
      intro: "简介（简短版）— 完整讲解在下面：",
      link: function (n) { return "📖 阅读完整扩展讲解（共 " + n + " 章）→"; },
      full: function (n) { return "📖 阅读完整经文全文（共 " + n + " 章）→"; },
      loading: "加载中…", fail: "加载失败，请检查网络后重试。",
      chapters: "选择章节："
    } : {
      intro: "Intro (short version) — the full teachings are here:",
      link: function (n) { return "📖 Read the full expanded teachings (" + n + " chapters) →"; },
      full: function (n) { return "📖 Read the whole sutra, full text (" + n + " chapters) →"; },
      loading: "Loading…", fail: "Could not load — check your connection and tap again.",
      chapters: "Choose a chapter:"
    };
  }
  var manifestP = null, manifestZH = null;
  function manifest() {
    if (!manifestP || manifestZH !== ZH) {
      manifestZH = ZH;
      manifestP = fetch(ZH ? "./embed-manifest-zh.json?v=20261228dhp24" : "./embed-manifest.json?v=20261228dhp24")
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    return manifestP;
  }
  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* Escape, then make bare URLs clickable (source blocks carry licence+URL). */
  function escLink(s) {
    return esc(s).replace(/https?:\/\/[^\s<>"')\]]+/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener" ' +
        'style="color:#ffd75e;word-break:break-all">' + u + "</a>";
    });
  }
  function renderChapter(box, file) {
    var L = labels();
    box.innerHTML = "<p>" + L.loading + "</p>";
    fetch(file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var html = "<h4>" + esc(d.title || "") + "</h4>";
        (d.blocks || []).forEach(function (b) {
          var text = b.h || b.t || "";
          text.split(/\n\s*\n/).forEach(function (p) {
            if (p.trim()) html += "<p>" + escLink(p.trim()).replace(/\n/g, "<br>") + "</p>";
          });
        });
        box.innerHTML = html;
      })
      .catch(function () { box.innerHTML = "<p>" + labels().fail + "</p>"; });
  }
  function hideShortArticles(box){var sec=box.closest?box.closest('section'):null;if(!sec)return;if(!document.getElementById('embed-short-style')){var st=document.createElement('style');st.id='embed-short-style';st.textContent='.embed-short-hidden{display:none!important}body[data-view=article] .embed-short-hidden{display:revert!important}';document.head.appendChild(st);}sec.querySelectorAll('article').forEach(function(a){if(!a.contains(box)&&!a.classList.contains('embed-seq-chapter'))a.classList.add('embed-short-hidden');});var seen=false;Array.prototype.forEach.call(sec.children,function(c){if(c.contains(box)){seen=true;return;}if(seen&&!/bar|nav/i.test(c.className||''))c.classList.add('embed-short-hidden');});}
function renderSequential(box, chapters, start, vol) {
  var L = labels();
  var closeLabel = ZH ? "关闭本章" : "Close chapter";
  var html = '<p><button type="button" class="pill embed-seq-close">' + closeLabel + '</button></p>';
  chapters.forEach(function (c, i) {
    html += '<article class="embed-seq-chapter" data-i="' + i + '" data-file="' + esc(c.file) + '" style="border-top:2px solid #ffd75e;margin-top:2em;padding-top:1em;scroll-margin-top:120px">' +
      '<h3 class="embed-seq-title">' + esc(c.title) + '</h3><div class="embed-seq-body"><p>' + L.loading + '</p></div></article>';
  });
  html += '<p><button type="button" class="pill embed-seq-close">' + closeLabel + '</button></p>';
  box.innerHTML = html;
  box.querySelectorAll(".embed-seq-close").forEach(function (b) { b.addEventListener("click", function () { box.innerHTML = ""; }); });
  var els = [].slice.call(box.querySelectorAll(".embed-seq-chapter"));
  function load(el) { if (!el || el.dataset.loaded) return; el.dataset.loaded = "1"; var body = el.querySelector(".embed-seq-body"); fetch(el.dataset.file).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(d){var html="";(d.blocks||[]).forEach(function(b){var text=(b.h||b.t||"").replace(/<\/?p>/g,"");text.split(/\n\s*\n/).forEach(function(p){if(p.trim())html+="<p>"+escLink(p.trim()).replace(/\n/g,"<br>")+"</p>";});});body.innerHTML=html||"<p>"+L.fail+"</p>";}).catch(function(){el.dataset.loaded="";body.innerHTML="<p>"+L.fail+"</p>";}); }
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { load(en.target); load(els[+en.target.dataset.i + 1]); } }); }, { rootMargin: "1600px 0px" });
    els.forEach(function (el) { io.observe(el); });
    var spy = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting && window.navCurrent) window.navCurrent.file = en.target.dataset.file; }); }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach(function (el) { spy.observe(el); });
  } else { els.forEach(load); }
  load(els[start]); load(els[start + 1]); load(els[start + 2]);
  return els[start];
}
function openPanel(panel, vol) {
    var L = labels();
    if (!panel.hidden) { panel.hidden = true; document.dispatchEvent(new CustomEvent("plf:nav-panel",{detail:{vol:vol,open:false}})); return; }
    panel.hidden = false; document.dispatchEvent(new CustomEvent("plf:nav-panel",{detail:{vol:vol,open:true}}));
    if (panel.dataset.loaded === vol + (ZH ? ":zh" : ":en")) return;
    panel.innerHTML = "<p>" + L.loading + "</p>";
    manifest().then(function (m) {
      var chapters = (m.vols && m.vols[vol]) || [];
      if (!chapters.length) { panel.innerHTML = "<p>" + labels().fail + "</p>"; return; }
      panel.dataset.loaded = vol + (ZH ? ":zh" : ":en");
      var html = "<p><strong>" + esc(labels().chapters) + "</strong></p>";
      chapters.forEach(function (c, i) {
        html += '<p style="margin:.35em 0"><a href="' + esc(c.file) +
          '" data-i="' + i + '" style="color:#ffd75e;font-weight:600">' +
          esc(c.title) + "</a></p>";
      });
      html += '<div class="embed-expanded-chapter"></div>';
      panel.innerHTML = html;
      var box = panel.querySelector(".embed-expanded-chapter");
      panel.dataset.current=0; hideShortArticles(box); renderSequential(box, chapters, 0, vol); document.dispatchEvent(new CustomEvent("plf:nav-panel",{detail:{vol:vol,open:true,file:chapters[0].file}}));
    panel.querySelectorAll("a[data-i]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var idx=+a.dataset.i; panel.dataset.current=idx; document.dispatchEvent(new CustomEvent("plf:nav-panel",{detail:{vol:vol,open:true,file:chapters[idx].file}})); var ex=box.querySelector('.embed-seq-chapter[data-i="'+idx+'"]'); var tgt=ex||renderSequential(box,chapters,idx,vol); if(tgt)tgt.scrollIntoView({block:"start"});
          setTimeout(function(){tgt.scrollIntoView({block:"start"});},450);
        });
      });
    }).catch(function () { panel.innerHTML = "<p>" + labels().fail + "</p>"; });
  }
  function inject(h, vols) {
    if (h.dataset && h.dataset.embedDone) return;
    if (h.dataset) h.dataset.embedDone = "1";
    var L = labels();
    var wrap = document.createElement("div");
    wrap.className = "embed-expanded";
    var html = '<p style="margin:.6em 0 .3em;font-size:.9em;opacity:.85">' +
      esc(L.intro) + "</p>";
    vols.forEach(function (vol) {
      var n = COUNTS[vol] || 6;
      var text = /full$/.test(vol) ? L.full(n) : L.link(n);
      html += '<a href="#expanded-' + esc(vol) + '" data-vol="' + esc(vol) + '" ' +
        'class="embed-expanded-link" style="display:block;text-align:center;' +
        'font-weight:700;font-size:1.05em;padding:.7em 1em;margin:.2em 0 .6em;' +
        'border:2px solid #c9a227;border-radius:.6em;color:#ffd75e;' +
        'background:rgba(201,162,39,.12);text-decoration:none">' + esc(text) + "</a>" +
        '<div class="embed-expanded-panel" data-panel="' + esc(vol) + '" hidden></div>';
    });
    wrap.innerHTML = html;
    /* Directly under the heading: visible at once, never buried at the end
       of a long card or lost if the card container is a whole section. */
    var anchor = h;
    if (anchor.parentElement && /^(A|BUTTON)$/.test(anchor.parentElement.tagName))
      anchor = anchor.parentElement;
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    wrap.querySelectorAll("a[data-vol]").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        openPanel(wrap.querySelector('[data-panel="' + a.dataset.vol + '"]'),
                  a.dataset.vol);
      });
    });
  }
  /* Clickable source names: in Source:/SOURCE:/来源 lines and table cells,
     wrap known source names in a gold link opening that source volume. */
  function linkifySources() {
    var names = Object.keys(SOURCES).sort(function (a, b) {
      return b.length - a.length;
    });
    if (!names.length) return;
    document.querySelectorAll("p,li,td").forEach(function (el) {
      if (el.dataset && el.dataset.srcDone) return;
      var t = el.textContent || "";
      var isSourceLine = /^\s*(source|来源)\s*[:：]/i.test(t);
      if (!isSourceLine && el.tagName !== "TD") return;
      if (el.querySelector("a,script,style")) return;
      var hit = null;
      for (var i = 0; i < names.length; i++) {
        if (t.indexOf(names[i]) >= 0) { hit = names[i]; break; }
      }
      if (!hit) return;
      if (el.dataset) el.dataset.srcDone = "1";
      var vol = SOURCES[hit];
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var idx = node.nodeValue.indexOf(hit);
        if (idx < 0) continue;
        var a = document.createElement("a");
        a.href = "#expanded-" + vol;
        a.textContent = hit;
        a.style.cssText = "color:#ffd75e;font-weight:600;text-decoration:underline";
        var after = node.splitText(idx);
        after.nodeValue = after.nodeValue.slice(hit.length);
        node.parentNode.insertBefore(a, after);
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          var panel = el.parentNode.querySelector(
            ':scope > .embed-source-panel[data-panel="' + vol + '"]');
          if (!panel) {
            panel = document.createElement("div");
            panel.className = "embed-source-panel";
            panel.dataset.panel = vol;
            panel.hidden = true;
            el.parentNode.insertBefore(panel, el.nextSibling);
          }
          openPanel(panel, vol);
        });
        break;
      }
    });
  }
  /* Filled in by apply_embed.py from the live catalogs (names only).
     The chapter manifest is NOT loaded until a visitor taps a link. */
  var ALIASES = /*__ALIASES__*/{"皈依——三宝":"guiyi","三宝（详细长页）":"guiyi","dhammapada commentary stories":["dhpcommentary01","dhpcommentary02","dhpcommentary03","dhpcommentary04","dhpcommentary05","dhpcommentary06","dhpcommentary07","dhpcommentary08","dhpcommentary09","dhpcommentary10","dhpcommentary11","dhpcommentary12","dhpcommentary13","dhpcommentary14","dhpcommentary15","dhpcommentary16","dhpcommentary17","dhpcommentary18","dhpcommentary19","dhpcommentary20","dhpcommentary21","dhpcommentary22","dhpcommentary23","dhpcommentary24"],"《法句经》注释故事":["dhpcommentary01","dhpcommentary02","dhpcommentary03","dhpcommentary04","dhpcommentary05","dhpcommentary06","dhpcommentary07","dhpcommentary08","dhpcommentary09","dhpcommentary10","dhpcommentary11","dhpcommentary12","dhpcommentary13","dhpcommentary14","dhpcommentary15","dhpcommentary16","dhpcommentary17","dhpcommentary18","dhpcommentary19","dhpcommentary20","dhpcommentary21","dhpcommentary22","dhpcommentary23","dhpcommentary24"],"无量寿经":"chinkung","《无量寿经》":"chinkung","阿弥陀经":"chinkung","《阿弥陀经》":"chinkung","观无量寿经":"chinkung","《观无量寿经》":"chinkung","普贤行愿品":"puxian","《普贤行愿品》":"puxian","心经":"xinjing","《心经》":"xinjing","金刚经":"jingangjing","《金刚经》":"jingangjing","法华经":"fahuajing","《法华经》":"fahuajing","地藏经":"dizangjing","《地藏经》":"dizangjing","药师经":"yaoshijing","《药师经》":"yaoshijing","楞严经":"lengyanjing","《楞严经》":"lengyanjing","华严经":"huayanjing","《华严经》":"huayanjing","六祖坛经":"tanjing","《六祖坛经》":"tanjing","维摩诘经":"weimojie","《维摩诘经》":"weimojie","盂兰盆经":"yulanpen","《盂兰盆经》":"yulanpen","法句经":"fajujing","《法句经》":"fajujing","念处经":"nianchujing","《念处经》":"nianchujing","慈经":"cijing","《慈经》":"cijing","吉祥经":"jixiangjing","《吉祥经》":"jixiangjing","善生经":"shanshengjing","《善生经》":"shanshengjing","安般念经":"anban","《安般念经》":"anban","卡拉玛经":"kalama","《卡拉玛经》":"kalama","宝经":"baojing","《宝经》":"baojing","败亡经":"baiwang","《败亡经》":"baiwang","贱民经":"jianmin","《贱民经》":"jianmin","转法轮经":"zhuanfalun","《转法轮经》":"zhuanfalun","无我相经":"wuwxiang","《无我相经》":"wuwxiang","燃经":"ranjing","《燃经》":"ranjing","大般涅槃经":"daban","《大般涅槃经》":"daban","沙门果经":"shamenguo","《沙门果经》":"shamenguo","梵网经":"fanwang","《梵网经》":"fanwang","坚固经":"jiangu","《坚固经》":"jiangu","三明经":"sanming","《三明经》":"sanming","布吒婆楼经":"buzhapolou","《布吒婆楼经》":"buzhapolou","须婆经":"xupo","《须婆经》":"xupo","摩诃梨经":"mohali","《摩诃梨经》":"mohali","阇利经":"sheli","《阇利经》":"sheli","师子吼大经":"shizihou","《师子吼大经》":"shizihou","迦叶师子吼经":"jiayeshi","《迦叶师子吼经》":"jiayeshi","优昙婆罗师子吼经":"youtan","《优昙婆罗师子吼经》":"youtan","转轮圣王师子吼经":"zhuanlun","《转轮圣王师子吼经》":"zhuanlun","起世因本经":"qishi","《起世因本经》":"qishi","自欢喜经":"zihuanxi","《自欢喜经》":"zihuanxi","清净经":"qingjing","《清净经》":"qingjing","三十二相经":"sanshier","《三十二相经》":"sanshier","阿吒曩胝经":"azha","《阿吒曩胝经》":"azha","结集经":"jieji","《结集经》":"jieji","十上经":"shishang","《十上经》":"shishang","根本法门经":"genben","《根本法门经》":"genben","一切漏经":"yiqielou","《一切漏经》":"yiqielou","法嗣经":"fasi","《法嗣经》":"fasi","怖骇经":"buhai","《怖骇经》":"buhai","林野经":"linye","《林野经》":"linye","蜜丸经":"miwan","《蜜丸经》":"miwan","双想经":"shuangxiang","《双想经》":"shuangxiang","想息止经":"xiangxi","《想息止经》":"xiangxi","锯喻经":"juyu","《锯喻经》":"juyu","蛇喻经":"sheyujing","《蛇喻经》":"sheyujing","蚁丘经":"yiqiu","《蚁丘经》":"yiqiu","传车经":"chuanche","《传车经》":"chuanche","撒饵经":"saer","《撒饵经》":"saer","圣求经":"shengqiu","《圣求经》":"shengqiu","婆须罗经":"posuluo","《婆须罗经》":"posuluo","象迹喻小经":"xiangji","《象迹喻小经》":"xiangji","象迹喻大经":"daxiangji","《象迹喻大经》":"daxiangji","心材喻大经":"xincai","《心材喻大经》":"xincai","心材喻小经":"xiaoxincai","《心材喻小经》":"xiaoxincai","牛角林小经":"niujiao","《牛角林小经》":"niujiao","牛角林大经":"daniujiao","《牛角林大经》":"daniujiao","牧牛者大经":"muniu","《牧牛者大经》":"muniu","牧牛者小经":"xiaomuniu","《牧牛者小经》":"xiaomuniu","萨遮迦小经":"sazhe","《萨遮迦小经》":"sazhe","萨遮迦大经":"dasazhe","《萨遮迦大经》":"dasazhe","有明小经":"youming","《有明小经》":"youming","有明大经":"dayouming","《有明大经》":"dayouming","苦蕴小经":"kuyun","《苦蕴小经》":"kuyun","苦蕴大经":"dakuyun","《苦蕴大经》":"dakuyun","思量经":"siliang","《思量经》":"siliang","心荒经":"xinhuang","《心荒经》":"xinhuang","摩偷罗经":"motouluo","《摩偷罗经》":"motouluo","菩提王子经":"putiwangzi","《菩提王子经》":"putiwangzi","央掘摩罗经":"yangjue","《央掘摩罗经》":"yangjue","爱生经":"aisheng","《爱生经》":"aisheng","多受经":"duoshou","《多受经》":"duoshou","无戏论经":"wuxilun","《无戏论经》":"wuxilun","教诫罗睺罗经":"luohouluo","《教诫罗睺罗经》":"luohouluo","教诫罗睺罗大经":"daluohou","《教诫罗睺罗大经》":"daluohou","摩罗迦小经":"moluojia","《摩罗迦小经》":"moluojia","摩罗迦大经":"damoluojia","《摩罗迦大经》":"damoluojia","薄陀利经":"batuoli","《薄陀利经》":"batuoli","鹌鹑喻经":"anchun","《鹌鹑喻经》":"anchun","商伽经":"shangjia","《商伽经》":"shangjia","箭毛经":"jianmao","《箭毛经》":"jianmao","陀然经":"tuoran","《陀然经》":"tuoran","婆悉吒经":"poxizha","《婆悉吒经》":"poxizha","伤歌逻经":"shanggeluo","《伤歌逻经》":"shanggeluo","天臂经":"tianbi","《天臂经》":"tianbi","五三经":"wusan","《五三经》":"wusan","金提经":"jinti","《金提经》":"jinti","娑摩伽经":"suomojia","《娑摩伽经》":"suomojia","善宿经":"shansu","《善宿经》":"shansu","不动利益经":"budong","《不动利益经》":"budong","算数师目犍连经":"suanshu","《算数师目犍连经》":"suanshu","瞿默目犍连经":"qumo","《瞿默目犍连经》":"qumo","满月大经":"manyue","《满月大经》":"manyue","master shandao":"shandao","shandao":"shandao","master ouyi":"ouyi","ouyi":"ouyi","master huiyuan":"huiyuan","huiyuan":"huiyuan","master tanluan":"tanluan","tanluan":"tanluan","master daochuo":"daochuo","daochuo":"daochuo","master lianchi":"lianchi","lianchi":"lianchi","master yanshou":"yanshou","yanshou":"yanshou","master fazhao":"fazhao","fazhao":"fazhao","bodhidharma and shaolin":"bodhidharma","master yinguang":"yinguang","yinguang":"yinguang","master xing'an":"xingan","xing'an":"xingan","master chewu":"chewu","chewu":"chewu","honen":"honen","shinran":"shinran","master hongyi":"hongyi","hongyi":"hongyi","master xuyun":"xuyun","xuyun":"xuyun","master taixu":"taixu","taixu":"taixu","master yinshun":"yinshun","yinshun":"yinshun","master sheng yen":"shengyen","sheng yen":"shengyen","master hsing yun":"hsingyun","hsing yun":"hsingyun","master cheng yen":"chengyen","cheng yen":"chengyen","nagarjuna":"nagarjuna","vasubandhu":"vasubandhu","asanga":"asanga","shantideva":"shantideva","dogen":"dogen","je tsongkhapa":"tsongkhapa","tsongkhapa":"tsongkhapa","milarepa":"milarepa","padmasambhava":"padmasambhava","ajahn chah":"ajahnchah","mahasi sayadaw":"mahasi","thich nhat hanh":"thichnhathanh","dipa ma":"dipama","infinite life sutra":"wuliangshou","amitabha sutra explained":"amituojing","amitabha sutra":"amituojing","visualization sutra":"guanwuliangshou","mahasthamaprapta perfect penetration":"dashizhi","universal worthy conduct and vows":"puxian","heart sutra":["xinjingfull","xinjing"],"diamond sutra":["jingangfull","jingangjing"],"lotus sutra":["fahuafull","fahuajing"],"earth store sutra":["dizangfull","dizangjing"],"medicine buddha sutra":"yaoshijing","shurangama sutra":["lengyanfull","lengyanjing"],"avatamsaka sutra":"huayanjing","platform sutra":["tanjingfull","tanjing"],"vimalakirti sutra":["weimofull","weimojie"],"ullambana sutra":["yulanpenfull","yulanpen"],"dhammapada":"fajujing","satipatthana sutta":"nianchujing","metta sutta":"cijing","mangala sutta":"jixiangjing","sigalovada sutta":"shanshengjing","anapanasati sutta":"anban","kalama sutta":"kalama","ratana sutta":"baojing","parabhava sutta":"baiwang","vasala sutta":"jianmin","dhammacakkappavattana sutta":"zhuanfalun","anatta-lakkhana sutta":"wuwxiang","fire sermon":"ranjing","mahaparinibbana sutta":"daban","samannaphala sutta":"shamenguo","brahmajala sutta":"fanwang","kevatta sutta":"jiangu","tevijja sutta":"sanming","potthapada sutta":"buzhapolou","subha sutta":"xupo","mahali sutta":"mohali","jaliya sutta":"sheli","mahasihanada sutta":"shizihou","kassapa sihanada sutta":"jiayeshi","udumbarika sihanada sutta":"youtan","cakkavatti sihanada sutta":"zhuanlun","agganna sutta":"qishi","sampasadaniya sutta":"zihuanxi","pasadika sutta":"qingjing","lakkhana sutta":"sanshier","atanatiya sutta":"azha","sangiti sutta":"jieji","dasuttara sutta":"shishang","mulapariyaya sutta":"genben","sabbasava sutta":"yiqielou","dhammadayada sutta":"fasi","bhayabherava sutta":"buhai","vanapattha sutta":"linye","madhupindika sutta":"miwan","dvedhavitakka sutta":"shuangxiang","vitakkasanthana sutta":"xiangxi","kakacupama sutta":"juyu","alagaddupama sutta":"sheyujing","vammika sutta":"yiqiu","rathavinita sutta":"chuanche","nivapa sutta":"saer","ariyapariyesana sutta":"shengqiu","pasura sutta":"posuluo","culahatthipadopama sutta":"xiangji","mahahatthipadopama sutta":"daxiangji","mahasaropama sutta":"xincai","culasaropama sutta":"xiaoxincai","culagosinga sutta":"niujiao","mahagosinga sutta":"daniujiao","mahagopalaka sutta":"muniu","culagopalaka sutta":"xiaomuniu","culasaccaka sutta":"sazhe","mahasaccaka sutta":"dasazhe","culavedalla sutta":"youming","mahavedalla sutta":"dayouming","culadukkhakkhandha sutta":"kuyun","mahadukkhakkhandha sutta":"dakuyun","anumana sutta":"siliang","cetokhila sutta":"xinhuang","madhura sutta":"motouluo","bodhirajakumara sutta":"putiwangzi","angulimala sutta":"yangjue","piyajatika sutta":"aisheng","bahuvedaniya sutta":"duoshou","apannaka sutta":"wuxilun","ambalatthika rahulovada sutta":"luohouluo","maharahulovada sutta":"daluohou","culamalunkya sutta":"moluojia","mahamalunkya sutta":"damoluojia","bhaddali sutta":"batuoli","latukikopama sutta":"anchun","canki sutta":"shangjia","esukari sutta":"jianmao","dhananjani sutta":"tuoran","vasettha sutta":"poxizha","sangarava sutta":"shanggeluo","devadaha sutta":"tianbi","pancattaya sutta":"wusan","kintisutta":"jinti","samagama sutta":"suomojia","sunakkhatta sutta":"shansu","anenjasappaya sutta":"budong","ganakamoggallana sutta":"suanshu","gopakamoggallana sutta":"qumo","mahapunnama sutta":"manyue","chin kung":"chinkung","jing kong":"chinkung","净空法师":"chinkung","净空":"chinkung","faith, vow and practice":"chinkung","examples he taught from":"chinkung","the ten-recitation method":"chinkung","assisting the dying":"chinkung","doubt":"chinkung","the three roots":"chinkung","filial piety in daily life":"chinkung","cause and effect":"chinkung","how to recite":"chinkung","the seven-day retreat （佛七）":"chinkung","dedication of merit":"chinkung","his teachers":"chinkung","questions and answers":"chinkung","mahasthamaprapta":["dashizhifull","dashizhi"],"how to listen to sutra lectures":"chinkung","chin kung (jing kong / 淨空 / 净空)":"chinkung","nagarjuna — patriarch: emptiness and the easy path":"nagarjuna","samantabhadra":["puxianfull","puxian"],"medicine buddha":["yaoshifull","yaoshijing"],"ksitigarbha + earth sutra":["dizangfull","dizangjing"],"bodhidharma":"shaolin2","bodhidharma / shaolin":"shaolin2","larger sukhavativyuha sutra (larger sutra of infinite life)":["wuliangfull","wuliangshou"],"larger sukhavativyuha sutra":["wuliangfull","wuliangshou"],"smaller sukhavativyuha sutra (amitabha sutra)":["amituofull","amituojing"],"smaller sukhavativyuha sutra / amitabha sutra":["amituofull","amituojing"],"contemplation sutra (amitayurdhyana sutra)":["guanfull","guanwuliangshou"],"contemplation sutra":["guanfull","guanwuliangshou"],"lotus sutra, chapter 25 — avalokiteshvara":"fahuajing","lotus sutra ch. 25 — avalokiteshvara":"fahuajing","lotus sutra (full)":["fahuafull","fahuajing"],"ksitigarbha sutra (earth store sutra)":["dizangfull","dizangjing"],"avatamsaka sutra + sudhana":"huayanjing","karaniya metta sutta":"cijing","fire sermon (adittapariyaya)":"ranjing","maha-parinibbana sutta — last days":"daban","brahmajala sutta — net of views":"fanwang","samannaphala sutta — fruits of the life":"shamenguo","mahasihanada sutta — great lion's roar":"shizihou","agganna sutta dn 27 — detailed long page":"qishi","majjhima nikaya — simile of the saw":"juyu","dependent origination — 12 links (detailed long page)":"yuanqi","four noble truths":"sizhendi","eightfold path — 8 factors in detail (detailed long page)":"badao","generosity — dana (detailed long page)":"liudu","five precepts":"wujie","ten good / ten bad deeds":"shishan","four brahma-viharas":"cijing","six paramitas":"liudu","emptiness":"kongxing","vow (aspiration)":"amitabha","practice — nianfo":"dashizhi","48 vows — full list, 18th highlighted":["amitabha","wuliangshou"],"sukhavati — the pure land":"sukhavati","three grades of rebirth":["guanwuliangshou","sukhavati"],"dedicating merit":"puxian","mindfulness in daily life":["nianchujing","anban"],"death and dying":"zhongyin","filial piety":"dizangjing","repentance (earth sutra)":"dizangjing","helping the dead for 49 days":["dizangjing","zhongyin"],"helping the living":"dizangjing","earth teaching — be like earth":"dizangjing","four foundations of mindfulness — mn 10 in detail (detailed long page)":"nianchujing","four immeasurables — brahmavihara in detail (detailed long page)":"cijing","emptiness — nagarjuna and the heart sutra in detail (detailed long page)":"kongxing","dhammapada 122 — the good you do, little by little":"fajujing","dhammapada 76 — the wisdom to listen":"fajujing","mindfulness — the four establishments (satipatthana)":"nianchujing","breath mindfulness (anapanasati) — sixteen steps":"anban","loving-kindness (metta) — the metta sutta":"cijing","compassion, altruistic joy, equanimity":"cijing","recollection of the buddha (buddhanussati)":"dashizhi","who is amitabha buddha?":"amitabha","sukhavati — the pure land itself":["sukhavati","sukhavati2"],"the 18th vow · the primal vow":["shiba-yuan","amitabha","wuliangshou"],"faith · vow · practice — the three essentials":["xinyuanxing","amitabha","shiba-yuan"],"why the pure land is for ordinary people":["weihejingtu","amitabha","sukhavati"],"formless attainments":"wuse","40 meditation subjects":"yechu","meditation subjects":"yechu","满月小经":"xiaomanyue","《满月小经》":"xiaomanyue","善人经":"shanren","《善人经》":"shanren","应习不应习经":"yingxi","《应习不应习经》":"yingxi","多界经":"duojie","《多界经》":"duojie","仙吞经":"xiantun","《仙吞经》":"xiantun","大四十经":"dasishi","《大四十经》":"dasishi","身行念经":"shenxingnian","《身行念经》":"shenxingnian","行生经":"xingsheng","《行生经》":"xingsheng","空小经":"kongxiao","《空小经》":"kongxiao","空大经":"kongda","《空大经》":"kongda","希有未曾有经":"xiyou","《希有未曾有经》":"xiyou","薄拘罗经":"baojuluo","《薄拘罗经》":"baojuluo","调御地经":"diaoyu","《调御地经》":"diaoyu","浮弥经":"fumi","《浮弥经》":"fumi","阿那律经":"analiu","《阿那律经》":"analiu","随烦恼经":"suifannao","《随烦恼经》":"suifannao","愚贤经":"yuxian","《愚贤经》":"yuxian","天使经":"tianshi","《天使经》":"tianshi","一夜贤者经":"yiye","《一夜贤者经》":"yiye","阿难一夜贤者经":"ananyiye","《阿难一夜贤者经》":"ananyiye","摩诃迦旃延一夜贤者经":"jiazhanyan","《摩诃迦旃延一夜贤者经》":"jiazhanyan","卢夷强耆一夜贤者经":"luyi","《卢夷强耆一夜贤者经》":"luyi","业分别小经":"yexiao","《业分别小经》":"yexiao","业分别大经":"yeda","《业分别大经》":"yeda","六处分别经":"liuchu","《六处分别经》":"liuchu","总说分别经":"zongshuo","《总说分别经》":"zongshuo","无诤分别经":"wuzheng","《无诤分别经》":"wuzheng","界分别经":"jie","《界分别经》":"jie","谛分别经":"difenbie","《谛分别经》":"difenbie","施分别经":"shifenbie","《施分别经》":"shifenbie","教给孤独经":"jigudu","《教给孤独经》":"jigudu","教阐陀经":"jiaochan","《教阐陀经》":"jiaochan","教富楼那经":"fulouna","《教富楼那经》":"fulouna","教难陀迦经":"nantuojia","《教难陀迦经》":"nantuojia","教诫罗睺罗小经":"xiaoluohou","《教诫罗睺罗小经》":"xiaoluohou","六六经":"liuliu","《六六经》":"liuliu","六处大经":"liuchuda","《六处大经》":"liuchuda","频头城经":"pintou","《频头城经》":"pintou","团食清净经":"tuanshi","《团食清净经》":"tuanshi","根修习经":"genxiuxi","《根修习经》":"genxiuxi","阿弥陀佛":"amitabha","《阿弥陀佛》":"amitabha","极乐世界":"sukhavati","《极乐世界》":"sukhavati","佛陀的一生":"fosheng","《佛陀的一生》":"fosheng","初学佛法：如何开始":"chuxue","《初学佛法：如何开始》":"chuxue","佛教基础":"jichu","《佛教基础》":"jichu","四圣谛":"sizhendi","《四圣谛》":"sizhendi","八正道":"badao","《八正道》":"badao","缘起":"yuanqi","《缘起》":"yuanqi","六波罗蜜":"liudu","《六波罗蜜》":"liudu","佛教宇宙观":"yuzhou","《佛教宇宙观》":"yuzhou","六道轮回":"liudao","《六道轮回》":"liudao","地狱":"diyu","《地狱》":"diyu","三十二相八十种好":"xianghao","《三十二相八十种好》":"xianghao","佛教宗派":"zongpai","《佛教宗派》":"zongpai","中阴":"zhongyin","《中阴》":"zhongyin","修行阶段":"jieduan","《修行阶段》":"jieduan","神通":"shentong","《神通》":"shentong","本生故事":"bensheng","《本生故事》":"bensheng","佛教词汇":"shuyu","《佛教词汇》":"shuyu","无色界定":"wuse","《无色界定》":"wuse","四十业处":"yechu","《四十业处》":"yechu","阿毗达磨":"apidamo","《阿毗达磨》":"apidamo","空性":"kongxing","《空性》":"kongxing","菩提达摩与少林深入讲解":"shaolin2","《菩提达摩与少林深入讲解》":"shaolin2","十善业":"shishan","《十善业》":"shishan","五戒深入讲解":"wujie","《五戒深入讲解》":"wujie","义品":"atthaka","《义品》":"atthaka","彼岸道品":"parayana","《彼岸道品》":"parayana","弥勒菩萨":"mile","《弥勒菩萨》":"mile","culapunnama sutta":"xiaomanyue","sappurisa sutta":"shanren","sevitabbasevitabba sutta":"yingxi","bahudhatuka sutta":"duojie","isigili sutta":"xiantun","mahacattarisaka sutta":"dasishi","kayagatasati sutta":"shenxingnian","sankharupapatti sutta":"xingsheng","culasunnata sutta":"kongxiao","mahasunnata sutta":"kongda","acchariya-abbhuta sutta":"xiyou","bakula sutta":"baojuluo","dantabhumi sutta":"diaoyu","bhumija sutta":"fumi","anuruddha sutta":"analiu","upakkilesa sutta":"suifannao","balapandita sutta":"yuxian","devaduta sutta":"tianshi","bhaddekaratta sutta":"yiye","ananda bhaddekaratta sutta":"ananyiye","mahakaccana bhaddekaratta sutta":"jiazhanyan","lomasakangiya bhaddekaratta sutta":"luyi","cula-kammavibhanga sutta":"yexiao","maha-kammavibhanga sutta":"yeda","salayatana-vibhanga sutta":"liuchu","uddesa-vibhanga sutta":"zongshuo","arana-vibhanga sutta":"wuzheng","dhatu-vibhanga sutta":"jie","saccavibhanga sutta":"difenbie","dakkhinavibhanga sutta":"shifenbie","anathapindikovada sutta":"jigudu","channovada sutta":"jiaochan","punnovada sutta":"fulouna","nandakovada sutta":"nantuojia","cula-rahulovada sutta":"xiaoluohou","chachakka sutta":"liuliu","mahasalayatanika sutta":"liuchuda","nagaravindeyya sutta":"pintou","pindapataparisuddhi sutta":"tuanshi","indriyabhavana sutta":"genxiuxi","amitabha buddha":"amitabha","sukhavati, the pure land":"sukhavati","the life of the buddha":"fosheng","buddhism for beginners":"chuxue","foundations of buddhism":"jichu","the four noble truths":"sizhendi","the noble eightfold path":"badao","dependent origination":"yuanqi","the six perfections":"liudu","buddhist cosmology":"yuzhou","the six realms of rebirth":"liudao","the hells in buddhist teaching":"diyu","the 32 marks and 80 minor marks of a buddha":"xianghao","schools and traditions of buddhism":"zongpai","bardo":"zhongyin","stages of awakening":"jieduan","spiritual powers (abhijna)":"shentong","stories of the buddha's past lives (jataka)":"bensheng","apannaka":"jataka01","vannupatha":"jataka01","serivanija":"jataka01","cullaka-setthi":"jataka01","tandulanali":"jataka01","devadhamma":"jataka01","katthahari":"jataka01","gamani":"jataka01","makhadeva":"jataka01","sukhavihari":"jataka01","lakkhana":"jataka02","nigrodhamiga":"jataka02","kandina":"jataka02","vatamiga":"jataka02","kharadiya":"jataka02","tipallattha-miga":"jataka02","maluta":"jataka02","matakabhatta":"jataka02","ayacitabhatta":"jataka02","nalapana":"jataka02","kurunga":"jataka03","kukkura":"jataka03","bhojajaniya":"jataka03","ajanna":"jataka03","tittha":"jataka03","mahilamukha":"jataka03","abhinha":"jataka03","nandivisala":"jataka03","kanha":"jataka03","munika":"jataka03","asatamanta":"jataka07","andabhuta":"jataka07","takka":"jataka07","durajana":"jataka07","anabhirati":"jataka07","mudulakkhana":"jataka07","ucchanga":"jataka07","saketa":"jataka07","visavanta":"jataka07","kuddala":"jataka07","jataka tales":"bensheng","parosata":"jataka11","pannika":"jataka11","veri":"jataka11","mittavinda":"jataka11","dubbalakattha":"jataka11","udancani":"jataka11","salittaka":"jataka11","bahiya":"jataka11","kundakapuva":"jataka11","sabbasamharaka-panha":"jataka11","godha":"jataka15","sigala":"jataka15","virocana":"jataka15","nanguttha":"jataka15","radha":"jataka15","kaka":"jataka15","puppharatta":"jataka15","ekapanna":"jataka15","sanjiva":"jataka15","upahana":"jataka24","vina-thuna":"jataka24","vikannaka":"jataka24","asitabhu":"jataka24","vaccha-nakha":"jataka24","baka":"jataka24","ekapada":"jataka24","harita-mata":"jataka24","mahapingala":"jataka24","migalopa":"jataka39","sirikalakanni":"jataka39","kukkuta":"jataka39","dhammaddhaja":"jataka39","nandiyamiga":"jataka39","kharaputta":"jataka39","suci":"jataka39","tundila":"jataka39","suvannakakkata":"jataka39","mayhaka":"jataka39","susima":"jataka42","kotisimbali":"jataka42","dhumakari":"jataka42","jagara":"jataka42","kummasapinda":"jataka42","parantapa":"jataka42","kaccani":"jataka42","atthasadda":"jataka42","sulasa":"jataka42","sumangala":"jataka42","gangamala":"jataka43","cetiya":"jataka43","indriya":"jataka43","aditta":"jataka43","atthana":"jataka43","dipi":"jataka43","gijjha":"jataka43","kosambi":"jataka43","mahasuka":"jataka43","cullasuka":"jataka43","catu-posathika":"jataka45","sankha":"jataka45","culla-bodhi":"jataka45","kanhadipayana":"jataka45","nigrodha":"jataka45","takkala":"jataka45","maha-dhamma-pala":"jataka45","matta-kundali":"jataka45","bilari-kosiya":"jataka45","cakka-vaka":"jataka46","bhuri-panha":"jataka46","maha-mangala":"jataka46","ghata":"jataka46","mati-posaka":"jataka46","junha":"jataka46","dhamma":"jataka46","udaya":"jataka46","paniya":"jataka46","yuvanjaya":"jataka46","dasaratha":"jataka47","samvara":"jataka47","supparaka":"jataka47","culla-kunala":"jataka47","bhadda-sala":"jataka47","samudda-vanija":"jataka47","kama":"jataka47","janasandha":"jataka47","maha-kanha":"jataka47","kosiya":"jataka47","buddhist glossary":"shuyu","the formless attainments":"wuse","the 40 meditation subjects":"yechu","abhidharma explained":"apidamo","abhidharma":"apidamo","sunyata":"kongxing","bodhidharma and shaolin in depth":"shaolin2","the ten good deeds":"shishan","the five precepts in depth":"wujie","the five precepts":"wujie","atthaka vagga explained":"atthaka","atthaka vagga":"atthaka","parayana vagga explained":"parayana","parayana vagga":"parayana","maitreya":["milefull","mile"],"the sure bet":"jataka01","holding to the truth":"jataka01","稳妥之路本生":"jataka01","the sandy path":"jataka01","沙路寻水本生":"jataka01","the seriva merchant":"jataka01","舍利商人本生":"jataka01","the little banker":"jataka01","小富翁本生":"jataka01","the measure of rice":"jataka01","量米本生":"jataka01","the divine law":"jataka01","天法本生":"jataka01","the wood-gatherer woman":"jataka01","拾柴女本生":"jataka01","伽摩尼本生":"jataka01","king makhadeva":"jataka01","摩诃提婆王本生":"jataka01","living happily":"jataka01","安乐住本生":"jataka01","lakkhana the deer":"jataka02","拉克哈那鹿本生":"jataka02","the banyan deer":"jataka02","榕树鹿本生":"jataka02","kandina the deer":"jataka02","坎迪那鹿本生":"jataka02","the wind deer":"jataka02","风鹿本生":"jataka02","kharadiya the deer":"jataka02","卡拉迪亚鹿本生":"jataka02","the three-leaf deer":"jataka02","三叶鹿本生":"jataka02","the wind":"jataka02","the funeral feast":"jataka02","祭祀山羊本生":"jataka02","the vowed feast":"jataka02","许愿祭祀本生":"jataka02","drinking through a reed":"jataka02","芦苇饮水本生":"jataka02","the antelope":"jataka03","羚羊本生":"jataka03","the dog":"jataka03","the trained horse":"jataka03","驯马本生":"jataka03","the thoroughbred horse":"jataka03","良马本生":"jataka03","the ford":"jataka03","渡口本生":"jataka03","mahilamukha the elephant":"jataka03","摩希拉穆卡象本生":"jataka03","constant affection":"jataka03","常亲近本生":"jataka03","nandivisala the bull":"jataka03","欢喜广大牛本生":"jataka03","kanha the black bull":"jataka03","黑牛本生":"jataka03","munika the pig":"jataka03","穆尼卡猪本生":"jataka03","kulavaka":"jataka04","the bird's nest":"jataka04","magha":"jataka04","鸟巢本生":"jataka04","nacca":"jataka04","the dancing":"jataka04","舞者本生":"jataka04","sammodamana":"jataka04","rejoicing together":"jataka04","同喜鹌鹑本生":"jataka04","the fish":"jataka04","the quail chick":"jataka04","鹌鹑雏本生":"jataka04","sakuna":"jataka04","the bird":"jataka04","the partridge":"jataka04","the crane":"jataka04","nanda":"jataka04","难陀本生":"jataka04","khadirangara":"jataka04","the acacia charcoal":"jataka04","金合欢炭本生":"jataka04","losaka":"jataka05","losaka the unlucky":"jataka05","洛萨卡本生":"jataka05","the pigeon":"jataka05","veluka":"jataka05","吠卢卡本生":"jataka05","makasa":"jataka05","the mosquito":"jataka05","蚊子本生":"jataka05","rohini":"jataka05","rohini the slave girl":"jataka05","罗希尼本生":"jataka05","aramadusaka":"jataka05","the garden spoiler":"jataka05","毁园猴本生":"jataka05","varuni":"jataka05","the wine":"jataka05","vedabbha":"jataka05","the vedabbha spell":"jataka05","吠陀咒本生":"jataka05","nakkhatta":"jataka05","the stars":"jataka05","星宿本生":"jataka05","the foolish king":"jataka05","愚王本生":"jataka05","mahasilava":"jataka06","the great virtuous king":"jataka06","大戒王本生":"jataka06","cula-janaka":"jataka06","little janaka":"jataka06","小阇那迦本生":"jataka06","punnapati":"jataka06","满钵本生":"jataka06","phala":"jataka06","the fruit":"jataka06","果实本生":"jataka06","pancavudha":"jataka06","the prince of five weapons":"jataka06","五武器王子本生":"jataka06","kancanakkhandha":"jataka06","the golden block":"jataka06","金块本生":"jataka06","vanarinda":"jataka06","the monkey king":"jataka06","tayodhamma":"jataka06","the three qualities":"jataka06","三法本生":"jataka06","bherivada":"jataka06","beating the drum":"jataka06","击鼓本生":"jataka06","samkhadhamana":"jataka06","blowing the conch":"jataka06","吹螺本生":"jataka06","the bad spell":"jataka07","阿萨塔曼塔本生":"jataka07","the egg-born":"jataka07","卵生本生":"jataka07","the takka ascetic":"jataka07","塔卡本生":"jataka07","hard to know":"jataka07","难知本生":"jataka07","discontent":"jataka07","不满本生":"jataka07","soft marks":"jataka07","柔相本生":"jataka07","the lap":"jataka07","怀抱本生":"jataka07","萨凯塔本生":"jataka07","the poisonous":"jataka07","the spade":"jataka07","锄头本生":"jataka07","varana":"jataka08","瓦拉纳本生":"jataka08","silavanaga":"jataka08","the virtuous elephant":"jataka08","有戒象本生":"jataka08","saccamkira":"jataka08","萨恰姆基拉本生":"jataka08","rukkhadhamma":"jataka08","the law of trees":"jataka08","树法本生":"jataka08","the fish (second)":"jataka08","鱼二本生":"jataka08","asamkiya":"jataka08","the fearless":"jataka08","无畏本生":"jataka08","mahasupina":"jataka08","the great dream":"jataka08","大梦本生":"jataka08","illisa":"jataka08","illisa the miser":"jataka08","伊利萨吝啬者本生":"jataka08","kharassara":"jataka08","卡拉萨拉本生":"jataka08","bhimasena":"jataka08","怖军本生":"jataka08","surapana":"jataka09","drinking liquor":"jataka09","饮酒本生":"jataka09","米塔文达本生":"jataka09","kalakanni":"jataka09","kalakanni the unlucky":"jataka09","卡拉坎尼本生":"jataka09","atthassadvara":"jataka09","the door to profit":"jataka09","利益之门本生":"jataka09","kimpakka":"jataka09","the kimpakka fruit":"jataka09","金帕卡果本生":"jataka09","mamgala":"jataka09","the auspicious":"jataka09","mangala":"jataka09","吉祥本生":"jataka09","sarambha":"jataka09","sarambha the bull":"jataka09","萨兰巴牛本生":"jataka09","kuhaka":"jataka09","the cheat":"jataka09","骗子本生":"jataka09","akatannu":"jataka09","the ungrateful":"jataka09","忘恩者本生":"jataka09","litta":"jataka10","利塔本生":"jataka10","mahasara":"jataka10","the great essence":"jataka10","大精华本生":"jataka10","vissasabhojana":"jataka10","the trusting meal":"jataka10","信任之食本生":"jataka10","lomahamsa":"jataka10","hair-raising austerity":"jataka10","毛竖苦行本生":"jataka10","mahasudassana":"jataka10","king mahasudassana":"jataka10","大善见王本生":"jataka10","telapatta":"jataka10","the bowl of oil":"jataka10","油钵本生":"jataka10","namasiddhi":"jataka10","success of a name":"jataka10","名成本生":"jataka10","kutavanija":"jataka10","the cheating merchant":"jataka10","奸商本生":"jataka10","parosahassa":"jataka10","more than a thousand":"jataka10","逾千本生":"jataka10","asatarupa":"jataka10","阿萨塔鲁帕本生":"jataka10","more than a hundred":"jataka11","逾百本生":"jataka11","the greengrocer":"jataka11","菜贩本生":"jataka11","the enemy":"jataka11","仇敌本生":"jataka11","mittavinda (second)":"jataka11","米塔文达二本生":"jataka11","the weak wood":"jataka11","弱木本生":"jataka11","the bucket":"jataka11","水桶本生":"jataka11","the sling-stone thrower":"jataka11","投石者本生":"jataka11","巴希亚本生":"jataka11","the rice-cake":"jataka11","米糕本生":"jataka11","the all-embracing question":"jataka11","总摄问本生":"jataka11","gadrabha-panha":"jataka12","the donkey question":"jataka12","驴问本生":"jataka12","amaradevi-panha":"jataka12","amara's questions":"jataka12","阿摩罗女问本生":"jataka12","the jackal":"jataka12","mitacinti":"jataka12","mitacinti the fish":"jataka12","米塔钦蒂鱼本生":"jataka12","anusasika":"jataka12","the adviser bird":"jataka12","劝诫鸟本生":"jataka12","dubbaca":"jataka12","the disobedient":"jataka12","难教者本生":"jataka12","the partridge (second)":"jataka12","鹧鸪二本生":"jataka12","the quail (second)":"jataka12","鹌鹑二本生":"jataka12","akalaravi":"jataka12","crowing at the wrong time":"jataka12","非时啼本生":"jataka12","bandhanamokkha":"jataka12","release from bondage":"jataka12","解缚本生":"jataka12","kusanali":"jataka13","库萨纳利本生":"jataka13","the foolish (second)":"jataka13","愚者二本生":"jataka13","nangalisa":"jataka13","the ploughshare":"jataka13","犁铧本生":"jataka13","the mango":"jataka13","芒果本生":"jataka13","katahaka":"jataka13","卡塔哈卡本生":"jataka13","asilakkhana":"jataka13","marks of a sword":"jataka13","剑相本生":"jataka13","kalanduka":"jataka13","卡兰杜卡本生":"jataka13","bilara":"jataka13","the cat":"jataka13","aggika":"jataka13","阿耆卡本生":"jataka13","kosiya the owl":"jataka13","科西亚猫头鹰本生":"jataka13","asampadana":"jataka14","not giving":"jataka14","不施本生":"jataka14","pancagaru":"jataka14","five teachers":"jataka14","五师本生":"jataka14","ghatasana":"jataka14","ghatasana the bird":"jataka14","伽塔萨那鸟本生":"jataka14","jhanasodhana":"jataka14","purifying meditation":"jataka14","净禅本生":"jataka14","candabha":"jataka14","旃达巴本生":"jataka14","suvannahamsa":"jataka14","the golden goose":"jataka14","金鹅本生":"jataka14","babbu":"jataka14","babbu the cat":"jataka14","巴布猫本生":"jataka14","the iguana":"jataka14","蜥蜴本生":"jataka14","ubhatobhattha":"jataka14","losing both ways":"jataka14","两失本生":"jataka14","the crow":"jataka14","the iguana (second)":"jataka15","蜥蜴二本生":"jataka15","the jackal (second)":"jataka15","豺二本生":"jataka15","毗卢遮那本生":"jataka15","the tail":"jataka15","尾巴本生":"jataka15","radha the parrot":"jataka15","拉达鹦鹉本生":"jataka15","the crow (second)":"jataka15","乌鸦二本生":"jataka15","dyed with flowers":"jataka15","花染本生":"jataka15","the jackal (third)":"jataka15","豺三本生":"jataka15","one leaf":"jataka15","一叶本生":"jataka15","散吉瓦本生":"jataka15","王教诫本生":"jataka16","the jackal (fourth)":"jataka16","豺四本生":"jataka16","sukara":"jataka16","the pig":"jataka16","the snake":"jataka16","gagga":"jataka16","伽伽本生":"jataka16","alinacitta":"jataka16","alinacitta the elephant":"jataka16","阿利纳钦塔象本生":"jataka16","guna":"jataka16","guna the jackal":"jataka16","古纳豺本生":"jataka16","suhanu":"jataka16","苏哈努本生":"jataka16","mora":"jataka16","the peacock":"jataka16","孔雀本生":"jataka16","vinilaka":"jataka16","毗尼拉卡本生":"jataka16","indasamanagotta":"jataka17","因达萨马纳戈塔本生":"jataka17","santhava":"jataka17","intimacy":"jataka17","亲近本生":"jataka17","苏西马本生":"jataka17","the vulture":"jataka17","nakula":"jataka17","the mongoose":"jataka17","upasalha":"jataka17","乌帕萨尔哈本生":"jataka17","samiddhi":"jataka17","萨米迪本生":"jataka17","sakunagghi":"jataka17","the hawk and the quail":"jataka17","鹰与鹌鹑本生":"jataka17","araka":"jataka17","阿拉卡本生":"jataka17","kakantaka":"jataka17","卡坎塔卡本生":"jataka17","kalyana-dhamma":"jataka18","good dhamma":"jataka18","善法本生":"jataka18","daddara the mountain":"jataka18","达达拉山本生":"jataka18","makkata":"jataka18","the monkey":"jataka18","dubhiya-makkata":"jataka18","the treacherous monkey":"jataka18","奸猴本生":"jataka18","adiccupatthana":"jataka18","worshipping the sun":"jataka18","拜日本生":"jataka18","kalaya-mutthi":"jataka18","a handful of peas":"jataka18","一把豌豆本生":"jataka18","tinduka":"jataka18","the tinduka tree":"jataka18","廷杜卡树本生":"jataka18","the tortoise":"jataka18","satadhamma":"jataka18","萨塔达摩本生":"jataka18","duddada":"jataka18","hard to give":"jataka18","难施本生":"jataka18","asadisa":"jataka19","the incomparable":"jataka19","无双本生":"jataka19","samgamavacara":"jataka19","the battle wanderer":"jataka19","战场行者本生":"jataka19","valodaka":"jataka19","瓦洛达卡本生":"jataka19","giridanta":"jataka19","giridanta the horse":"jataka19","吉里丹塔马本生":"jataka19","discontent (second)":"jataka19","不满二本生":"jataka19","dadhi-vahana":"jataka19","the curd carrier":"jataka19","载酪者本生":"jataka19","catumatta":"jataka19","查图马塔本生":"jataka19","sihakotthuka":"jataka19","the lion and the jackal":"jataka19","狮与豺本生":"jataka19","sihacamma":"jataka19","the lion's skin":"jataka19","狮皮本生":"jataka19","silanisamsa":"jataka19","the benefits of virtue":"jataka19","戒德本生":"jataka19","ruhaka":"jataka20","鲁哈卡本生":"jataka20","siri-kalakanni":"jataka20","fortune and misfortune":"jataka20","吉祥与不幸本生":"jataka20","culla-paduma":"jataka20","little paduma":"jataka20","小莲华本生":"jataka20","manicora":"jataka20","the jewel thief":"jataka20","盗宝者本生":"jataka20","pabbatupatthara":"jataka20","at the foot of the mountain":"jataka20","山麓本生":"jataka20","valahassa":"jataka20","the flying horse":"jataka20","飞马本生":"jataka20","friend and foe":"jataka20","radha (second)":"jataka20","拉达二本生":"jataka20","gahapati":"jataka20","the householder":"jataka20","居士本生":"jataka20","sadhusila":"jataka20","good virtue":"jataka20","善戒本生":"jataka20","bandhanagara":"jataka21","the prison house":"jataka21","牢狱本生":"jataka21","keli-sila":"jataka21","playful virtue":"jataka21","戏戒本生":"jataka21","khandha-vatta":"jataka21","the khandha vatta":"jataka21","蕴护本生":"jataka21","viraka":"jataka21","viraka the crow":"jataka21","毗拉卡乌鸦本生":"jataka21","gangeyya":"jataka21","gangeyya the fish":"jataka21","恒河鱼本生":"jataka21","kurunga-miga":"jataka21","the kurunga deer":"jataka21","库伦加鹿本生":"jataka21","assaka":"jataka21","king assaka":"jataka21","阿萨卡王本生":"jataka21","sumsumara":"jataka21","the crocodile":"jataka21","鳄鱼本生":"jataka21","kakkara":"jataka21","卡卡拉本生":"jataka21","kandagalaka":"jataka21","kandagalaka the bird":"jataka21","坎达伽拉卡鸟本生":"jataka21","苏摩达塔本生":"jataka22","ucchittha-bhatta":"jataka22","leftover food":"jataka22","bharu":"jataka22","巴鲁本生":"jataka22","punna-nadi":"jataka22","the full river":"jataka22","满河本生":"jataka22","the tortoise (second)":"jataka22","龟二本生":"jataka22","the fish (third)":"jataka22","鱼三本生":"jataka22","seggu":"jataka22","塞古本生":"jataka22","kuta-vanija":"jataka22","the cheating merchant (second)":"jataka22","奸商二本生":"jataka22","garahita":"jataka22","伽拉希塔本生":"jataka22","the banner of dhamma":"jataka22","kasava":"jataka23","the yellow robe":"jataka23","黄衣本生":"jataka23","cula-nandiya":"jataka23","little nandiya":"jataka23","小难提亚本生":"jataka23","puta-bhatta":"jataka23","the packet of food":"jataka23","包饭本生":"jataka23","kumbhila":"jataka23","the crocodile (kumbhila)":"jataka23","库姆比拉鳄本生":"jataka23","khanti-vannana":"jataka23","in praise of patience":"jataka23","赞忍辱本生":"jataka23","kosiya (second)":"jataka23","科西亚二本生":"jataka23","gutha-pana":"jataka23","drinking dung water":"jataka23","饮粪水本生":"jataka23","kamanita":"jataka23","卡马尼塔本生":"jataka23","palayi":"jataka23","the fugitive":"jataka23","逃亡者本生":"jataka23","dutiya-palayi":"jataka23","the fugitive (second)":"jataka23","逃亡者二本生":"jataka23","the sandal":"jataka24","凉鞋本生":"jataka24","the lute's neck":"jataka24","琴颈本生":"jataka24","毗坎纳卡本生":"jataka24","阿西塔布本生":"jataka24","瓦恰纳卡本生":"jataka24","the crane (second)":"jataka24","苍鹭二本生":"jataka24","saketa (second)":"jataka24","萨凯塔二本生":"jataka24","one foot":"jataka24","一足本生":"jataka24","harita's mother":"jataka24","哈里塔之母本生":"jataka24","摩诃宾伽罗本生":"jataka24","sabbadatha":"jataka25","萨巴达塔本生":"jataka25","sunakha":"jataka25","the dog (sunakha)":"jataka25","苏纳卡狗本生":"jataka25","guttila":"jataka25","guttila the musician":"jataka25","古提拉乐师本生":"jataka25","viticcha":"jataka25","毗提恰本生":"jataka25","mula-pariyaya":"jataka25","the root discourse":"jataka25","根本法门本生":"jataka25","telovada":"jataka25","advice on oil":"jataka25","油教诫本生":"jataka25","padanjali":"jataka25","帕丹贾利本生":"jataka25","kimsukopama":"jataka25","the simile of the kimsuka tree":"jataka25","金舒卡树喻本生":"jataka25","salaka":"jataka25","the ticket":"jataka25","筹签本生":"jataka25","the monkey (kapi)":"jataka25","卡皮猴本生":"jataka25","samkappa":"jataka26","thought":"jataka26","思惟本生":"jataka26","tila-mutthi":"jataka26","a handful of sesame":"jataka26","一把芝麻本生":"jataka26","mani-kantha":"jataka26","the jewel-throated snake":"jataka26","宝颈蛇本生":"jataka26","kundaka-kucchi-sindhava":"jataka26","the sindh horse":"jataka26","信度马本生":"jataka26","suka":"jataka26","the parrot":"jataka26","鹦鹉本生":"jataka26","jarudapana":"jataka26","the old well":"jataka26","旧井本生":"jataka26","gamani-canda":"jataka26","伽摩尼旃达本生":"jataka26","mandhatu":"jataka26","king mandhatu":"jataka26","曼达图王本生":"jataka26","tirita-vaccha":"jataka26","提里塔瓦恰本生":"jataka26","the messenger":"jataka26","paduma":"jataka27","the lotus":"jataka27","莲华本生":"jataka27","mudu-pani":"jataka27","soft-handed":"jataka27","柔手本生":"jataka27","culla-palobhana":"jataka27","little temptation":"jataka27","小诱惑本生":"jataka27","maha-panada":"jataka27","great panada":"jataka27","大帕纳达本生":"jataka27","khurappa":"jataka27","the razor":"jataka27","剃刀本生":"jataka27","vatagga-sindhava":"jataka27","the wind-swift sindh horse":"jataka27","疾风信度马本生":"jataka27","kakkata":"jataka27","the crab":"jataka27","螃蟹本生":"jataka27","arama-dusa":"jataka27","the garden spoiler (second)":"jataka27","毁园者二本生":"jataka27","苏阇多本生":"jataka27","uluka":"jataka27","the owl":"jataka27","猫头鹰本生":"jataka27","udapana-dusaka":"jataka28","spoiling the well":"jataka28","污井者本生":"jataka28","vyaggha":"jataka28","the tiger":"jataka28","老虎本生":"jataka28","the tortoise (third)":"jataka28","龟三本生":"jataka28","lola":"jataka28","the greedy":"jataka28","贪者本生":"jataka28","rucira":"jataka28","rucira the dove and the hawk":"jataka28","美丽鸽本生":"jataka28","kurudhamma":"jataka28","the kuru dhamma — the ten virtues of a king":"jataka28","俱卢法本生":"jataka28","romaka":"jataka28","romaka the pigeon":"jataka28","罗摩鸽本生":"jataka28","mahisa":"jataka28","mahisa the buffalo who bore insults":"jataka28","水牛忍辱本生":"jataka28","satapatta":"jataka28","satapatta the woodpecker":"jataka28","啄木鸟本生":"jataka28","puta-dusaka":"jataka28","the spoiler of the leaf packet":"jataka28","毁叶包本生":"jataka28","abbhantara":"jataka29","abbhantara and the mango":"jataka29","阿槃多罗芒果本生":"jataka29","seyya":"jataka29","seyya — the best":"jataka29","最胜本生":"jataka29","vaddhaki-sukara":"jataka29","the carpenter's pig":"jataka29","木匠猪本生":"jataka29","siri":"jataka29","siri, goddess of fortune":"jataka29","吉祥天女本生":"jataka29","manisukara":"jataka29","manisukara the boar and the jewel":"jataka29","宝猪本生":"jataka29","saluka":"jataka29","saluka the pig":"jataka29","萨卢迦猪本生":"jataka29","labha-garaha":"jataka29","blaming gain":"jataka29","责利本生":"jataka29","macch-uddana":"jataka29","the fish and the leap":"jataka29","鱼跃本生":"jataka29","nana-cchanda":"jataka29","various wishes":"jataka29","种种愿本生":"jataka29","sila-vimamsa":"jataka29","bhadra-ghata":"jataka30","the auspicious pot":"jataka30","吉祥壶本生":"jataka30","supatta":"jataka30","supatta the crow":"jataka30","善翼乌鸦本生":"jataka30","kaya-vicchinda":"jataka30","身断本生":"jataka30","jambu-khadaka":"jataka30","the rose-apple eater":"jataka30","食阎浮果本生":"jataka30","anta":"jataka30","anta the end":"jataka30","终极本生":"jataka30","samudda":"jataka30","the sea — samudda":"jataka30","大海本生":"jataka30","kama-vilapa":"jataka30","lament for desire":"jataka30","欲爱悲叹本生":"jataka30","udumbara":"jataka30","the udumbara fig tree":"jataka30","优昙钵罗树本生":"jataka30","komaya-putta":"jataka30","komaya's son":"jataka30","科摩耶子本生":"jataka30","vaka":"jataka30","vaka the wolf":"jataka30","cullakalinga":"jataka31","little kalinga":"jataka31","小迦陵伽本生":"jataka31","mahaassaroha":"jataka31","the great horseman":"jataka31","大骑手本生":"jataka31","ekaraja":"jataka31","ekaraja the righteous king":"jataka31","一王本生":"jataka31","daddara the naga":"jataka31","达达罗龙本生":"jataka31","试戒行本生":"jataka31","sujata and his father":"jataka31","善生本生":"jataka31","palasa the tree spirit":"jataka31","波罗奢树神本生":"jataka31","javasakuna":"jataka31","the swift bird":"jataka31","速鸟本生":"jataka31","chavaka":"jataka31","chavaka the low-caste":"jataka31","旃陀罗本生":"jataka31","sayha":"jataka31","sayha the minister":"jataka31","萨耶大臣本生":"jataka31","pucimanda":"jataka32","the neem tree":"jataka32","苦楝树本生":"jataka32","kassapamandiya":"jataka32","kassapamandiya the ascetic":"jataka32","迦叶曼提耶本生":"jataka32","khantivadi":"jataka32","khantivadi — the preacher of patience":"jataka32","忍辱仙人本生":"jataka32","lohakumbhi":"jataka32","the iron cauldron of hell":"jataka32","铁锅地狱本生":"jataka32","mamsa":"jataka32","the meat":"jataka32","sasa":"jataka32","sasa the hare who gave himself":"jataka32","舍身兔本生":"jataka32","matarodana":"jataka32","weeping for the dead mother":"jataka32","哭母本生":"jataka32","kanavera":"jataka32","the oleander":"jataka32","夹竹桃本生":"jataka32","succaja":"jataka32","succaja the peacock":"jataka32","善生孔雀本生":"jataka32","kutidusaka":"jataka33","the nest-spoiler":"jataka33","毁巢鸟本生":"jataka33","daddabha":"jataka33","daddabha — the sound of the falling fruit":"jataka33","落果声本生":"jataka33","brahmadatta":"jataka33","brahmadatta the king":"jataka33","梵授王本生":"jataka33","cammasataka":"jataka33","the leather-cutter":"jataka33","皮匠本生":"jataka33","鬣蜥本生":"jataka33","kakkaru":"jataka33","kakkaru the flower":"jataka33","迦迦卢花本生":"jataka33","kakati":"jataka33","kakati the queen and the garuda":"jataka33","迦迦提王后本生":"jataka33","ananusociya":"jataka33","not grieving":"jataka33","不忧本生":"jataka33","kalabahu":"jataka33","kalabahu the minister":"jataka33","黑臂大臣本生":"jataka33","试戒德本生":"jataka33","kokalika":"jataka34","kokalika the slanderer":"jataka34","拘迦利迦本生":"jataka34","rathalatthi":"jataka34","rathalatthi — the chariot stick":"jataka34","车杖本生":"jataka34","鬣蜥智本生":"jataka34","王诫本生":"jataka34","jambuka":"jataka34","jambuka the jackal ascetic":"jataka34","阎浮迦豺本生":"jataka34","brahachatta":"jataka34","大伞本生":"jataka34","pitha":"jataka34","pitha the seat":"jataka34","座位本生":"jataka34","thusa":"jataka34","thusa the husk":"jataka34","baveru":"jataka34","baveru — the peacock in babylon":"jataka34","巴韦鲁孔雀本生":"jataka34","visayha":"jataka34","visayha the merchant":"jataka34","维萨耶商人本生":"jataka34","kandari":"jataka35","kandari the queen":"jataka35","坎达丽王后本生":"jataka35","vanara":"jataka35","vanara the monkey":"jataka35","kuntani":"jataka35","kuntani the crane":"jataka35","ambacora":"jataka35","the mango thief":"jataka35","偷芒果者本生":"jataka35","gajakumbha":"jataka35","gajakumbha the elephant":"jataka35","象壶本生":"jataka35","kesava":"jataka35","kesava the ascetic":"jataka35","凯萨瓦仙人本生":"jataka35","ayakuta":"jataka35","the iron hammer":"jataka35","铁锤本生":"jataka35","aranna":"jataka35","aranna the forest ascetic":"jataka35","林中仙人本生":"jataka35","sandhibheda":"jataka35","breaking friendship":"jataka35","破友本生":"jataka35","devatapanha":"jataka35","questions of the deity":"jataka35","天神问本生":"jataka35","manikundala":"jataka36","manikundala the prince":"jataka36","宝耳环王子本生":"jataka36","sujata the prince":"jataka36","善生王子本生":"jataka36","dhonasakha":"jataka36","多那萨卡本生":"jataka36","uraga the snake and grief":"jataka36","蛇与忧本生":"jataka36","伽塔王子本生":"jataka36","karandiya":"jataka36","karandiya the ascetic":"jataka36","迦兰迪耶本生":"jataka36","latukika":"jataka36","latukika the quail and the elephant":"jataka36","鹌鹑与象本生":"jataka36","culladhammapala":"jataka36","little dhammapala":"jataka36","小护法王子本生":"jataka36","suvannamiga":"jataka36","the golden deer":"jataka36","金鹿本生":"jataka36","sussondi":"jataka36","sussondi the queen":"jataka36","苏松迪王后本生":"jataka36","vannaroha":"jataka37","vannaroha the jackal":"jataka37","美色豺本生":"jataka37","试戒心本生":"jataka37","hiri":"jataka37","hiri — shame and conscience":"jataka37","惭愧本生":"jataka37","khajjopanaka":"jataka37","the firefly":"jataka37","萤火虫本生":"jataka37","ahigundika":"jataka37","the snake-charmer":"jataka37","弄蛇人本生":"jataka37","gumbiya":"jataka37","gumbiya the yaksha":"jataka37","贡比亚夜叉本生":"jataka37","saliya":"jataka37","saliya the rice":"jataka37","萨利耶米本生":"jataka37","tacasara":"jataka37","tacasara the tree":"jataka37","塔查萨罗树本生":"jataka37","mittavinda the ungrateful":"jataka37","忘恩的米塔文达本生":"jataka37","palasa the tree":"jataka37","波罗奢本生":"jataka37","dighitikosala":"jataka38","dighiti of kosala — hatred ceases by love":"jataka38","长寿王本生":"jataka38","migapotaka":"jataka38","the young deer":"jataka38","幼鹿本生":"jataka38","musika":"jataka38","musika the mouse":"jataka38","老鼠本生":"jataka38","culladhanuggaha":"jataka38","little dhanuggaha the archer":"jataka38","小弓箭手本生":"jataka38","kapota the pigeon":"jataka38","avariya":"jataka38","阿瓦里耶本生":"jataka38","setaketu":"jataka38","setaketu the brahmin":"jataka38","白幢婆罗门本生":"jataka38","darimukha":"jataka38","darimukha the prince":"jataka38","达里穆卡王子本生":"jataka38","neru":"jataka38","neru mountain":"jataka38","须弥山本生":"jataka38","asanka":"jataka38","asanka the prince":"jataka38","阿桑迦王子本生":"jataka38","migalopa the vulture":"jataka39","鹿护秃鹫本生":"jataka39","siri and kalakanni — fortune and misfortune":"jataka39","吉祥与不吉祥本生":"jataka39","公鸡本生":"jataka39","dhammaddhaja the banner of dhamma":"jataka39","nandiya the deer":"jataka39","难提耶鹿本生":"jataka39","kharaputta the yaksha":"jataka39","驴子夜叉本生":"jataka39","suci the needle-maker":"jataka39","针匠本生":"jataka39","tundila the pig":"jataka39","通迪拉猪本生":"jataka39","the golden crab":"jataka39","金蟹本生":"jataka39","mayhaka the bird":"jataka39","迈哈迦鸟本生":"jataka39","dhajavihetha":"jataka40","幢害本生":"jataka40","bhisapuppha":"jataka40","the lotus flower":"jataka40","莲花本生":"jataka40","vighasa":"jataka40","vighasa the leftover food":"jataka40","vattaka the quail":"jataka40","鹌鹑本生":"jataka40","kaka the crow":"jataka40","kukku":"jataka40","kukku the dog":"jataka40","manoja":"jataka40","manoja the lion":"jataka40","马诺迦狮本生":"jataka40","sutano":"jataka40","sutano the merchant":"jataka40","苏塔诺商人本生":"jataka40","dabbhapuppha":"jataka40","dabbhapuppha the otter":"jataka40","水獭本生":"jataka40","dasannaka":"jataka41","dasannaka the king":"jataka41","达萨纳迦王本生":"jataka41","sattubhasta":"jataka41","sattubhasta the bag of meal":"jataka41","粮袋本生":"jataka41","atthisena":"jataka41","atthisena the ascetic":"jataka41","骨军仙人本生":"jataka41","kapi the monkey":"jataka41","猴子本生":"jataka41","baka-brahma":"jataka41","baka the brahma who thought himself eternal":"jataka41","梵天婆迦本生":"jataka41","gandhara":"jataka41","gandhara the king":"jataka41","犍陀罗王本生":"jataka41","mahakapi the great monkey king":"jataka41","大猴王本生":"jataka41","kumbhakara":"jataka41","kumbhakara the potter king":"jataka41","陶匠王本生":"jataka41","dalhadhamma":"jataka41","dalhadhamma the king":"jataka41","坚法王本生":"jataka41","somadatta the elephant keeper":"jataka41","苏摩达多本生":"jataka41","susima the prince":"jataka42","苏西摩王子本生":"jataka42","kotisimbali the silk-cotton tree":"jataka42","木棉树本生":"jataka42","dhumakari the fire-worshipper":"jataka42","烟祭者本生":"jataka42","jagara the wakeful":"jataka42","醒觉者本生":"jataka42","kummasapinda — the sour gruel offering":"jataka42","酸粥供养本生":"jataka42","parantapa the king":"jataka42","波兰塔波王本生":"jataka42","kaccani the mother-in-law":"jataka42","迦旃尼婆婆本生":"jataka42","atthasadda — eight sounds":"jataka42","八声本生":"jataka42","sulasa the courtesan":"jataka42","苏拉萨本生":"jataka42","sumangala the gardener":"jataka42","苏芒伽拉园丁本生":"jataka42","gangamala the garland-maker":"jataka43","恒河花鬘本生":"jataka43","cetiya the king who lied":"jataka43","支提王说谎本生":"jataka43","indriya — the senses":"jataka43","aditta — the burning house":"jataka43","火宅本生":"jataka43","atthana — the impossible":"jataka43","不可能之事本生":"jataka43","dipi the leopard":"jataka43","秃鹫智本生":"jataka43","kosambi — the quarrelling monks":"jataka43","憍赏弥僧争本生":"jataka43","mahasuka the great parrot":"jataka43","大鹦鹉本生":"jataka43","cullasuka the little parrot":"jataka43","小鹦鹉本生":"jataka43","harita":"jataka44","harita the ascetic":"jataka44","哈里塔仙人本生":"jataka44","padakusalamanava":"jataka44","padakusalamanava — skilled in footprints":"jataka44","善识足迹青年本生":"jataka44","lomasakassapa":"jataka44","lomasakassapa the ascetic":"jataka44","毛发迦叶本生":"jataka44","cakkavaka":"jataka44","cakkavaka the ruddy goose":"jataka44","赤麻鸭本生":"jataka44","haliddiraga":"jataka44","haliddiraga — fickle as turmeric":"jataka44","姜黄染本生":"jataka44","samugga":"jataka44","samugga the casket":"jataka44","宝匣本生":"jataka44","putimansa":"jataka44","putimansa the jackal":"jataka44","臭肉豺本生":"jataka44","鹧鸪智本生":"jataka44","catu-dvara":"jataka44","the four gates of hell":"jataka44","四门地狱本生":"jataka44","kanha the dark ascetic":"jataka44","黑仙人本生":"jataka44","the four who kept uposatha":"jataka45","四守布萨者本生":"jataka45","sankha the brahmin":"jataka45","商佉婆罗门本生":"jataka45","little bodhi the ascetic":"jataka45","小菩提仙人本生":"jataka45","kanhadipayana the ascetic":"jataka45","黑岛仙人本生":"jataka45","nigrodha the prince":"jataka45","尼拘律王子本生":"jataka45","takkala the young man":"jataka45","塔卡拉青年本生":"jataka45","maha-dhamma-pala — great guardian of dhamma":"jataka45","大护法本生":"jataka45","公鸡智本生":"jataka45","matta-kundali the youth":"jataka45","玛塔昆达利青年本生":"jataka45","bilari-kosiya the miser":"jataka45","猫头鹰守财奴本生":"jataka45","cakka-vaka the geese":"jataka46","轮鸭本生":"jataka46","bhuri-panha — questions of wisdom":"jataka46","智慧问本生":"jataka46","maha-mangala — the great blessings":"jataka46","大吉祥本生":"jataka46","伽塔本生":"jataka46","mati-posaka the elephant who fed his mother":"jataka46","孝象养母本生":"jataka46","junha the prince":"jataka46","月光王子本生":"jataka46","dhamma and adhamma":"jataka46","法与非法本生":"jataka46","udaya the prince":"jataka46","优陀耶王子本生":"jataka46","paniya — the water thief":"jataka46","偷水者本生":"jataka46","yuvanjaya the prince":"jataka46","优万迦耶王子本生":"jataka46","dasaratha the king — rama's father":"jataka47","十车王本生":"jataka47","samvara the prince":"jataka47","三跋罗王子本生":"jataka47","supparaka the blind navigator":"jataka47","苏帕拉迦航海者本生":"jataka47","little kunala the cuckoo":"jataka47","小拘那罗鸟本生":"jataka47","bhadda-sala the sal tree":"jataka47","贤娑罗树本生":"jataka47","the sea merchants":"jataka47","海商本生":"jataka47","kama — desire":"jataka47","欲爱本生":"jataka47","janasandha the king":"jataka47","迦那桑达王本生":"jataka47","maha-kanha the great dark one":"jataka47","大黑仙人本生":"jataka47","kosiya the ascetic":"jataka47","憍尸迦仙人本生":"jataka47","mendaka":"jataka48","mendaka the rich man":"jataka48","门达迦富人本生":"jataka48","maha-paduma":"jataka48","maha-paduma the prince":"jataka48","大莲花王子本生":"jataka48","mittamitta — friend and foe":"jataka48","amba the mango tree":"jataka48","芒果树本生":"jataka48","phandana":"jataka48","phandana the tree":"jataka48","潘达那树本生":"jataka48","javana-hamsa":"jataka48","javana-hamsa the swift swan":"jataka48","速天鹅本生":"jataka48","culla-narada":"jataka48","little narada":"jataka48","小那罗陀本生":"jataka48","duta the messenger":"jataka48","kalinga-bodhi":"jataka48","kalinga-bodhi — worship of the bodhi tree":"jataka48","迦陵伽菩提本生":"jataka48","akitta":"jataka48","akitta the ascetic giver":"jataka48","阿吉塔布施本生":"jataka48","takkariya":"jataka49","takkariya the brahmin":"jataka49","塔卡里耶婆罗门本生":"jataka49","ruru":"jataka49","ruru the golden deer":"jataka49","鲁鲁金鹿本生":"jataka49","sarabha-miga":"jataka49","sarabha the deer":"jataka49","萨拉巴鹿本生":"jataka49","salikedara":"jataka49","salikedara the rice field":"jataka49","稻田本生":"jataka49","canda-kinnara":"jataka49","canda the kinnara":"jataka49","月紧那罗本生":"jataka49","maha-ukkusa":"jataka49","maha-ukkusa the great osprey":"jataka49","大鹗本生":"jataka49","uddalaka":"jataka49","uddalaka the ascetic":"jataka49","优陀罗迦仙人本生":"jataka49","bhisa":"jataka49","bhisa the lotus stalk":"jataka49","莲茎本生":"jataka49","suruci":"jataka49","suruci the king":"jataka49","苏鲁奇王本生":"jataka49","panc-uposatha":"jataka49","the five uposatha keepers":"jataka49","五守布萨本生":"jataka49","maha-mora":"jataka50","maha-mora the great peacock":"jataka50","大孔雀本生":"jataka50","taccha-sukara":"jataka50","taccha-sukara the carpenter's pigs":"jataka50","木匠群猪本生":"jataka50","maha-vanija":"jataka50","maha-vanija the great merchants":"jataka50","大商人本生":"jataka50","sadhina":"jataka50","sadhina the king who visited heaven":"jataka50","萨迪纳王游天本生":"jataka50","dasa-brahmana":"jataka50","the ten brahmins":"jataka50","十婆罗门本生":"jataka50","bhikkha-parampara":"jataka50","bhikkha-parampara — giving in succession":"jataka50","次第布施本生":"jataka50","matanga":"jataka50","matanga the outcaste sage":"jataka50","摩登伽仙人本生":"jataka50","citta-sambhuta":"jataka50","citta-sambhuta the outcaste brothers":"jataka50","奇塔兄弟本生":"jataka50","sivi":"jataka50","sivi the king who gave his eyes":"jataka50","尸毗王舍眼本生":"jataka50","sirimanda":"jataka50","sirimanda the prince":"jataka50","吉祥王子本生":"jataka50","rohanta-miga":"jataka51","rohanta the deer king":"jataka51","罗汉塔鹿王本生":"jataka51","hamsa":"jataka51","hamsa the golden goose king":"jataka51","金鹅王本生":"jataka51","sattigumba":"jataka51","sattigumba the parrot":"jataka51","萨提贡巴鹦鹉本生":"jataka51","bhallatiya":"jataka51","bhallatiya the king":"jataka51","巴拉提耶王本生":"jataka51","somanassa":"jataka51","somanassa the prince":"jataka51","苏摩那萨王子本生":"jataka51","campeyya":"jataka51","campeyya the naga king":"jataka51","瞻波龙王本生":"jataka51","maha-palobhana":"jataka51","maha-palobhana — great temptation":"jataka51","大诱惑本生":"jataka51","panca-pandita":"jataka51","the five wise men":"jataka51","五智者本生":"jataka51","hatthi-pala":"jataka51","hatthi-pala the elephant keeper":"jataka51","象护本生":"jataka51","ayoghara":"jataka51","ayoghara the prince in the iron house":"jataka51","铁屋王子本生":"jataka51","kimchanda":"jataka52","金阐达本生":"jataka52","kumbha":"jataka52","kumbha the pot of liquor":"jataka52","酒壶本生":"jataka52","jayaddisa":"jataka52","jayaddisa the prince":"jataka52","迦耶迪萨王子本生":"jataka52","chaddanta":"jataka52","chaddanta the six-tusked elephant":"jataka52","六牙象王本生":"jataka52","sambhava":"jataka52","sambhava the wise youth":"jataka52","三婆婆智者本生":"jataka52","mahakapi the great monkey":"jataka52","大猴本生":"jataka52","dakarakkhasa":"jataka52","dakarakkhasa the water demon":"jataka52","水罗刹本生":"jataka52","pandara":"jataka52","pandara the naga":"jataka52","潘达罗龙本生":"jataka52","sambula":"jataka52","sambula the faithful wife":"jataka52","三布拉王后本生":"jataka52","gandatindu":"jataka52","gandatindu the king":"jataka52","甘达廷度王本生":"jataka52","tesakuna":"jataka53","tesakuna — the three birds":"jataka53","三鸟本生":"jataka53","sarabhanga":"jataka53","sarabhanga the sage":"jataka53","萨拉邦伽仙人本生":"jataka53","alambusa":"jataka53","alambusa the nymph":"jataka53","阿兰布萨天女本生":"jataka53","samkhapala":"jataka53","samkhapala the naga king":"jataka53","商佉巴拉龙王本生":"jataka53","culla-sutasoma":"jataka53","little sutasoma":"jataka53","小须陀须摩本生":"jataka53","nalinika":"jataka53","nalinika the seductress":"jataka53","纳利尼迦女本生":"jataka53","ummadanti":"jataka53","ummadanti the beautiful woman":"jataka53","优摩丹提美女本生":"jataka53","mahabodhi":"jataka53","mahabodhi the ascetic":"jataka53","大菩提仙人本生":"jataka53","sonaka":"jataka53","sonaka the prince":"jataka53","苏纳迦王子本生":"jataka53","samkicca":"jataka53","samkicca the sage":"jataka53","桑吉恰仙人本生":"jataka53","kusa":"jataka54","kusa the ugly prince":"jataka54","拘舍王子本生":"jataka54","sona-nanda":"jataka54","sona and nanda the brothers":"jataka54","苏纳难陀兄弟本生":"jataka54","cullahamsa":"jataka54","cullahamsa the little goose":"jataka54","小金鹅本生":"jataka54","mahahamsa":"jataka54","mahahamsa the great goose king":"jataka54","大金鹅王本生":"jataka54","sudhabhojana":"jataka54","sudhabhojana — food of the gods":"jataka54","天食本生":"jataka54","kunala":"jataka54","kunala the cuckoo":"jataka54","拘那罗鸟本生":"jataka54","maha-sutasoma":"jataka54","maha-sutasoma and the man-eater":"jataka54","大须陀须摩王本生":"jataka54","muga-pakkha":"jataka54","muga-pakkha — temiya, the silent prince":"jataka54","哑瘫太子提米耶本生":"jataka54","mahajanaka":"jataka54","mahajanaka — prince mahajanaka":"jataka54","摩诃迦那迦王子本生":"jataka54","sama":"jataka54","sama — sama, who cared for his blind parents":"jataka54","睒子孝亲本生":"jataka54","nimi":"jataka55","nimi the king who visited heaven and hell":"jataka55","尼弥王游天堂地狱本生":"jataka55","khandahala":"jataka55","khandahala the prince":"jataka55","坎达哈拉王子本生":"jataka55","bhuridatta":"jataka55","bhuridatta the naga prince":"jataka55","布里达多龙王子本生":"jataka55","mahanaradakassapa":"jataka55","maha-narada-kassapa — narada refutes wrong view":"jataka55","大那罗陀迦叶本生":"jataka55","vidhurapandita":"jataka55","vidhura-pandita the wise minister":"jataka55","维杜罗智臣本生":"jataka55","maha-ummagga":"jataka55","maha-ummagga — mahosadha the wise":"jataka55","摩诃乌玛伽智者本生":"jataka55","vessantara":"jataka55","vessantara — prince vessantara, the great giving":"jataka55","须大拏太子大布施本生":"jataka55","shakyamuni buddha":"fosheng","bala-pandita sutta mn 129 — wise and foolish":"yuxian","bala-pandita sutta mn 129 — the fool reborn in hell":"yuxian","balapandita":"yuxian","bala-pandita":"yuxian","the life of shakyamuni buddha":"fosheng","buddha's life":"fosheng","beginners / how to begin":"chuxue","beginners":"chuxue","how to begin":"chuxue","初学者":"chuxue","foundation / foundations":"jichu","foundation":"jichu","基础先导":"jichu","基础先导 先打基础":"jichu","基础先导 · 先打基础":"jichu","foundations":"jichu","foundation first":"jichu","基础":"jichu","eightfold path / the path":"badao","eightfold path":"badao","noble eightfold path — in detail":"badao","dependent origination — the 12 links":"yuanqi","six perfections":"liudu","perfections":"liudu","cosmology":"yuzhou","宇宙观":"yuzhou","six realms":"liudao","六道":"liudao","hells":"diyu","32 marks":"xianghao","三十二相":"xianghao","schools":"zongpai","宗派":"zongpai","bardo: the intermediate state":"zhongyin","spiritual powers":"shentong","stories":"bensheng","stories of the buddha's past lives":"bensheng","jataka":"bensheng","glossary":"shuyu","词汇":"shuyu","术语":"shuyu","业处":"yechu","abhidhamma":"apidamo","sunyata / emptiness":"kongxing","ten good deeds":"shishan","十善":"shishan","五戒":"wujie","弥勒":"mile","菩提达摩":"shaolin2","sukhavati":"sukhavati","samantabhadra's conduct and vows":"puxianfull","platform sutra of the sixth patriarch":"tanjingfull","maitreya ascent sutra":"milefull","maitreya descent sutra":"milexiafull","maitreya great attainment sutra":"milechengfull","因果与轮回":"yinguo","《因果与轮回》":"yinguo","信愿行":"xinyuanxing","《信愿行》":"xinyuanxing","宗派与传承":"zongpai2","《宗派与传承》":"zongpai2","为何净土适合普通人":"weihejingtu","《为何净土适合普通人》":"weihejingtu","培福积德":"punna","《培福积德》":"punna","三法印":"sanxiang","《三法印》":"sanxiang","五蕴":"wuyun","《五蕴》":"wuyun","五盖":"wugai","《五盖》":"wugai","七觉支":"qijue","《七觉支》":"qijue","三毒":"sandu","《三毒》":"sandu","佛性":"foxing","《佛性》":"foxing","信":"xin","《信》":"xin","他力":"tali","《他力》":"tali","忏悔":"chanhui","《忏悔》":"chanhui","感恩":"ganen","《感恩》":"ganen","宽容与和解":"kuanrong","《宽容与和解》":"kuanrong","日常念佛":"richang","《日常念佛》":"richang","karma and rebirth":"yinguo","schools and lineage":"zongpai2","why pure land for ordinary people":"weihejingtu","cultivating blessings and merit":"punna","the three marks":"sanxiang","the three marks of existence":"sanxiang","three marks":"sanxiang","three marks of existence":"sanxiang","the five aggregates":"wuyun","the five hindrances":"wugai","the seven factors of enlightenment":"qijue","the three poisons":"sandu","buddha-nature":"foxing","faith — true entrusting":"xin","other-power":"tali","repentance":"chanhui","gratitude":"ganen","forgiveness and reconciliation":"kuanrong","daily nianfo practice":"richang","阿弥陀佛完整详解":"amitabha2","《阿弥陀佛完整详解》":"amitabha2","第十八愿全解":"shiba-yuan","《第十八愿全解》":"shiba-yuan","极乐世界完整详解":"sukhavati2","《极乐世界完整详解》":"sukhavati2","amitabha buddha in complete detail":"amitabha2","the eighteenth vow in full":"shiba-yuan","sukhavati in complete detail":"sukhavati2","长膝经":"vyagghapajja","《长膝经》":"vyagghapajja","应行经":"pattakamma","《应行经》":"pattakamma","取用经":"adiya","《取用经》":"adiya","所愿经":"ittha","《所愿经》":"ittha","买卖经":"vanijja","《买卖经》":"vanijja","那拘罗父经":"nakulapita","《那拘罗父经》":"nakulapita","那拘罗母经":"nakulamata","《那拘罗母经》":"nakulamata","达弥迦经":"dhammika","《达弥迦经》":"dhammika","布萨经":"uposatha","《布萨经》":"uposatha","大名经":"mahanama","《大名经》":"mahanama","同住经":"samajivi","《同住经》":"samajivi","生闻经":"janussoni","《生闻经》":"janussoni","常应观察五事经":"upajjhatthana","《常应观察五事经》":"upajjhatthana","在家居士经":"gihi","《在家居士经》":"gihi","欲乐受用者经":"kamabhogin","《欲乐受用者经》":"kamabhogin","种德经":"sonadanda","《种德经》":"sonadanda","究罗檀头经":"kutadanta","《究罗檀头经》":"kutadanta","大缘经":"mahanidana","《大缘经》":"mahanidana","帝释所问经":"sakkapanha","《帝释所问经》":"sakkapanha","大念处经":"mahasatipatthana","《大念处经》":"mahasatipatthana","弊宿经":"payasi","《弊宿经》":"payasi","小诵":"khuddakapatha","《小诵》":"khuddakapatha","预流相应":"sotapatti","《预流相应》":"sotapatti","诸天相应":"devatasamyutta","《诸天相应》":"devatasamyutta","dighajanu (vyagghapajja) sutta":"vyagghapajja","pattakamma sutta":"pattakamma","adiya sutta":"adiya","ittha sutta":"ittha","vanijja sutta":"vanijja","nakulapita sutta":"nakulapita","nakulamata sutta":"nakulamata","dhammika sutta":"dhammika","uposatha sutta":"uposatha","mahanama sutta":"mahanama","samajivi sutta":"samajivi","janussoni sutta":"janussoni","upajjhatthana sutta":"upajjhatthana","gihi sutta":"gihi","kamabhogin sutta":"kamabhogin","sonadanda sutta":"sonadanda","kutadanta sutta":"kutadanta","mahanidana sutta":"mahanidana","sakkapanha sutta":"sakkapanha","mahasatipatthana sutta":"mahasatipatthana","payasi sutta":"payasi","khuddakapatha":"khuddakapatha","sotapatti-samyutta":"sotapatti","devata-samyutta":"devatasamyutta","taking refuge — three jewels":"guiyi","the triple gem — buddha, dharma, sangha in detail (detailed long page)":"guiyi","四无量心":"siwuliang","《四无量心》":"siwuliang","布施":"dana","《布施》":"dana","回向":"huixiang","《回向》":"huixiang","皈依三宝":"guiyi","《皈依三宝》":"guiyi","孝道":"xiaodao","《孝道》":"xiaodao","临终与四十九天":"linzhong","《临终与四十九天》":"linzhong","four immeasurables":"siwuliang","generosity":"dana","refuge and the triple gem":"guiyi","death, the 49 days and helping the dying":"linzhong","jataka volume 1":"jataka01","本生故事第1卷":"jataka01","jataka01":"jataka01","jataka volume 2":"jataka02","本生故事第2卷":"jataka02","jataka02":"jataka02","jataka volume 3":"jataka03","本生故事第3卷":"jataka03","jataka03":"jataka03","jataka volume 4":"jataka04","本生故事第4卷":"jataka04","jataka04":"jataka04","jataka volume 5":"jataka05","本生故事第5卷":"jataka05","jataka05":"jataka05","jataka volume 6":"jataka06","本生故事第6卷":"jataka06","jataka06":"jataka06","jataka volume 7":"jataka07","本生故事第7卷":"jataka07","jataka07":"jataka07","jataka volume 8":"jataka08","本生故事第8卷":"jataka08","jataka08":"jataka08","jataka volume 9":"jataka09","本生故事第9卷":"jataka09","jataka09":"jataka09","jataka volume 10":"jataka10","本生故事第10卷":"jataka10","jataka10":"jataka10","jataka volume 11":"jataka11","本生故事第11卷":"jataka11","jataka11":"jataka11","jataka volume 12":"jataka12","本生故事第12卷":"jataka12","jataka12":"jataka12","jataka volume 13":"jataka13","本生故事第13卷":"jataka13","jataka13":"jataka13","jataka volume 14":"jataka14","本生故事第14卷":"jataka14","jataka14":"jataka14","jataka volume 15":"jataka15","本生故事第15卷":"jataka15","jataka15":"jataka15","jataka volume 16":"jataka16","本生故事第16卷":"jataka16","jataka16":"jataka16","jataka volume 17":"jataka17","本生故事第17卷":"jataka17","jataka17":"jataka17","jataka volume 18":"jataka18","本生故事第18卷":"jataka18","jataka18":"jataka18","jataka volume 19":"jataka19","本生故事第19卷":"jataka19","jataka19":"jataka19","jataka volume 20":"jataka20","本生故事第20卷":"jataka20","jataka20":"jataka20","jataka volume 21":"jataka21","本生故事第21卷":"jataka21","jataka21":"jataka21","jataka volume 22":"jataka22","本生故事第22卷":"jataka22","jataka22":"jataka22","jataka volume 23":"jataka23","本生故事第23卷":"jataka23","jataka23":"jataka23","jataka volume 24":"jataka24","本生故事第24卷":"jataka24","jataka24":"jataka24","jataka volume 25":"jataka25","本生故事第25卷":"jataka25","jataka25":"jataka25","jataka volume 26":"jataka26","本生故事第26卷":"jataka26","jataka26":"jataka26","jataka volume 27":"jataka27","本生故事第27卷":"jataka27","jataka27":"jataka27","jataka volume 28":"jataka28","本生故事第28卷":"jataka28","jataka28":"jataka28","jataka volume 29":"jataka29","本生故事第29卷":"jataka29","jataka29":"jataka29","jataka volume 30":"jataka30","本生故事第30卷":"jataka30","jataka30":"jataka30","jataka volume 31":"jataka31","本生故事第31卷":"jataka31","jataka31":"jataka31","jataka volume 32":"jataka32","本生故事第32卷":"jataka32","jataka32":"jataka32","jataka volume 33":"jataka33","本生故事第33卷":"jataka33","jataka33":"jataka33","jataka volume 34":"jataka34","本生故事第34卷":"jataka34","jataka34":"jataka34","jataka volume 35":"jataka35","本生故事第35卷":"jataka35","jataka35":"jataka35","jataka volume 36":"jataka36","本生故事第36卷":"jataka36","jataka36":"jataka36","jataka volume 37":"jataka37","本生故事第37卷":"jataka37","jataka37":"jataka37","jataka volume 38":"jataka38","本生故事第38卷":"jataka38","jataka38":"jataka38","jataka volume 39":"jataka39","本生故事第39卷":"jataka39","jataka39":"jataka39","jataka volume 40":"jataka40","本生故事第40卷":"jataka40","jataka40":"jataka40","jataka volume 41":"jataka41","本生故事第41卷":"jataka41","jataka41":"jataka41","jataka volume 42":"jataka42","本生故事第42卷":"jataka42","jataka42":"jataka42","jataka volume 43":"jataka43","本生故事第43卷":"jataka43","jataka43":"jataka43","jataka volume 44":"jataka44","本生故事第44卷":"jataka44","jataka44":"jataka44","jataka volume 45":"jataka45","本生故事第45卷":"jataka45","jataka45":"jataka45","jataka volume 46":"jataka46","本生故事第46卷":"jataka46","jataka46":"jataka46","jataka volume 47":"jataka47","本生故事第47卷":"jataka47","jataka47":"jataka47","jataka volume 48":"jataka48","本生故事第48卷":"jataka48","jataka48":"jataka48","jataka volume 49":"jataka49","本生故事第49卷":"jataka49","jataka49":"jataka49","jataka volume 50":"jataka50","本生故事第50卷":"jataka50","jataka50":"jataka50","jataka volume 51":"jataka51","本生故事第51卷":"jataka51","jataka51":"jataka51","jataka volume 52":"jataka52","本生故事第52卷":"jataka52","jataka52":"jataka52","jataka volume 53":"jataka53","本生故事第53卷":"jataka53","jataka53":"jataka53","jataka volume 54":"jataka54","本生故事第54卷":"jataka54","jataka54":"jataka54","jataka volume 55":"jataka55","本生故事第55卷":"jataka55","jataka55":"jataka55"};
  var COUNTS = /*__COUNTS__*/{"dhammapada423":26,"dhpcommentary01":10,"dhpcommentary02":10,"dhpcommentary03":10,"dhpcommentary04":10,"dhpcommentary05":10,"dhpcommentary06":10,"dhpcommentary07":10,"dhpcommentary08":10,"dhpcommentary09":10,"dhpcommentary10":10,"dhpcommentary11":10,"dhpcommentary12":10,"dhpcommentary13":10,"dhpcommentary14":10,"dhpcommentary15":10,"dhpcommentary16":10,"dhpcommentary17":10,"dhpcommentary18":10,"dhpcommentary19":10,"dhpcommentary20":10,"dhpcommentary21":10,"dhpcommentary22":10,"dhpcommentary23":10,"dhpcommentary24":10,"atthakaparayana":35,"purelandsutras":54,"patriarchletters":26,"shandao":6,"ouyi":6,"huiyuan":6,"tanluan":6,"daochuo":6,"lianchi":6,"yanshou":6,"fazhao":6,"bodhidharma":9,"yinguang":6,"xingan":6,"chewu":6,"honen":6,"shinran":6,"hongyi":6,"xuyun":6,"taixu":6,"yinshun":6,"shengyen":6,"hsingyun":6,"chengyen":6,"nagarjuna":6,"vasubandhu":6,"asanga":6,"shantideva":6,"dogen":6,"tsongkhapa":6,"milarepa":6,"padmasambhava":6,"ajahnchah":6,"mahasi":6,"thichnhathanh":6,"dipama":6,"wuliangshou":6,"amituojing":6,"guanwuliangshou":6,"dashizhi":6,"puxian":6,"xinjing":6,"jingangjing":6,"fahuajing":6,"fahuafull":28,"dizangjing":6,"yaoshijing":6,"lengyanjing":6,"lengyanfull":10,"huayanjing":6,"tanjing":6,"weimojie":6,"yulanpen":6,"fajujing":6,"nianchujing":6,"cijing":6,"jixiangjing":6,"shanshengjing":6,"anban":6,"kalama":6,"baojing":6,"baiwang":6,"jianmin":6,"zhuanfalun":6,"wuwxiang":6,"ranjing":6,"daban":6,"shamenguo":6,"fanwang":6,"jiangu":6,"sanming":6,"buzhapolou":6,"xupo":6,"mohali":6,"sheli":6,"shizihou":6,"jiayeshi":6,"youtan":6,"zhuanlun":6,"qishi":6,"zihuanxi":6,"qingjing":6,"sanshier":6,"azha":6,"jieji":6,"shishang":6,"genben":6,"yiqielou":6,"fasi":6,"buhai":6,"linye":6,"miwan":6,"shuangxiang":6,"xiangxi":6,"juyu":6,"sheyujing":6,"yiqiu":6,"chuanche":6,"saer":6,"shengqiu":6,"posuluo":6,"xiangji":6,"daxiangji":6,"xincai":6,"xiaoxincai":6,"niujiao":6,"daniujiao":6,"muniu":6,"xiaomuniu":6,"sazhe":6,"dasazhe":6,"youming":6,"dayouming":6,"kuyun":6,"dakuyun":6,"siliang":6,"xinhuang":6,"motouluo":6,"putiwangzi":6,"yangjue":6,"aisheng":6,"duoshou":6,"wuxilun":6,"luohouluo":6,"daluohou":6,"moluojia":6,"damoluojia":6,"batuoli":6,"anchun":6,"shangjia":6,"jianmao":6,"tuoran":6,"poxizha":6,"shanggeluo":6,"tianbi":6,"wusan":6,"jinti":6,"suomojia":6,"shansu":6,"budong":6,"suanshu":6,"qumo":6,"manyue":6,"xiaomanyue":6,"shanren":6,"yingxi":6,"duojie":6,"xiantun":6,"dasishi":6,"shenxingnian":6,"xingsheng":6,"kongxiao":6,"kongda":6,"xiyou":6,"baojuluo":6,"diaoyu":6,"fumi":6,"analiu":6,"suifannao":6,"yuxian":6,"tianshi":6,"yiye":6,"ananyiye":6,"jiazhanyan":6,"luyi":6,"yexiao":6,"yeda":6,"liuchu":6,"zongshuo":6,"wuzheng":6,"jie":6,"difenbie":6,"shifenbie":6,"jigudu":6,"jiaochan":6,"fulouna":6,"nantuojia":6,"xiaoluohou":6,"liuliu":6,"liuchuda":6,"pintou":6,"tuanshi":6,"genxiuxi":6,"amitabha":18,"amitabha2":8,"shiba-yuan":4,"sukhavati":12,"vyagghapajja":6,"pattakamma":6,"adiya":6,"ittha":6,"vanijja":6,"nakulapita":6,"nakulamata":6,"dhammika":6,"uposatha":6,"mahanama":6,"samajivi":6,"janussoni":6,"upajjhatthana":6,"gihi":6,"kamabhogin":6,"sonadanda":6,"kutadanta":6,"mahanidana":6,"sakkapanha":6,"mahasatipatthana":6,"payasi":6,"khuddakapatha":6,"sotapatti":6,"devatasamyutta":6,"sukhavati2":8,"dizangfull":13,"wuliangfull":8,"amituofull":4,"guanfull":6,"dashizhifull":2,"puxianfull":3,"xinjingfull":2,"jingangfull":4,"yaoshifull":4,"yulanpenfull":2,"weimofull":14,"tanjingfull":10,"fosheng":24,"chuxue":6,"jichu":6,"sizhendi":12,"badao":12,"yuanqi":6,"liudu":6,"yuzhou":6,"liudao":6,"diyu":6,"xianghao":6,"zongpai":6,"zhongyin":12,"jieduan":6,"shentong":18,"bensheng":6,"jataka01":10,"jataka02":10,"jataka03":10,"jataka04":10,"jataka05":10,"jataka06":10,"jataka07":10,"jataka08":10,"jataka09":10,"jataka10":10,"jataka11":10,"jataka12":10,"jataka13":10,"jataka14":10,"jataka15":10,"jataka16":10,"jataka17":10,"jataka18":10,"jataka19":10,"jataka20":10,"jataka21":10,"jataka22":10,"jataka23":10,"jataka24":10,"jataka25":10,"jataka26":10,"jataka27":10,"jataka28":10,"jataka29":10,"jataka30":10,"jataka31":10,"jataka32":10,"jataka33":10,"jataka34":10,"jataka35":10,"jataka36":10,"jataka37":10,"jataka38":10,"jataka39":10,"jataka40":10,"jataka41":10,"jataka42":10,"jataka43":10,"jataka44":10,"jataka45":10,"jataka46":10,"jataka47":10,"jataka48":10,"jataka49":10,"jataka50":10,"jataka51":10,"jataka52":10,"jataka53":10,"jataka54":13,"jataka55":16,"shuyu":6,"wuse":6,"yechu":6,"apidamo":6,"kongxing":6,"shaolin2":18,"shishan":12,"wujie":8,"atthaka":12,"parayana":12,"mile":12,"yinguo":12,"xinyuanxing":12,"zongpai2":12,"weihejingtu":6,"punna":6,"sanxiang":12,"wuyun":6,"wugai":6,"qijue":6,"sandu":6,"foxing":6,"xin":6,"tali":6,"chanhui":6,"ganen":6,"kuanrong":6,"richang":6,"siwuliang":6,"dana":6,"huixiang":6,"guiyi":9,"xiaodao":6,"linzhong":6,"milefull":3,"milexiafull":3,"milechengfull":6,"medicinefull":4,"jatakavolume":27,"chinkung":47};
  var SOURCES = /*__SOURCES__*/{"Mūlamadhyamakakārikā": "nagarjuna", "Mulamadhyamakakarika": "nagarjuna", "Lotus Sutra": "fahuafull", "Shurangama Sutra": "lengyanfull", "Avatamsaka Sutra": "huayanjing", "Daśabhūmika Sūtra": "huayanjing", "Dhammapada": "fajujing", "Dhammacakkappavattana Sutta": "zhuanfalun", "Maha-Satipatthana Sutta": "nianchujing", "Satipatthana Sutta": "nianchujing", "Heart Sutra": "xinjingfull", "Heart Sūtra": "xinjingfull", "Prajñāpāramitāhṛdaya": "xinjingfull", "心经": "xinjingfull", "Diamond Sutra": "jingangfull", "Ksitigarbha Sutra": "dizangfull", "Earth Store Sutra": "dizangfull", "Medicine Buddha Sutra": "yaoshifull", "Contemplation Sutra": "guanfull", "Amitabha Sutra": "amituofull", "Infinite Life Sutra": "wuliangfull", "Vimalakirti Sutra": "weimofull", "Platform Sutra": "tanjingfull", "Ullambana Sutra": "yulanpenfull", "Bala-Pandita Sutta": "yuxian", "Majjhima Nikaya 129": "yuxian"};

  /* layout-v2 picker-tile fix */
  function layoutV2Style() {
    if (document.getElementById("embed-layout-v2")) return;
    var st = document.createElement("style");
    st.id = "embed-layout-v2";
    st.textContent =
      "#teachings .pick,#meditation .pick,#pureland .pick{" +
        "min-height:7.5rem;box-sizing:border-box}" +
      ".embed-pick-note{display:block;margin-top:.45rem;color:#ffd75e;" +
        "font-size:.8rem;font-weight:700;line-height:1.35}" +
      "article>.teachings-long-intro,article>.embed-expanded," +
      "article>.embed-source-panel{display:block;width:100%;" +
        "max-width:100%;box-sizing:border-box;clear:both;" +
        "grid-column:1/-1}" +
      ".picker .teachings-long-intro,.picker .embed-expanded," +
      ".pickgrid .teachings-long-intro,.pickgrid .embed-expanded{" +
        "display:none!important}";
    (document.head || document.documentElement).appendChild(st);
  }
  function layoutV2Clean() {
    document.querySelectorAll(
      ".picker .teachings-long-intro,.picker .embed-expanded")
      .forEach(function (n) { n.remove(); });
  }
  function layoutV2Tiles() {
    document.querySelectorAll(
      "#teachings .pick,#meditation .pick,#pureland .pick")
      .forEach(function (tile) {
        if (tile.dataset.embedNote) return;
        var h = tile.querySelector("h3");
        if (!h) return;
        tile.dataset.embedNote = "1";
        var v = ALIASES[norm(h.textContent)];
        var vols = v ? (Array.isArray(v) ? v : [v]) : [];
        var n = vols.reduce(function (a, vol) {
          return a + (COUNTS[vol] || 0); }, 0);
        var note = document.createElement("span");
        note.className = "embed-pick-note";
        note.textContent = n
          ? (ZH ? "📖 长篇介绍 + 扩展讲解（共 " + n + " 章）→"
                : "📖 Long introduction + expanded text (" + n +
                  " chapters) →")
          : (ZH ? "📖 长篇介绍 →" : "📖 Long introduction →");
        tile.appendChild(note);
      });
  }
  function run() {
    if (isZH() !== ZH) { /* language toggled without reload: rebuild labels */
      ZH = isZH(); manifestP = null;
      document.querySelectorAll(".embed-expanded").forEach(function (w) {
        w.remove();
      });
      document.querySelectorAll("[data-embed-done]").forEach(function (h) {
        delete h.dataset.embedDone;
      });
    }
    layoutV2Style(); layoutV2Clean(); layoutV2Tiles();
    document.querySelectorAll("h2,h3,h4").forEach(function (h) {
      /* Never inject into picker tiles/list cards: their cloned headings
         sit in a 2-column grid; an inserted sibling becomes a grid item
         and squeezes the text into one column (Oscar 22 Dec screenshot).
         Gold links belong in the opened article only. */
      if (h.closest(".picker,.pick,.listcard,button,a")) return;
      var v = ALIASES[norm(h.textContent)];
      if (v) inject(h, Array.isArray(v) ? v : [v]);
    });
    linkifySources();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run);
  else run();
  [800, 2000, 5000].forEach(function (ms) { setTimeout(run, ms); });
  /* Tabs/sections rendered on click, search results, language toggle:
     re-scan (debounced) whenever the DOM changes. Guards make it idempotent;
     our own inserts trigger one extra no-op scan, then it settles. */
  var timer = null;
  if (window.MutationObserver && document.body) {
    new MutationObserver(function () {
      clearTimeout(timer); timer = setTimeout(run, 300);
    }).observe(document.documentElement, { childList: true, subtree: true,
                                attributes: true, attributeFilter: ["lang"] });
  }
  if (typeof module !== "undefined")
    module.exports = { norm: norm, esc: esc, escLink: escLink };
})();

/* Teachings/Meditations/Pure Land long intros (Oscar 22 Dec 2026):
   long introduction INSIDE the card, gold expanded-text link below it.
   teachings-intros.json lazy-fetched only when such a card is seen. */
(function () {
  "use strict";
  var ZH = /[?&]lang=zh\b/.test(location.search);
  function norm(s){return (s||"").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'")
    .replace(/\s+/g," ").trim();}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  var dataP = null;
  function data(){
    if(!dataP) dataP = fetch("./teachings-intros.json")
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
    return dataP;
  }
  function run(){
    /* Keep Oscar's order: long intro first, expanded-text link below it. */
    document.querySelectorAll(".picker .teachings-long-intro").forEach(function(div){ div.remove(); });
    document.querySelectorAll("article>.teachings-long-intro").forEach(function(div){
      var wrap = div.parentNode && div.parentNode.querySelector(":scope > .embed-expanded");
      if(wrap && (div.compareDocumentPosition(wrap) & 2))
        div.parentNode.insertBefore(div, wrap);
    });
    var heads = [];
    document.querySelectorAll("#teachings>article>h3,#meditation>article>h3,#pureland>article>h3")
      .forEach(function(h){ if(!h.dataset.introDone) heads.push(h); });
    if(!heads.length) return;
    data().then(function(d){
      var byHead = {};
      (d.cards||[]).forEach(function(c){ byHead[norm(c.heading)] = c; });
      heads.forEach(function(h){
        var card = byHead[norm(h.textContent)];
        if(!card || h.dataset.introDone) return;
        h.dataset.introDone = "1";
        var text = ZH ? (card.intro_zh || card.intro_en) : card.intro_en;
        var div = document.createElement("div");
        div.className = "teachings-long-intro";
        div.style.cssText = "display:block;width:100%;max-width:100%;box-sizing:border-box;clear:both;grid-column:1/-1;border-left:3px solid #c9a227;padding:.2em 0 .2em .8em;margin:.6em 0";
        var html = '<p style="font-size:.9em;opacity:.85;margin:.2em 0">' +
          (ZH ? "长篇介绍（讲解，非原文）：" : "Long introduction (explanation, not scripture):") + "</p>";
        text.split(/\n\s*\n/).forEach(function(p){
          if(p.trim()) html += "<p>" + esc(p.trim())
            .replace(/\*([^*]+)\*/g,"<em>$1</em>") + "</p>";
        });
        div.innerHTML = html;
        var anchor = h;
        if(anchor.parentElement && /^(A|BUTTON)$/.test(anchor.parentElement.tagName))
          anchor = anchor.parentElement;
        anchor.parentNode.insertBefore(div, anchor.nextSibling);
      });
    }).catch(function(){ /* intros optional; gold links still work */ });
  }
  if(document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run); else run();
  [800,2000,5000].forEach(function(ms){ setTimeout(run, ms); });
  var t = null;
  if(window.MutationObserver && document.body){
    new MutationObserver(function(){ clearTimeout(t);
      t = setTimeout(run, 300); })
      .observe(document.documentElement, {childList:true, subtree:true});
  }
})();
/* Teachings: Previous/Next teaching, article-to-article in listed order (EN+ZH). */
(function () {
  var current = -1; var opening = false;
  function sec() { return document.getElementById("teachings"); }
  function arts() { var s = sec(); if (s === null) return []; return Array.prototype.slice.call(s.querySelectorAll("article")).filter(function (a) { return a.classList.contains("embed-seq-chapter") === false && a.closest(".embed-source-panel") === null; }); }
  function isZh() { return (document.documentElement.lang || "").indexOf("zh") === 0; }
  function prevLabel() { return isZh() ? "‹ 上一篇教法" : "‹ Previous teaching"; }
  function nextLabel() { return isZh() ? "下一篇教法 ›" : "Next teaching ›"; }
  function genericPrev() { return isZh() ? "‹ 上一篇" : "‹ Prev"; }
  function genericNext() { return isZh() ? "下一篇 ›" : "Next ›"; }
  function expandedLink(art) { var links = art.querySelectorAll(".embed-expanded a, a.embed-expanded"); for (var k = 0; k < links.length; k++) { if (links[k].closest("article") === art) return links[k]; } return null; }
  function detect() {
    var list = arts(); if (list.length === 0) return -1;
    var hidden = 0, visible = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].classList.contains("embed-short-hidden")) hidden++; else visible = i;
      var panel = list[i].querySelector(".embed-source-panel");
      if (panel && list[i].classList.contains("embed-short-hidden") === false && panel.offsetParent !== null) return i;
    }
    if (hidden === list.length - 1 && visible >= 0) return visible;
    return -1;
  }
  function relabel() {
    var s = sec(); if (s === null) return;
    var found = detect(); if (found >= 0) current = found;
    if (found < 0 && current >= 0) { var a = arts()[current]; if (a === undefined || a.classList.contains("embed-short-hidden")) current = -1; }
    if (opening === false && arts().filter(function (a) { return a.classList.contains("embed-short-hidden"); }).length === 0) current = -1; var btns = s.querySelectorAll(".plf-nav-top button, .plf-nav-bottom button");
    Array.prototype.forEach.call(btns, function (b) {
      var t = (b.textContent || "").trim();
      var isPrev = t.indexOf("Previous") >= 0 || t.indexOf("上一篇") >= 0;
      var isNext = t.indexOf("Next") >= 0 || t.indexOf("下一篇") >= 0;
      if (isPrev === false && isNext === false) return;
      { b.textContent = isPrev ? prevLabel() : nextLabel(); b.setAttribute("data-teach-step", isPrev ? "-1" : "1"); }
      
    });
  }
  function resetHidden() {
    var s = sec(); if (s === null) return;
    Array.prototype.forEach.call(s.querySelectorAll(".embed-short-hidden"), function (el) { el.classList.remove("embed-short-hidden"); });
  }
  function scrollTop() { var s = sec(); if (s) window.scrollTo(0, Math.max(0, s.getBoundingClientRect().top + window.pageYOffset - 70)); }
  function fixVisibility(i) { var art = arts()[i]; if (art === undefined) return; arts().forEach(function (a) { var keep = (a === art || a.contains(art)); if (keep) a.classList.remove("embed-short-hidden"); else a.classList.add("embed-short-hidden"); }); var node = art; while (node && node !== sec()) { if (node.classList) node.classList.remove("embed-short-hidden"); node = node.parentElement; } }
  function openTeaching(i) {
    var list = arts(); if (i < 0 || i >= list.length) return false;
    var prev = current; current = i; opening = true;
    function finish() {
      var art = arts()[i]; var link = art ? expandedLink(art) : null;
      if (link) { link.click(); }
      else if (art) {
        resetHidden();
        arts().forEach(function (a, j) { if (j === i) a.classList.remove("embed-short-hidden"); else a.classList.add("embed-short-hidden"); });
        var s2 = sec(); var seen = false;
        Array.prototype.forEach.call(s2.children, function (ch) { if (ch === art) { seen = true; return; } if (seen && String(ch.className).indexOf("plf-nav") < 0) ch.classList.add("embed-short-hidden"); });
      }
      current = i;
      setTimeout(function () { opening = false; current = i; fixVisibility(i); relabel(); scrollTop(); }, 600);
      setTimeout(function () { var a2=arts()[i]; var p2=a2 ? a2.querySelector(".embed-source-panel") : null; var l2=a2 ? expandedLink(a2) : null; if (l2 && p2 === null) l2.click(); current = i; fixVisibility(i); relabel(); scrollTop(); }, 1400); setTimeout(function () { current = i; fixVisibility(i); relabel(); }, 2200);
    }
    var panel = sec() ? sec().querySelector(".embed-source-panel") : null;
    if (panel && panel.offsetParent !== null && prev >= 0 && prev !== i) {
      var closeBtn = null;
      Array.prototype.forEach.call(sec().querySelectorAll("button"), function (b) { var t = (b.textContent || "").trim(); if (t === "Close" || t.indexOf("关闭") >= 0) closeBtn = b; });
      if (closeBtn) closeBtn.click();
      setTimeout(finish, 600);
    } else finish();
    return true;
  }
  function goSection(id) {
    current = -1; resetHidden(); relabel();
    var tab = document.querySelector("[data-target=\"" + id + "\"], [data-tab=\"" + id + "\"], a[href=\"#" + id + "\"]");
    if (tab) tab.click(); else location.hash = "#" + id;
  }
  window.addEventListener("click", function (e) {
    var s = sec(); if (s === null || s.contains(e.target) === false) return;
    var btn = e.target.closest ? e.target.closest(".plf-nav-top button[data-teach-step], .plf-nav-bottom button[data-teach-step]") : null;
    if (btn) {
      var step = parseInt(btn.getAttribute("data-teach-step"), 10);
      var target = current < 0 ? (step > 0 ? 0 : -1) : current + step;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (target >= 0 && target < arts().length) openTeaching(target);
      else goSection(step > 0 ? "meditation" : "schools");
      return;
    }
    var link = e.target.closest ? e.target.closest(".embed-expanded a, a.embed-expanded") : null;
    if (link) { var art = link.closest("article"); var idx = arts().indexOf(art); if (idx >= 0) { current = idx; setTimeout(relabel, 400); setTimeout(relabel, 1300); } return; }
    var h = e.target.closest ? e.target.closest("article > h3") : null;
    if (h && detect() < 0) { var idx2 = arts().indexOf(h.parentElement); if (idx2 >= 0) { e.preventDefault(); openTeaching(idx2); } }
  }, true);
  function init() { if (document.getElementById("teach-nav-style") === null) { var st=document.createElement("style"); st.id="teach-nav-style"; st.textContent="#teachings article .embed-source-panel ~ *:not(.plf-nav-top):not(.plf-nav-bottom){display:none}"; document.head.appendChild(st); }
    arts().forEach(function (a) { var h = a.querySelector(":scope > h3"); if (h) { h.style.cursor = "pointer"; h.title = isZh() ? "打开这一篇教法" : "Open this teaching"; } });
    relabel();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  setInterval(init, 700);
})();
/* Sticky floating nav for long/expanded pages (EN+ZH), mobile-first. */
(function () {
  var bar = null, btns = {};
  function isZh() { return (document.documentElement.lang || "").indexOf("zh") === 0; }
  function labels() {
    if (isZh()) return { back: "返回", home: "首页", menu: "菜单", top: "顶部", prev: "‹ 上一篇", next: "下一篇 ›", prevT: "‹ 上一篇教法", nextT: "下一篇教法 ›" };
    return { back: "Back", home: "Home", menu: "Menu", top: "Top", prev: "‹ Prev", next: "Next ›", prevT: "‹ Previous teaching", nextT: "Next teaching ›" };
  }
  function visibleSection() {
    var secs = document.querySelectorAll("section[id]"); var best = null, bestScore = -1;
    Array.prototype.forEach.call(secs, function (s) {
      if (s.offsetParent === null && getComputedStyle(s).display === "none") return;
      var r = s.getBoundingClientRect(); if (r.height === 0) return;
      var mid = window.innerHeight / 2;
      var score = (r.top <= mid && r.bottom >= mid) ? r.height : -Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (score > bestScore) { bestScore = score; best = s; }
    });
    return best;
  }
  function findBtn(sec, words) {
    if (sec === null) return null; var found = null;
    Array.prototype.forEach.call(sec.querySelectorAll(".plf-nav-top button, .plf-nav-bottom button"), function (b) {
      if (found) return; var t = (b.textContent || "").trim();
      words.forEach(function (w) { if (t.indexOf(w) >= 0) found = b; });
    });
    return found;
  }
  function delegate(words) { var b = findBtn(visibleSection(), words); if (b) b.click(); }
  function goTop() {
    var sec = visibleSection();
    var target = sec ? (sec.querySelector(".embed-chapter-list, .embed-source-panel, .reader-bar") || sec) : null;
    if (target) window.scrollTo(0, Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - 80));
    else window.scrollTo(0, 0);
  }
  function build() {
    if (bar) return;
    var st = document.createElement("style");
    st.textContent = "#plf-sticky-nav{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:none;flex-wrap:nowrap;gap:4px;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:rgba(255,251,240,.97);border-top:2px solid #c9a227;box-shadow:0 -2px 12px rgba(0,0,0,.18)}" +
      "#plf-sticky-nav button{flex:1 1 0;min-width:0;min-height:48px;padding:8px 0;font-size:13px;letter-spacing:-.2px;overflow:hidden;white-space:nowrap;font-weight:700;border-radius:12px;border:1px solid #c9a227;background:#fff8e1;color:#4a3500;cursor:pointer;touch-action:manipulation}" +
      "#plf-sticky-nav button.plf-sticky-wide{flex:1.15 1 0;background:#f3d27a}" +
      "html.plf-sticky-on body{padding-bottom:76px}html.plf-sticky-on .phonebar{display:none!important}.plf-sticky,.plf-sticky button{touch-action:manipulation}";
    document.head.appendChild(st);
    bar = document.createElement("nav"); bar.id = "plf-sticky-nav"; bar.setAttribute("aria-label", "Sticky navigation");
    [["back", function () { delegate(["Back", "返回"]); }], ["home", function () { delegate(["Home", "首页"]); }], ["menu", function () { delegate(["Menu", "菜单"]); }], ["top", goTop], ["prev", function () { delegate(["Previous", "上一篇"]); }], ["next", function () { delegate(["Next", "下一篇"]); }]].forEach(function (pair) {
      var b = document.createElement("button"); b.type = "button"; if (pair[0] === "prev" || pair[0] === "next") b.className = "plf-sticky-wide";
      b.addEventListener("click", pair[1]); btns[pair[0]] = b; bar.appendChild(b);
    });
    document.body.appendChild(bar);
  }
  function update() {
    build(); var sec = visibleSection(); var L = labels();
    var panel = document.querySelector(".embed-source-panel");
    var panelVisible = panel && panel.offsetParent !== null;
    var longPage = document.documentElement.scrollHeight > window.innerHeight * 2.2;
    var show = (panelVisible || (longPage && window.pageYOffset > 500)) && sec && sec.id !== "home";
    bar.style.display = show ? "flex" : "none";
    document.documentElement.classList.toggle("plf-sticky-on", !!show);
    if (show === false || show === undefined) return;
    btns.back.textContent = L.back; btns.home.textContent = L.home; btns.menu.textContent = L.menu; btns.top.textContent = L.top;
    var teaching = sec.id === "teachings";
    btns.prev.textContent = teaching ? L.prevT : L.prev;
    btns.next.textContent = teaching ? L.nextT : L.next;
  }
  function init() { build(); update(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.addEventListener("scroll", update, { passive: true });
  setInterval(update, 700);
})();

(function(){function fix(){var arts=document.querySelectorAll(".embed-seq-chapter");arts.forEach(function(a,i){if(a.dataset.chNav)return;a.dataset.chNav=1;var nav=document.createElement("div");nav.className="embed-chapter-nav";nav.style.cssText="display:flex;justify-content:space-between;gap:12px;margin:24px 0";function btn(label,j){var b=document.createElement("button");b.textContent=label;b.disabled=j<0||j>=arts.length;b.onclick=function(){arts[j].scrollIntoView({behavior:"auto"});};return b;}nav.appendChild(btn("Previous chapter",i-1));nav.appendChild(btn("Next chapter →",i+1));a.appendChild(nav);var card=a.parentElement?a.parentElement.closest("article"):null;if(card){var seen=false;Array.prototype.forEach.call(card.children,function(c){if(c.contains(a)||c.querySelector(".embed-seq-chapter,.embed-chapter-list")){seen=true;return;}if(seen&&/bar|nav|btn|button/i.test(c.className||"")==false)c.style.display="none";});}});}setInterval(fix,800);})();
