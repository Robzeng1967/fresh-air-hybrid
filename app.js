/* TELCA 网站：城市节能简报（静态，数据在 data/cities.json，由 work/web/build_data.py 生成） */
(function () {
  "use strict";
  var LANG = (localStorage.getItem("telca_lang") || (navigator.language || "").toLowerCase().indexOf("zh") === 0 && "zh") || "en";
  var D = null, BY = {}, CUR = null;

  var T = {
    nav_products: ["Products", "产品"], nav_check: ["Savings by city", "按城市查节能"], nav_contact: ["Contact", "联系我们"],
    hero_h: ["Cooling outdoor cabinets with the outdoor air", "用室外的凉空气给户外机柜降温"],
    hero_p: ["When it is cool enough outside, TELCA fresh-air cabinet air conditioners cool the cabinet with outdoor air and leave the compressor off. How much of the year that is depends on the climate: look up your city below.",
             "室外够凉的时候，TELCA 新风机柜空调直接用室外空气给机柜降温，压缩机不开。一年里有多少时间能这样，要看当地气候，可以在下面查你的城市。"],
    search_label: ["Your city", "你所在的城市"], search_ph: ["Enter your city, e.g. Sydney", "输入城市名，例如 悉尼"], search_btn: ["See my savings", "看我能省多少"],
    why_h: ["Why fresh air", "为什么用新风"],
    why1_h: ["Less electricity", "省电"], why1_p: ["Free cooling replaces compressor hours. The saving depends on the local climate: enter your city to see it.", "用新风代替压缩机运行的时间。省多少取决于当地气候，输入城市就能看到。"],
    why2_h: ["Fits the cabinet door", "装在柜门上"], why2_p: ["Door-mounted units sized like conventional cabinet air conditioners, from 1 kW to 4 kW, for new and existing sites.", "门装式，尺寸和常规机柜空调相当，1 kW 到 4 kW，新建站点和存量站点都能装。"],
    why3_h: ["Compressor when needed", "热天照常制冷"], why3_p: ["On hot days the compressor cools the cabinet as usual.", "天热时压缩机照常制冷。"],
    prod_h: ["Models developed so far, with more to come", "已开发型号，更多型号将陆续推出"],
    prod_note: ["W/K: heat removed by fresh air for each kelvin the outdoor air is cooler than the cabinet. Sizes are H × W × D. Product images are illustrative.", "W/K：室外空气比柜内每低 1 K，新风能带走的热量。尺寸为高 × 宽 × 深。产品图为示意图。"],
    check_h: ["How much does one unit save in your city?", "在你的城市，一台能省多少？"],
    check_p: ["Pick a city from the list. The result is a one-page energy-saving briefing for that city, which you can print or save as PDF.", "从列表里选一个城市，会得到这个城市的一页节能简报，可以打印或存成 PDF。"],
    all_cities: ["All cities in the list", "列表里的全部城市"],
    foot_p: ["TELCA fresh-air cabinet air conditioners", "TELCA 新风机柜空调"], contact_h: ["Contact us", "联系我们"], email: ["Email", "邮箱"], phone: ["Phone", "电话"],
    cap: ["cooling", "制冷量"], fc: ["W/K free cooling", "W/K 新风能力"],
    count_hint: ["{n} cities in {k} countries and regions so far.", "目前收录 {k} 个国家和地区的 {n} 个城市。"],
    not_found: ["“{q}” is not in our list yet. Pick a city from the list, or write to info@telca-cooling.com and we will look at adding it.", "列表里还没有“{q}”。请从列表里选一个城市，或写信到 info@telca-cooling.com，我们会考虑加上。"],
    many: ["Several cities match “{q}”: ", "有几个城市和“{q}”对得上："],
    loading: ["Loading city data…", "正在加载城市数据…"], load_fail: ["City data could not be loaded.", "城市数据没有加载成功。"]
  };
  function t(k, v) { var s = (T[k] || [k, k])[LANG === "zh" ? 1 : 0]; if (v) for (var x in v) s = s.split("{" + x + "}").join(v[x]); return s; }
  function L(en, zh) { return LANG === "zh" ? zh : en; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var PROD = [
    { m: "TAF-1015D", cap: "1 kW", fc: 150, dim: "650 × 355 × 190" },
    { m: "TAF-1520D", cap: "1.5 kW", fc: 200, dim: "830 × 440 × 204" },
    { m: "TAF-3036D", cap: "3 kW", fc: 360, dim: "1000 × 540 × 240" },
    { m: "TAF-4036D", cap: "4 kW", fc: 360, dim: "1050 × 560 × 270" }
  ];

  // ---------- 数字格式 ----------
  function grp(n) { var s = String(Math.round(Math.abs(n))); s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); return (n < 0 ? "−" : "") + s; }
  function rnd(n, step) { return Math.round(n / step) * step; }
  function stepFor(n) { var a = Math.abs(n); return a >= 10000 ? 100 : a >= 1000 ? 10 : a >= 100 ? 10 : 1; }
  function rng(lo, hi, step) {
    step = step || stepFor(hi); var a = rnd(lo, step), b = rnd(hi, step);
    return a === b ? grp(a) : grp(a) + L("–", "～") + grp(b);
  }
  function pct(lo, hi) { var a = Math.round(lo), b = Math.round(hi); return (a === b ? a : a + L("–", "～") + b) + "%"; }
  function nm(c) { return LANG === "zh" ? (c.zh || c.en) : c.en; }
  function cn(c) { return LANG === "zh" ? (c.country_zh || c.country) : c.country; }

  // ---------- 静态文字 ----------
  function applyLang() {
    document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
    document.getElementById("lang").textContent = LANG === "zh" ? "English" : "中文";
    document.title = L("TELCA fresh-air cabinet air conditioners", "TELCA 新风机柜空调");
    [].forEach.call(document.querySelectorAll("[data-t]"), function (e) { e.textContent = t(e.getAttribute("data-t")); });
    [].forEach.call(document.querySelectorAll("[data-tp]"), function (e) { e.placeholder = t(e.getAttribute("data-tp")); });
    var pc = document.getElementById("prod-cards");
    pc.innerHTML = PROD.map(function (p) {
      return '<div class="card"><picture><source srcset="assets/' + p.m + '.webp" type="image/webp"><img src="assets/' + p.m + '.png" alt="' + p.m + '" loading="lazy"></picture>' +
        '<div class="m">' + p.m + '</div><div>' + (LANG === "zh" ? t("cap") + " " + p.cap : p.cap + " " + t("cap")) + '</div>' +
        '<div class="fc">' + p.fc + " " + t("fc") + '</div><div class="dim">' + p.dim + ' mm</div></div>';
    }).join("");
    if (D) { fillLists(); if (CUR) render(CUR); }
  }

  // ---------- 城市列表和查找 ----------
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s.\-'’,()/]/g, ""); }
  function label(c) { return nm(c) + (LANG === "zh" ? "，" : ", ") + cn(c); }
  function fillLists() {
    var dl = document.getElementById("citylist"), cs = D.cities.slice().sort(function (a, b) { return nm(a).localeCompare(nm(b), LANG === "zh" ? "zh-CN" : "en"); });
    dl.innerHTML = cs.map(function (c) { return '<option value="' + esc(label(c)) + '">'; }).join("");
    var by = {}; D.cities.forEach(function (c) { (by[cn(c)] = by[cn(c)] || []).push(c); });
    var ks = Object.keys(by).sort(function (a, b) { return a.localeCompare(b, LANG === "zh" ? "zh-CN" : "en"); });
    document.getElementById("city-index").innerHTML = ks.map(function (k) {
      return '<div class="cty"><b>' + esc(k) + '</b>' + by[k].sort(function (a, b) { return nm(a).localeCompare(nm(b)); }).map(function (c) { return '<a href="#city=' + c.id + '">' + esc(nm(c)) + '</a>'; }).join(" ") + '</div>';
    }).join("");
    document.getElementById("count-hint").textContent = t("count_hint", { n: D.cities.length, k: ks.length });
  }
  function find(q) {
    var n = norm(q); if (!n) return [];
    var exact = [], part = [];
    D.cities.forEach(function (c) {
      var keys = [c.en, c.zh, label(c), c.en + c.country, (c.zh || "") + (c.country_zh || "")].concat(c.alias || []).map(norm);
      if (keys.indexOf(n) >= 0) exact.push(c);
      else if (keys.some(function (k) { return k && (k.indexOf(n) === 0 || (n.length >= 3 && k.indexOf(n) >= 0)); })) part.push(c);
    });
    return exact.length ? exact : part;
  }
  function onSearch(ev) {
    ev.preventDefault(); var q = ev.target.q.value.trim(), msg = document.getElementById("msg"); msg.textContent = "";
    if (!D) { msg.textContent = t("loading"); return; }
    var r = find(q);
    if (r.length === 1) { location.hash = "city=" + r[0].id; return; }
    document.getElementById("check").scrollIntoView();
    if (!r.length) { msg.textContent = t("not_found", { q: q }); return; }
    msg.innerHTML = esc(t("many", { q: q })) + r.slice(0, 12).map(function (c) { return '<a href="#city=' + c.id + '">' + esc(label(c)) + '</a>'; }).join(L(", ", "、"));
  }

  // ---------- 月度图 ----------
  function chart(c) {
    var mo = c.monthly, W = 900, H = 260, pl = 54, pb = 30, pt = 14, bw = (W - pl - 10) / 12;
    var mx = Math.max.apply(null, mo.map(function (x) { return x.conv; })) || 1, raw = mx / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stp = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0], top = stp * 4;
    var y = function (v) { return pt + (H - pt - pb) * (1 - v / top); };
    var mn = LANG === "zh" ? ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(L("Monthly electricity use", "逐月用电")) + '">';
    for (var i = 0; i <= 4; i++) { var v = top * i / 4, yy = y(v); s += '<line x1="' + pl + '" x2="' + (W - 6) + '" y1="' + yy + '" y2="' + yy + '" stroke="#D5DEE6"/><text x="' + (pl - 8) + '" y="' + (yy + 4) + '" font-size="12" text-anchor="end" fill="#5B6B7A">' + grp(v) + '</text>'; }
    mo.forEach(function (x, i) {
      var x0 = pl + i * bw + bw * 0.14, w = bw * 0.34;
      s += '<rect x="' + x0 + '" y="' + y(x.conv) + '" width="' + w + '" height="' + (y(0) - y(x.conv)) + '" fill="#8A9BAA" rx="2"><title>' + mn[x.m - 1] + ": " + grp(x.conv) + ' kWh</title></rect>';
      s += '<rect x="' + (x0 + w + 2) + '" y="' + y(x.new) + '" width="' + w + '" height="' + Math.max(0.5, y(0) - y(x.new)) + '" fill="#0081C7" rx="2"><title>' + mn[x.m - 1] + ": " + grp(x.new) + ' kWh</title></rect>';
      s += '<text x="' + (pl + i * bw + bw / 2) + '" y="' + (H - 9) + '" font-size="12" text-anchor="middle" fill="#5B6B7A">' + mn[x.m - 1] + "</text>";
    });
    return s + "</svg>";
  }

  // ---------- 报告 ----------
  function money(c, kwh, price) { return kwh * price; }
  function render(c) {
    CUR = c; var R = document.getElementById("report"), s = c.s35, s8 = c.s38, P = c.price || null, fx = P ? P.fx_cny : null;
    var price = P ? (c._price != null ? c._price : P.val) : null;
    var co2 = c.co2 ? c.co2.kg : null;
    var head = L("In " + c.en + ", a TELCA 3 kW fresh-air AC uses " + rng(s.save[0], s.save[1]) + " kWh a year less than a conventional 3 kW cabinet AC",
                 nm(c) + "：TELCA 3 kW 新风空调比常规 3 kW 机柜空调每年省电 " + rng(s.save[0], s.save[1]) + " 度");
    var big = '<div class="big">' +
      '<div class="b"><div class="v kwh">' + pct(s.pct[0], s.pct[1]) + '</div><div class="l">' + L("less cooling energy than a conventional 3 kW cabinet AC", "比常规 3 kW 机柜空调少用的电") + '</div></div>' +
      '<div class="b"><div class="v kwh">' + rng(s.save[0], s.save[1]) + '</div><div class="l">' + L("kWh saved per unit a year", "每台每年省电（度）") + '</div></div>';
    if (P) {
      big += '<div class="b"><div class="v money">' + esc(P.sym) + " " + rng(s.save[0] * price, s.save[1] * price) + '</div><div class="l">' + L("electricity cost saved a year", "每年省电费") + (P.cur !== "CNY" && fx ? L(", about RMB ", "，约合人民币 ") + rng(s.save[0] * price * fx, s.save[1] * price * fx) + L("", " 元") : "") + '</div></div>';
    }
    if (co2 != null) big += '<div class="b"><div class="v co2">' + rng(s.save[0] * co2, s.save[1] * co2) + ' kg</div><div class="l">' + L("CO₂ avoided per unit a year", "每台每年少排二氧化碳") + '</div></div>';
    big += "</div>";

    var row = function (lab, a, b, fmt) { return "<tr><td>" + lab + "</td><td>" + fmt(a) + "</td><td>" + fmt(b) + "</td></tr>"; };
    var kw = function (x) { return rng(x[0], x[1]); }, pc = function (x) { return pct(x[0], x[1]); };
    var tbl = '<table class="t"><thead><tr><th>' + L("Per unit, per year", "每台每年") + "</th><th>" + L("Cabinet up to 35 °C", "柜内不超过 35℃") + "</th><th>" + L("If 38 °C is allowed", "柜内放宽到 38℃") + "</th></tr></thead><tbody>" +
      row(L("Conventional 3 kW cabinet AC, kWh", "常规 3 kW 机柜空调，度"), s.conv, s8.conv, kw) +
      row(L("TELCA fresh-air AC, kWh", "TELCA 新风空调，度"), s.new, s8.new, kw) +
      row(L("Saved, kWh", "省电，度"), s.save, s8.save, kw) +
      row(L("Saved, share", "省电比例"), s.pct, s8.pct, pc) +
      row(L("Hours on fresh air, share of the year", "用新风的小时，占全年"), s.hf, s8.hf, pc);
    if (P) tbl += row(L("Electricity cost saved", "省电费") + " (" + esc(P.cur) + ")", [s.save[0] * price, s.save[1] * price], [s8.save[0] * price, s8.save[1] * price], kw);
    tbl += "</tbody></table>";

    var pr = "";
    if (P) {
      pr = '<div class="price-row"><label for="pr">' + L("Electricity price used", "电价") + " (" + esc(P.cur) + L("/kWh", "/度") + "):</label>" +
        '<input id="pr" type="number" step="any" min="0" value="' + (+price.toPrecision(4)) + '"><span class="basis">' + (c._price != null ? L("price entered by you", "你输入的电价") : esc(L(P.basis_en, P.basis_zh))) + "</span></div>";
    }
    var w = c.wx || {};
    var basis = "<ul class=\"basis\">" +
      "<li>" + L("Comparison: TELCA 3 kW fresh-air AC against a conventional compressor-only 3 kW cabinet AC on the same sealed cabinet. Equipment heat load 2.88 kW, taken as constant.", "比较对象：TELCA 3 kW 新风空调，对比只靠压缩机的常规 3 kW 机柜空调，装在同样的密封机柜上。设备发热量 2.88 kW，按恒定值算。") + "</li>" +
      "<li>" + L("Calculated with: compressors in both units on at 35 °C and off at 25 °C cabinet temperature; fresh air counted as usable when it is 27 °C or cooler outside. Right-hand column calculated with 38 °C on, 25 °C off, fresh air at 30 °C or cooler.", "按以下条件计算：两种机器的压缩机都按柜内 35℃ 开、25℃ 关；室外不高于 27℃ 时按可用新风计。右栏按 38℃ 开、25℃ 关、室外不高于 30℃ 计算。") + "</li>" +
      "<li>" + L("Model calibrated on one laboratory test point of the 3 kW unit. Ranges cover three weather years and the model's parameter uncertainty (" + D.meta.n_cases + " parameter sets). Monthly chart: central parameter set, three-year average.", "模型按 3 kW 样机的一个实验室工况点标定。范围包括三个气象年度和模型参数的不确定性（" + D.meta.n_cases + " 组参数）。逐月图：中间那组参数，三年平均。") + "</li>" +
      "<li>" + L("Weather: hourly observations at " + esc(w.station || "a nearby station") + (w.dist_km != null ? " (" + Math.round(w.dist_km) + " km away)" : "") + ", " + D.meta.years_en + ".", "气温：" + esc(w.station || "附近气象站") + (w.dist_km != null ? "（距离 " + Math.round(w.dist_km) + " km）" : "") + " 的逐小时实测，" + D.meta.years_zh + "。") + (w.cov_min != null && w.cov_min < 80 ? L(" Some years have many missing hours (as low as " + Math.round(w.cov_min) + "% of the year); each year is scaled to a full year, so these figures are less certain.", "有的年份缺测较多（最少只有全年的 " + Math.round(w.cov_min) + "%），已按比例折成全年，这个城市的数不确定性更大。") : "") + "</li>" +
      (P ? "<li>" + L("Electricity price: ", "电价：") + (c._price != null ? L("entered by you, " + (+price.toPrecision(4)) + " " + P.cur + "/kWh", "你输入的 " + (+price.toPrecision(4)) + " " + P.cur + "/度") : esc(L(P.basis_en, P.basis_zh)) + (L(P.year_en, P.year_zh) ? L(" (" + P.year_en + ")", "（" + P.year_zh + "）") : "")) + (fx && P.cur !== "CNY" ? L(". Exchange rate: 1 " + P.cur + " = " + (+fx.toPrecision(4)) + " RMB (" + P.fx_date + ")", "。汇率：1 " + P.cur + " = " + (+fx.toPrecision(4)) + " 元人民币（" + P.fx_date + "）") : "") + L(".", "。") + "</li>" : "") +
      (c.co2 ? "<li>" + L("Grid emissions: " + c.co2.kg + " kg CO₂ per kWh (" + esc(c.co2.src_en) + ", " + esc(c.co2.year_en) + ").", "电网排放：每度电 " + c.co2.kg + " kg 二氧化碳（" + esc(c.co2.src_zh) + "，" + esc(c.co2.year_zh) + (/年/.test(c.co2.year_zh) ? "" : " 年") + "）。") + "</li>" : "") +
      "<li>" + L("Not included: compressor on/off losses, limits on fresh-air use in humid or cold weather, filter loading and maintenance, sun load, demand charges. Where the unit in service already has a heat exchanger or free cooling, the saving is smaller. These are model estimates; a field trial is needed to confirm them.", "没有计入：压缩机启停损耗、潮湿或寒冷天气对新风使用的限制、滤网堵塞和维护、太阳晒、需量电费。现有空调如果已经带热交换器或新风，省的会少一些。这些是模型估算，需要现场实测确认。") + "</li>" +
      "<li>" + L("The 1 kW and 1.5 kW models carry more free-cooling capacity per kW of cooling, so their savings should scale at least in proportion to cooling capacity (estimate).", "1 kW、1.5 kW 型号每千瓦制冷量配的新风能力更大，节能数据至少可以按制冷量的比例折算（估计）。") + "</li></ul>";

    R.innerHTML = '<div class="wrap"><div class="rp-actions"><button class="pri" type="button" id="print">' + L("Print or save as PDF", "打印或存成 PDF") + '</button><a href="#check">' + L("Another city", "换一个城市") + "</a></div>" +
      '<article class="rp"><div class="rp-head"><div><div class="sub">' + L("TELCA fresh-air cabinet air conditioner · energy-saving briefing", "TELCA 新风机柜空调 · 节能简报") + "</div><h2>" + esc(nm(c)) + (LANG === "zh" ? "，" : ", ") + esc(cn(c)) + "</h2></div>" +
      '<img src="assets/logo_navy.png" alt="TELCA"></div>' +
      "<p><b>" + esc(head) + "</b>" + L(" (" + pct(s.pct[0], s.pct[1]) + " of its cooling energy).", "（空调用电的 " + pct(s.pct[0], s.pct[1]) + "）。") + "</p>" + big +
      "<h3 class=\"noprint\">" + L("Per unit, per year", "每台每年") + "</h3>" + tbl + pr +
      "<h3>" + L("Month by month", "逐月用电") + '</h3><div class="legend"><span><i style="background:#8A9BAA"></i>' + L("Conventional 3 kW cabinet AC", "常规 3 kW 机柜空调") + '</span><span><i style="background:#0081C7"></i>' + L("TELCA fresh-air AC", "TELCA 新风空调") + "</span><span>kWh</span></div>" + chart(c) +
      (w.tmin != null ? '<p class="basis">' + L("Outdoor temperature in these years: " + w.tmin.toFixed(1) + " °C to " + w.tmax.toFixed(1) + " °C, average " + w.tmean.toFixed(1) + " °C.", "这几年的室外气温：" + w.tmin.toFixed(1) + "℃ 到 " + w.tmax.toFixed(1) + "℃，平均 " + w.tmean.toFixed(1) + "℃。") + "</p>" : "") +
      "<h3>" + L("Basis of the estimates", "测算依据") + "</h3>" + basis +
      '<div class="rp-foot"><span>www.telca-cooling.com · info@telca-cooling.com · +86 136 0256 8128</span><span>' + L("Generated ", "生成于 ") + D.meta.generated + "</span></div></article></div>";
    R.hidden = false;
    document.getElementById("print").onclick = function () { window.print(); };
    var inp = document.getElementById("pr");
    if (inp) inp.onchange = function () { var v = parseFloat(inp.value); c._price = isFinite(v) && v >= 0 ? v : null; render(c); };
    document.title = nm(c) + " · " + L("TELCA energy-saving briefing", "TELCA 节能简报");
  }

  function route() {
    var m = /city=([\w-]+)/.exec(location.hash);
    if (m && D && BY[m[1]]) { render(BY[m[1]]); document.getElementById("report").scrollIntoView(); }
  }

  // ---------- 启动 ----------
  document.getElementById("lang").onclick = function () { LANG = LANG === "zh" ? "en" : "zh"; localStorage.setItem("telca_lang", LANG); applyLang(); };
  [].forEach.call(document.querySelectorAll("form[data-form]"), function (f) { f.addEventListener("submit", onSearch); });
  window.addEventListener("hashchange", route);
  applyLang();
  document.getElementById("count-hint").textContent = t("loading");
  fetch("data/cities.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d; d.cities.forEach(function (c) { BY[c.id] = c; }); fillLists(); route();
  }).catch(function () { document.getElementById("count-hint").textContent = t("load_fail"); });
  window.telca = { data: function () { return D; }, render: function (id) { render(BY[id]); } };
})();
