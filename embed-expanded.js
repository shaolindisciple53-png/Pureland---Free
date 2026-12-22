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
      manifestP = fetch(ZH ? "./embed-manifest-zh.json" : "./embed-manifest.json")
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
  function openPanel(panel, vol) {
    var L = labels();
    if (!panel.hidden) { panel.hidden = true; return; }
    panel.hidden = false;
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
      panel.querySelectorAll("a[data-i]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          renderChapter(box, chapters[+a.dataset.i].file);
          box.scrollIntoView({ block: "start" });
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
  var ALIASES = /*__ALIASES__*/{"无量寿经": "chinkung", "《无量寿经》": "chinkung", "阿弥陀经": "chinkung", "《阿弥陀经》": "chinkung", "观无量寿经": "chinkung", "《观无量寿经》": "chinkung", "普贤行愿品": "puxian", "《普贤行愿品》": "puxian", "心经": "xinjing", "《心经》": "xinjing", "金刚经": "jingangjing", "《金刚经》": "jingangjing", "法华经": "fahuajing", "《法华经》": "fahuajing", "地藏经": "dizangjing", "《地藏经》": "dizangjing", "药师经": "yaoshijing", "《药师经》": "yaoshijing", "楞严经": "lengyanjing", "《楞严经》": "lengyanjing", "华严经": "huayanjing", "《华严经》": "huayanjing", "六祖坛经": "tanjing", "《六祖坛经》": "tanjing", "维摩诘经": "weimojie", "《维摩诘经》": "weimojie", "盂兰盆经": "yulanpen", "《盂兰盆经》": "yulanpen", "法句经": "fajujing", "《法句经》": "fajujing", "念处经": "nianchujing", "《念处经》": "nianchujing", "慈经": "cijing", "《慈经》": "cijing", "吉祥经": "jixiangjing", "《吉祥经》": "jixiangjing", "善生经": "shanshengjing", "《善生经》": "shanshengjing", "安般念经": "anban", "《安般念经》": "anban", "卡拉玛经": "kalama", "《卡拉玛经》": "kalama", "宝经": "baojing", "《宝经》": "baojing", "败亡经": "baiwang", "《败亡经》": "baiwang", "贱民经": "jianmin", "《贱民经》": "jianmin", "转法轮经": "zhuanfalun", "《转法轮经》": "zhuanfalun", "无我相经": "wuwxiang", "《无我相经》": "wuwxiang", "燃经": "ranjing", "《燃经》": "ranjing", "大般涅槃经": "daban", "《大般涅槃经》": "daban", "沙门果经": "shamenguo", "《沙门果经》": "shamenguo", "梵网经": "fanwang", "《梵网经》": "fanwang", "坚固经": "jiangu", "《坚固经》": "jiangu", "三明经": "sanming", "《三明经》": "sanming", "布吒婆楼经": "buzhapolou", "《布吒婆楼经》": "buzhapolou", "须婆经": "xupo", "《须婆经》": "xupo", "摩诃梨经": "mohali", "《摩诃梨经》": "mohali", "阇利经": "sheli", "《阇利经》": "sheli", "师子吼大经": "shizihou", "《师子吼大经》": "shizihou", "迦叶师子吼经": "jiayeshi", "《迦叶师子吼经》": "jiayeshi", "优昙婆罗师子吼经": "youtan", "《优昙婆罗师子吼经》": "youtan", "转轮圣王师子吼经": "zhuanlun", "《转轮圣王师子吼经》": "zhuanlun", "起世因本经": "qishi", "《起世因本经》": "qishi", "自欢喜经": "zihuanxi", "《自欢喜经》": "zihuanxi", "清净经": "qingjing", "《清净经》": "qingjing", "三十二相经": "sanshier", "《三十二相经》": "sanshier", "阿吒曩胝经": "azha", "《阿吒曩胝经》": "azha", "结集经": "jieji", "《结集经》": "jieji", "十上经": "shishang", "《十上经》": "shishang", "根本法门经": "genben", "《根本法门经》": "genben", "一切漏经": "yiqielou", "《一切漏经》": "yiqielou", "法嗣经": "fasi", "《法嗣经》": "fasi", "怖骇经": "buhai", "《怖骇经》": "buhai", "林野经": "linye", "《林野经》": "linye", "蜜丸经": "miwan", "《蜜丸经》": "miwan", "双想经": "shuangxiang", "《双想经》": "shuangxiang", "想息止经": "xiangxi", "《想息止经》": "xiangxi", "锯喻经": "juyu", "《锯喻经》": "juyu", "蛇喻经": "sheyujing", "《蛇喻经》": "sheyujing", "蚁丘经": "yiqiu", "《蚁丘经》": "yiqiu", "传车经": "chuanche", "《传车经》": "chuanche", "撒饵经": "saer", "《撒饵经》": "saer", "圣求经": "shengqiu", "《圣求经》": "shengqiu", "婆须罗经": "posuluo", "《婆须罗经》": "posuluo", "象迹喻小经": "xiangji", "《象迹喻小经》": "xiangji", "象迹喻大经": "daxiangji", "《象迹喻大经》": "daxiangji", "心材喻大经": "xincai", "《心材喻大经》": "xincai", "心材喻小经": "xiaoxincai", "《心材喻小经》": "xiaoxincai", "牛角林小经": "niujiao", "《牛角林小经》": "niujiao", "牛角林大经": "daniujiao", "《牛角林大经》": "daniujiao", "牧牛者大经": "muniu", "《牧牛者大经》": "muniu", "牧牛者小经": "xiaomuniu", "《牧牛者小经》": "xiaomuniu", "萨遮迦小经": "sazhe", "《萨遮迦小经》": "sazhe", "萨遮迦大经": "dasazhe", "《萨遮迦大经》": "dasazhe", "有明小经": "youming", "《有明小经》": "youming", "有明大经": "dayouming", "《有明大经》": "dayouming", "苦蕴小经": "kuyun", "《苦蕴小经》": "kuyun", "苦蕴大经": "dakuyun", "《苦蕴大经》": "dakuyun", "思量经": "siliang", "《思量经》": "siliang", "心荒经": "xinhuang", "《心荒经》": "xinhuang", "摩偷罗经": "motouluo", "《摩偷罗经》": "motouluo", "菩提王子经": "putiwangzi", "《菩提王子经》": "putiwangzi", "央掘摩罗经": "yangjue", "《央掘摩罗经》": "yangjue", "爱生经": "aisheng", "《爱生经》": "aisheng", "多受经": "duoshou", "《多受经》": "duoshou", "无戏论经": "wuxilun", "《无戏论经》": "wuxilun", "教诫罗睺罗经": "luohouluo", "《教诫罗睺罗经》": "luohouluo", "教诫罗睺罗大经": "daluohou", "《教诫罗睺罗大经》": "daluohou", "摩罗迦小经": "moluojia", "《摩罗迦小经》": "moluojia", "摩罗迦大经": "damoluojia", "《摩罗迦大经》": "damoluojia", "薄陀利经": "batuoli", "《薄陀利经》": "batuoli", "鹌鹑喻经": "anchun", "《鹌鹑喻经》": "anchun", "商伽经": "shangjia", "《商伽经》": "shangjia", "箭毛经": "jianmao", "《箭毛经》": "jianmao", "陀然经": "tuoran", "《陀然经》": "tuoran", "婆悉吒经": "poxizha", "《婆悉吒经》": "poxizha", "伤歌逻经": "shanggeluo", "《伤歌逻经》": "shanggeluo", "天臂经": "tianbi", "《天臂经》": "tianbi", "五三经": "wusan", "《五三经》": "wusan", "金提经": "jinti", "《金提经》": "jinti", "娑摩伽经": "suomojia", "《娑摩伽经》": "suomojia", "善宿经": "shansu", "《善宿经》": "shansu", "不动利益经": "budong", "《不动利益经》": "budong", "算数师目犍连经": "suanshu", "《算数师目犍连经》": "suanshu", "瞿默目犍连经": "qumo", "《瞿默目犍连经》": "qumo", "满月大经": "manyue", "《满月大经》": "manyue", "master shandao": "shandao", "shandao": "shandao", "master ouyi": "ouyi", "ouyi": "ouyi", "master huiyuan": "huiyuan", "huiyuan": "huiyuan", "master tanluan": "tanluan", "tanluan": "tanluan", "master daochuo": "daochuo", "daochuo": "daochuo", "master lianchi": "lianchi", "lianchi": "lianchi", "master yanshou": "yanshou", "yanshou": "yanshou", "master fazhao": "fazhao", "fazhao": "fazhao", "bodhidharma and shaolin": "bodhidharma", "master yinguang": "yinguang", "yinguang": "yinguang", "master xing'an": "xingan", "xing'an": "xingan", "master chewu": "chewu", "chewu": "chewu", "honen": "honen", "shinran": "shinran", "master hongyi": "hongyi", "hongyi": "hongyi", "master xuyun": "xuyun", "xuyun": "xuyun", "master taixu": "taixu", "taixu": "taixu", "master yinshun": "yinshun", "yinshun": "yinshun", "master sheng yen": "shengyen", "sheng yen": "shengyen", "master hsing yun": "hsingyun", "hsing yun": "hsingyun", "master cheng yen": "chengyen", "cheng yen": "chengyen", "nagarjuna": "nagarjuna", "vasubandhu": "vasubandhu", "asanga": "asanga", "shantideva": "shantideva", "dogen": "dogen", "je tsongkhapa": "tsongkhapa", "tsongkhapa": "tsongkhapa", "milarepa": "milarepa", "padmasambhava": "padmasambhava", "ajahn chah": "ajahnchah", "mahasi sayadaw": "mahasi", "thich nhat hanh": "thichnhathanh", "dipa ma": "dipama", "infinite life sutra": "wuliangshou", "amitabha sutra explained": "amituojing", "amitabha sutra": "amituojing", "visualization sutra": "guanwuliangshou", "mahasthamaprapta perfect penetration": "dashizhi", "universal worthy conduct and vows": "puxian", "heart sutra": "xinjing", "diamond sutra": "jingangjing", "lotus sutra": "fahuajing", "earth store sutra": "dizangjing", "medicine buddha sutra": "yaoshijing", "shurangama sutra": "lengyanjing", "avatamsaka sutra": "huayanjing", "platform sutra": "tanjing", "vimalakirti sutra": "weimojie", "ullambana sutra": "yulanpen", "dhammapada": "fajujing", "satipatthana sutta": "nianchujing", "metta sutta": "cijing", "mangala sutta": "jixiangjing", "sigalovada sutta": "shanshengjing", "anapanasati sutta": "anban", "kalama sutta": "kalama", "ratana sutta": "baojing", "parabhava sutta": "baiwang", "vasala sutta": "jianmin", "dhammacakkappavattana sutta": "zhuanfalun", "anatta-lakkhana sutta": "wuwxiang", "fire sermon": "ranjing", "mahaparinibbana sutta": "daban", "samannaphala sutta": "shamenguo", "brahmajala sutta": "fanwang", "kevatta sutta": "jiangu", "tevijja sutta": "sanming", "potthapada sutta": "buzhapolou", "subha sutta": "xupo", "mahali sutta": "mohali", "jaliya sutta": "sheli", "mahasihanada sutta": "shizihou", "kassapa sihanada sutta": "jiayeshi", "udumbarika sihanada sutta": "youtan", "cakkavatti sihanada sutta": "zhuanlun", "agganna sutta": "qishi", "sampasadaniya sutta": "zihuanxi", "pasadika sutta": "qingjing", "lakkhana sutta": "sanshier", "atanatiya sutta": "azha", "sangiti sutta": "jieji", "dasuttara sutta": "shishang", "mulapariyaya sutta": "genben", "sabbasava sutta": "yiqielou", "dhammadayada sutta": "fasi", "bhayabherava sutta": "buhai", "vanapattha sutta": "linye", "madhupindika sutta": "miwan", "dvedhavitakka sutta": "shuangxiang", "vitakkasanthana sutta": "xiangxi", "kakacupama sutta": "juyu", "alagaddupama sutta": "sheyujing", "vammika sutta": "yiqiu", "rathavinita sutta": "chuanche", "nivapa sutta": "saer", "ariyapariyesana sutta": "shengqiu", "pasura sutta": "posuluo", "culahatthipadopama sutta": "xiangji", "mahahatthipadopama sutta": "daxiangji", "mahasaropama sutta": "xincai", "culasaropama sutta": "xiaoxincai", "culagosinga sutta": "niujiao", "mahagosinga sutta": "daniujiao", "mahagopalaka sutta": "muniu", "culagopalaka sutta": "xiaomuniu", "culasaccaka sutta": "sazhe", "mahasaccaka sutta": "dasazhe", "culavedalla sutta": "youming", "mahavedalla sutta": "dayouming", "culadukkhakkhandha sutta": "kuyun", "mahadukkhakkhandha sutta": "dakuyun", "anumana sutta": "siliang", "cetokhila sutta": "xinhuang", "madhura sutta": "motouluo", "bodhirajakumara sutta": "putiwangzi", "angulimala sutta": "yangjue", "piyajatika sutta": "aisheng", "bahuvedaniya sutta": "duoshou", "apannaka sutta": "wuxilun", "ambalatthika rahulovada sutta": "luohouluo", "maharahulovada sutta": "daluohou", "culamalunkya sutta": "moluojia", "mahamalunkya sutta": "damoluojia", "bhaddali sutta": "batuoli", "latukikopama sutta": "anchun", "canki sutta": "shangjia", "esukari sutta": "jianmao", "dhananjani sutta": "tuoran", "vasettha sutta": "poxizha", "sangarava sutta": "shanggeluo", "devadaha sutta": "tianbi", "pancattaya sutta": "wusan", "kintisutta": "jinti", "samagama sutta": "suomojia", "sunakkhatta sutta": "shansu", "anenjasappaya sutta": "budong", "ganakamoggallana sutta": "suanshu", "gopakamoggallana sutta": "qumo", "mahapunnama sutta": "manyue", "chin kung": "chinkung", "jing kong": "chinkung", "净空法师": "chinkung", "净空": "chinkung", "faith, vow and practice": "chinkung", "examples he taught from": "chinkung", "the ten-recitation method": "chinkung", "assisting the dying": "chinkung", "doubt": "chinkung", "the three roots": "chinkung", "filial piety in daily life": "chinkung", "cause and effect": "chinkung", "how to recite": "chinkung", "the seven-day retreat （佛七）": "chinkung", "dedication of merit": "chinkung", "his teachers": "chinkung", "questions and answers": "chinkung", "mahasthamaprapta": "dashizhi", "how to listen to sutra lectures": "chinkung", "chin kung (jing kong / 淨空 / 净空)": "chinkung", "nagarjuna — patriarch: emptiness and the easy path": "nagarjuna", "samantabhadra": "puxian", "medicine buddha": "yaoshijing", "ksitigarbha + earth sutra": "dizangjing", "bodhidharma": "bodhidharma", "bodhidharma / shaolin": "bodhidharma", "larger sukhavativyuha sutra (larger sutra of infinite life)": "wuliangshou", "larger sukhavativyuha sutra": "wuliangshou", "smaller sukhavativyuha sutra (amitabha sutra)": "amituojing", "smaller sukhavativyuha sutra / amitabha sutra": "amituojing", "contemplation sutra (amitayurdhyana sutra)": "guanwuliangshou", "contemplation sutra": "guanwuliangshou", "lotus sutra, chapter 25 — avalokiteshvara": "fahuajing", "lotus sutra ch. 25 — avalokiteshvara": "fahuajing", "lotus sutra (full)": "fahuajing", "ksitigarbha sutra (earth store sutra)": "dizangjing", "avatamsaka sutra + sudhana": "huayanjing", "karaniya metta sutta": "cijing", "fire sermon (adittapariyaya)": "ranjing", "maha-parinibbana sutta — last days": "daban", "brahmajala sutta — net of views": "fanwang", "samannaphala sutta — fruits of the life": "shamenguo", "mahasihanada sutta — great lion's roar": "shizihou", "agganna sutta dn 27 — detailed long page": "qishi", "majjhima nikaya — simile of the saw": "juyu", "dependent origination — 12 links (detailed long page)": "yuanqi", "four noble truths": "sizhendi", "eightfold path — 8 factors in detail (detailed long page)": "badao", "generosity — dana (detailed long page)": "liudu", "five precepts": "wujie", "ten good / ten bad deeds": "shishan", "four brahma-viharas": "cijing", "six paramitas": "liudu", "emptiness": "kongxing", "vow (aspiration)": "amitabha", "practice — nianfo": "dashizhi", "48 vows — full list, 18th highlighted": ["amitabha", "wuliangshou"], "sukhavati — the pure land": "sukhavati", "three grades of rebirth": ["guanwuliangshou", "sukhavati"], "dedicating merit": "puxian", "mindfulness in daily life": ["nianchujing", "anban"], "death and dying": "zhongyin", "filial piety": "dizangjing", "repentance (earth sutra)": "dizangjing", "helping the dead for 49 days": ["dizangjing", "zhongyin"], "helping the living": "dizangjing", "earth teaching — be like earth": "dizangjing", "four foundations of mindfulness — mn 10 in detail (detailed long page)": "nianchujing", "four immeasurables — brahmavihara in detail (detailed long page)": "cijing", "emptiness — nagarjuna and the heart sutra in detail (detailed long page)": "kongxing", "dhammapada 122 — the good you do, little by little": "fajujing", "dhammapada 76 — the wisdom to listen": "fajujing", "mindfulness — the four establishments (satipatthana)": "nianchujing", "breath mindfulness (anapanasati) — sixteen steps": "anban", "loving-kindness (metta) — the metta sutta": "cijing", "compassion, altruistic joy, equanimity": "cijing", "recollection of the buddha (buddhanussati)": "dashizhi", "who is amitabha buddha?": "amitabha", "sukhavati — the pure land itself": "sukhavati", "the 18th vow · the primal vow": ["amitabha", "wuliangshou"], "faith · vow · practice — the three essentials": "amitabha", "why the pure land is for ordinary people": ["amitabha", "sukhavati"], "formless attainments": "wuse", "40 meditation subjects": "yechu", "meditation subjects": "yechu"};
  var COUNTS = /*__COUNTS__*/{"dhammapada423": 26, "atthakaparayana": 35, "purelandsutras": 54, "patriarchletters": 26, "shandao": 6, "ouyi": 6, "huiyuan": 6, "tanluan": 6, "daochuo": 6, "lianchi": 6, "yanshou": 6, "fazhao": 6, "bodhidharma": 9, "yinguang": 6, "xingan": 6, "chewu": 6, "honen": 6, "shinran": 6, "hongyi": 6, "xuyun": 6, "taixu": 6, "yinshun": 6, "shengyen": 6, "hsingyun": 6, "chengyen": 6, "nagarjuna": 6, "vasubandhu": 6, "asanga": 6, "shantideva": 6, "dogen": 6, "tsongkhapa": 6, "milarepa": 6, "padmasambhava": 6, "ajahnchah": 6, "mahasi": 6, "thichnhathanh": 6, "dipama": 6, "wuliangshou": 6, "amituojing": 6, "guanwuliangshou": 6, "dashizhi": 6, "puxian": 6, "xinjing": 6, "jingangjing": 6, "fahuajing": 6, "dizangjing": 6, "yaoshijing": 6, "lengyanjing": 6, "huayanjing": 6, "tanjing": 6, "weimojie": 6, "yulanpen": 6, "fajujing": 6, "nianchujing": 6, "cijing": 6, "jixiangjing": 6, "shanshengjing": 6, "anban": 6, "kalama": 6, "baojing": 6, "baiwang": 6, "jianmin": 6, "zhuanfalun": 6, "wuwxiang": 6, "ranjing": 6, "daban": 6, "shamenguo": 6, "fanwang": 6, "jiangu": 6, "sanming": 6, "buzhapolou": 6, "xupo": 6, "mohali": 6, "sheli": 6, "shizihou": 6, "jiayeshi": 6, "youtan": 6, "zhuanlun": 6, "qishi": 6, "zihuanxi": 6, "qingjing": 6, "sanshier": 6, "azha": 6, "jieji": 6, "shishang": 6, "genben": 6, "yiqielou": 6, "fasi": 6, "buhai": 6, "linye": 6, "miwan": 6, "shuangxiang": 6, "xiangxi": 6, "juyu": 6, "sheyujing": 6, "yiqiu": 6, "chuanche": 6, "saer": 6, "shengqiu": 6, "posuluo": 6, "xiangji": 6, "daxiangji": 6, "xincai": 6, "xiaoxincai": 6, "niujiao": 6, "daniujiao": 6, "muniu": 6, "xiaomuniu": 6, "sazhe": 6, "dasazhe": 6, "youming": 6, "dayouming": 6, "kuyun": 6, "dakuyun": 6, "siliang": 6, "xinhuang": 6, "motouluo": 6, "putiwangzi": 6, "yangjue": 6, "aisheng": 6, "duoshou": 6, "wuxilun": 6, "luohouluo": 6, "daluohou": 6, "moluojia": 6, "damoluojia": 6, "batuoli": 6, "anchun": 6, "shangjia": 6, "jianmao": 6, "tuoran": 6, "poxizha": 6, "shanggeluo": 6, "tianbi": 6, "wusan": 6, "jinti": 6, "suomojia": 6, "shansu": 6, "budong": 6, "suanshu": 6, "qumo": 6, "manyue": 6, "medicinefull": 4, "jatakavolume": 27, "chinkung": 47, "xiaomanyue": 6, "shanren": 6, "yingxi": 6, "duojie": 6, "xiantun": 6, "dasishi": 6, "shenxingnian": 6, "xingsheng": 6, "kongxiao": 6, "kongda": 6, "xiyou": 6, "baojuluo": 6, "diaoyu": 6, "fumi": 6, "analiu": 6, "suifannao": 6, "yuxian": 6, "tianshi": 6, "yiye": 6, "ananyiye": 6, "jiazhanyan": 6, "luyi": 6, "yexiao": 6, "yeda": 6, "liuchu": 6, "zongshuo": 6, "wuzheng": 6, "jie": 6, "difenbie": 6, "shifenbie": 6, "jigudu": 6, "jiaochan": 6, "fulouna": 6, "nantuojia": 6, "xiaoluohou": 6, "liuliu": 6, "liuchuda": 6, "pintou": 6, "tuanshi": 6, "genxiuxi": 6, "amitabha": 18, "sukhavati": 12, "fosheng": 12, "chuxue": 6, "jichu": 6, "sizhendi": 12, "badao": 6, "yuanqi": 6, "liudu": 6, "yuzhou": 6, "liudao": 6, "diyu": 6, "xianghao": 6, "zongpai": 6, "zhongyin": 12, "jieduan": 6, "shentong": 6, "bensheng": 6, "shuyu": 6, "wuse": 6, "yechu": 6, "apidamo": 6, "kongxing": 6, "shaolin2": 18, "shishan": 12, "wujie": 8, "atthaka": 12, "parayana": 12, "mile": 12};
  var SOURCES = /*__SOURCES__*/{"Mūlamadhyamakakārikā": "nagarjuna", "Mulamadhyamakakarika": "nagarjuna", "Lotus Sutra": "fahuajing", "Shurangama Sutra": "lengyanjing", "Avatamsaka Sutra": "huayanjing", "Daśabhūmika Sūtra": "huayanjing", "Dhammapada": "fajujing", "Dhammacakkappavattana Sutta": "zhuanfalun", "Maha-Satipatthana Sutta": "nianchujing", "Satipatthana Sutta": "nianchujing", "Heart Sutra": "xinjing", "Heart Sūtra": "xinjing", "Prajñāpāramitāhṛdaya": "xinjing", "心经": "xinjing", "Diamond Sutra": "jingangjing", "Ksitigarbha Sutra": "dizangjing", "Earth Store Sutra": "dizangjing", "Medicine Buddha Sutra": "yaoshijing", "Contemplation Sutra": "guanwuliangshou", "Amitabha Sutra": "amituojing", "Infinite Life Sutra": "wuliangshou", "Vimalakirti Sutra": "weimojie", "Platform Sutra": "tanjing", "Ullambana Sutra": "yulanpen"};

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
