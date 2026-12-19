"use strict";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  dialog = $("#dialog");
const defaults = () => ({
  version: 1,
  started: false,
  sources: JSON.parse(JSON.stringify(presets)),
  categories: Object.keys(cats),
  exclude: "",
  favorites: [],
  read: [],
  saved: [],
  hidden: [],
  behavior: false,
  social: true,
  auto: true,
  theme: "light",
  projects: "",
  paused: 0,
});
let state,
  cache = [],
  visible = [],
  view = "home",
  category = "",
  mode = "Sana özel",
  topic = "",
  person = "",
  page = 0,
  q = "",
  unread = false,
  busy = false,
  progress = "",
  toastTimer,
  selected = null,
  sourceTab = "Hepsi",
  loadError = false;
const pages = {
  home: "Bültenim",
  compass: "Keşfet",
  people: "Kişiler",
  bookmark: "Kaydedilenler",
  rss: "Kaynaklar",
  settings: "Ayarlar",
};
const social = (s) => ["YouTube", "Mastodon", "Bluesky"].includes(s.kind);
const enabled = (s) => s.on && (state.social || !social(s));
const src = (id) => state.sources.find((s) => s.id === id);
const day = (n) => new Date(n).toLocaleDateString("tr-TR");
const today = () => day(Date.now());
const dateLabel = (n, long = false) =>
  n
    ? new Date(n).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: long ? "long" : "short",
        year: long || new Date(n).getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
        ...(long ? { weekday: "long" } : {}),
      })
    : "Tarih yok";
const dateShort = (n) =>
  !n
    ? "Tarih yok"
    : day(n) === today()
      ? "Bugün"
      : day(n) === day(Date.now() - 86400000)
        ? "Dün"
        : dateLabel(n);
const toggle = (arr, k) => (arr.includes(k) ? arr.filter((x) => x !== k) : arr.concat(k));
const button = (act, label, val = "", cl = "btn", aria = "") =>
  '<button type="button" data-act="' +
  act +
  '" data-v="' +
  esc(val) +
  '" class="' +
  cl +
  '"' +
  (aria ? ' aria-label="' + esc(aria) + '" title="' + esc(aria) + '"' : "") +
  ">" +
  label +
  "</button>";
const ib = (act, k, title, v = "", cl = "") => button(act, icon(k), v, "ib " + cl, title);
const sw = (act, val, on, title) =>
  button(act, "<span></span>", val, "switch " + (on ? "on" : ""), title).replace(
    'type="button"',
    'type="button" role="switch" aria-checked="' + on + '"',
  );
const checked = (val) => (val ? " checked" : "");
const chip = (act, name, v, active) => button(act, esc(name), v, "chip " + (active ? "active" : ""));
const opt = (v, t, s) =>
  '<option value="' + esc(v) + '"' + (v === s ? " selected" : "") + ">" + esc(t) + "</option>";
const group = (label, inner) => '<section class="box"><h2>' + label + "</h2>" + inner + "</section>";
const row = (title, desc, control) =>
  '<div class="row"><div class="grow"><strong>' +
  esc(title) +
  "</strong>" +
  (desc ? "<small>" + esc(desc) + "</small>" : "") +
  "</div>" +
  control +
  "</div>";
function toast(msg) {
  let el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3800);
}
function modal(title, html) {
  dialog.innerHTML =
    "<header><strong>" +
    esc(title) +
    "</strong>" +
    ib("close", "close", "Kapat") +
    '</header><div class="inner">' +
    html +
    "</div>";
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("locked");
  dialog.scrollTop = 0;
}
dialog.addEventListener("close", () => document.body.classList.remove("locked"));
dialog.addEventListener("click", (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
});
function fail(e) {
  console.warn(e);
  toast("İşlem tamamlanamadı. " + String(e.message || e).slice(0, 110));
}
let selecting = false;
let pending = Promise.resolve();
function persist(all = false) {
  if (loadError) return;
  let prefs = JSON.parse(JSON.stringify(state)),
    data = all ? cache.slice() : null;
  pending = pending
    .then(async () => {
      if (data) await writeData("cache", data);
      await writeData("prefs", prefs);
    })
    .catch((e) => {
      fail(e);
      $("#toast").textContent = "Kayıt hatası. Ayarlar’dan yedek alıp boş alanı kontrol et.";
    });
  return pending;
}
function navigate(key) {
  view = key;
  page = 0;
  topic = category = person = q = "";
  unread = false;
  sourceTab = "Hepsi";
  mode = "Sana özel";
  dialog.close();
  render();
  scrollTo(0, 0);
}
function navigation() {
  return (
    "<nav>" +
    Object.entries(pages)
      .map(([k, v]) =>
        button("nav", icon(k) + "<span>" + v + "</span>", k, "nav " + (view === k ? "active" : ""), v),
      )
      .join("") +
    "</nav>"
  );
}
function intro() {
  let active = state.sources.filter(enabled);
  return (
    '<main class="welcome"><div class="paper"><div class="introArt">' +
    scene() +
    '</div><div class="introBody">' +
    brand +
    '<h1>Ne okumak istersin?</h1><p>Yalnızca seçtiğin yayınlardan, günde bir kez hazırlanan kişisel bülten. Süre ve içerik sınırı yok.</p><div class="chips wrap">' +
    Object.entries(cats)
      .map(([k, v]) => chip("categorySet", v, k, state.categories.includes(k)))
      .join("") +
    "</div><details open><summary>Başlangıç kaynakları · " +
    active.length +
    "</summary>" +
    state.sources
      .slice(0, 7)
      .map((s) => row(s.name, "", sw("toggleSource", s.id, s.on, s.name)))
      .join("") +
    '</details><p class="hint">' +
    (demo
      ? "Çevrimdışı tanıtımda örnek yazılar bulunur."
      : "Seçtiğin yayınlara doğrudan bağlanılır. Filtre, gündem ve tartışma içeren yazıları elemeye çalışır. Hata yapabilir.") +
    "</p>" +
    button("start", "Bültenimi aç " + icon("arrow"), "", "primary wide") +
    button("setup", "Diğer kaynakları ve kişileri seç", "", "link wide") +
    "</div></div></main>"
  );
}
function info() {
  if (demo) return "Çevrimdışı örnek";
  if (busy) return progress;
  if (state.paused > Date.now()) return "Duraklatıldı";
  let active = state.sources.filter(enabled),
    err = active.filter((s) => s.error).length;
  if (err) return err + " kaynağa ulaşılamadı";
  if (!active.length) return "Kaynak seç";
  if (active.some((s) => !s.last || day(s.last) !== today())) return "Güncelleme bekliyor";
  return "Bugünkü bülten hazır";
}
function render() {
  document.documentElement.dataset.theme = state.theme;
  if (!state.started) {
    app.innerHTML = intro();
    return;
  }
  visible = pool(
    state,
    cache.filter((a) => {
      let s = src(a.sid);
      return s && enabled(s);
    }),
  );
  let body = view === "settings" ? settings() : view === "rss" ? sources() : reader();
  app.innerHTML =
    "<aside>" +
    brand +
    navigation() +
    '<div class="foot">' +
    icon("shield") +
    ' Yalnızca bu cihazda</div></aside><main><div class="mobile">' +
    brand +
    ib("nav", "settings", "Ayarlar", "settings") +
    '</div><div class="top"><div><span class="date">' +
    dateLabel(Date.now(), true) +
    "</span><h1>" +
    pages[view] +
    '</h1></div><div class="tools">' +
    (view === "rss" || view === "people"
      ? button("new", icon("add") + " Ekle", view, "primary")
      : view === "settings"
        ? ""
        : ib("search", "search", "Bültende ara")) +
    "</div></div>" +
    body +
    '<div class="space"></div></main><div class="bottom">' +
    navigation() +
    "</div>";
}
function empty(title, desc, btn = "") {
  return (
    '<div class="empty">' +
    icon("home") +
    "<h2>" +
    esc(title) +
    "</h2><p>" +
    esc(desc) +
    "</p>" +
    btn +
    "</div>"
  );
}
function statusLine() {
  return (
    '<div class="status">' +
    icon("shield") +
    '<span id="status">' +
    esc(info()) +
    "</span>" +
    (!demo &&
    !busy &&
    state.sources.some((s) => enabled(s) && (s.error || day(s.last || 0) !== today())) &&
    state.paused <= Date.now()
      ? button(
          "update",
          state.sources.some((s) => enabled(s) && s.last) ? "Eksikleri getir" : "Bülteni getir",
          "",
          "link",
        )
      : "") +
    "</div>"
  );
}
function reader() {
  const saved = view === "bookmark",
    people = view === "people",
    discover = view === "compass";
  let list = visible.slice(),
    head = "",
    rail = "",
    caption = "";
  if (saved)
    list = list
      .filter((a) => state.saved.includes(a.id))
      .sort((a, b) => state.saved.indexOf(b.id) - state.saved.indexOf(a.id));
  if (people) {
    let names = unique(state.sources.filter((s) => enabled(s) && s.person).map((s) => s.person));
    head =
      '<div class="chips">' +
      chip("person", "Herkes", "", !person) +
      names.map((n) => chip("person", n, n, n === person)).join("") +
      "</div>";
    list = list.filter((a) => src(a.sid).person && (!person || src(a.sid).person === person));
    if (!names.length)
      return empty(
        "Kimi takip etmek istersin?",
        "Bir kişinin blogunu, kanalını ve diğer yayınlarını aynı yerde oku.",
        button("persons", "Kişileri seç", "", "primary"),
      );
    head += row(
      person || "Takip ettiklerin",
      names.length + " kişi · " + list.length + " içerik",
      button("persons", "Düzenle", "", "link"),
    );
  }
  if (discover) {
    let modes = ["Sana özel", "Popüler", "Yükselen", "Projelerim"];
    head = '<div class="chips">' + modes.map((m) => chip("mode", m, m, m === mode)).join("") + "</div>";
    if (mode === modes[0]) {
      list = personalized(list, state);
      caption =
        "Seçtiğin ilgi alanları" +
        (state.behavior ? " ve bu cihazda açıp kaydettiğin yazılar" : "") +
        " kullanılır. Okudukların burada tekrarlanmaz.";
      head +=
        '<div class="chips wrap fav">' +
        subjects.map(([n]) => chip("fav", n, n, state.favorites.includes(n))).join("") +
        "</div>";
    } else if (mode === modes[3]) {
      list = list.filter((a) => match(fold(a.title + " " + a.body), words(state.projects)));
      caption =
        "Proje anahtar kelimelerinle eşleşenler. " +
        (state.projects || "Ayarlar’dan kelime ekleyebilirsin.");
      head += button("nav", "Kelimeleri düzenle", "settings", "link");
    } else {
      let popular = mode === modes[1];
      let data = coverage(list).filter((x) => (popular ? x.reach >= 2 : x.delta > 0 && x.n >= 2));
      if (!popular) data.sort((a, b) => b.delta - a.delta);
      caption = popular
        ? "Son 7 günde en az iki seçili yayının işlediği konular. Sıralama, farklı kaynak sayısına göre yapılır."
        : "Son 7 günün yayın sayısı ile önceki 7 gün arasındaki fark. Yalnızca cihazdaki içerikler sayılır.";
      head +=
        '<div class="chips wrap fav">' +
        data
          .map((x) =>
            chip(
              "topic",
              x.name + " · " + (popular ? x.reach + " kaynak" : "+" + x.delta),
              x.name,
              topic === x.name,
            ),
          )
          .join("") +
        "</div>";
      let keys = data.map((x) => x.name),
        rank = (a) => keys.findIndex((k) => a.tags.includes(k));
      list = list
        .filter((a) => a.date >= Date.now() - 604800000 && a.date <= Date.now() && rank(a) >= 0)
        .sort((a, b) => rank(a) - rank(b));
    }
    head += '<p class="hint">' + esc(caption) + "</p>";
  }
  if (view === "home") {
    head =
      '<div class="banner">' +
      scene() +
      '<div><span class="eyebrow">GÜNLÜK SEÇKİ</span><h2>' +
      state.sources.filter(enabled).length +
      " kaynaktan<br>kişisel bültenin</h2>" +
      statusLine() +
      "</div></div>";
  }
  if (state.paused > Date.now() && !saved)
    return empty(
      "Bülten duraklatıldı",
      dateLabel(state.paused, true) + " tarihinde devam edecek.",
      button("resume", "Şimdi devam et", "", "primary"),
    );
  if (!discover)
    head +=
      '<div class="chips categories">' +
      chip("cat", "Tümü", "", !category) +
      Object.entries(cats)
        .filter(([k]) => state.categories.includes(k))
        .map(([k, v]) => chip("cat", v, k, category === k))
        .join("") +
      "</div>";
  if (category) list = list.filter((a) => a.cat === category);
  if (topic) list = list.filter((a) => a.tags.includes(topic));
  if (q)
    list = list.filter((a) =>
      fold(a.title + " " + a.body + " " + src(a.sid).name + " " + src(a.sid).person).includes(fold(q)),
    );
  if (unread) list = list.filter((a) => !state.read.includes(a.id));
  if (q || topic)
    head +=
      '<div class="chips">' +
      button("clear", esc(q || topic) + " " + icon("close"), "", "chip active") +
      "</div>";
  if (!discover)
    head +=
      '<div class="between"><strong>' +
      list.length +
      " içerik</strong>" +
      button(
        "unread",
        (unread ? icon("check") : "") + " Okunmayanlar",
        "",
        "link " + (unread ? "selected" : ""),
      ) +
      "</div>";
  let n = 12,
    last = Math.max(0, Math.ceil(list.length / n) - 1);
  page = Math.min(page, last);
  let cards = list
    .slice(page * n, (page + 1) * n)
    .map((a) => article(a, visible.indexOf(a)))
    .join("");
  if (!cards) {
    if (busy) cards = empty("Bültenin hazırlanıyor", "Seçili yayınlar doğrudan cihazına indiriliyor.");
    else if (q || topic || unread || category)
      cards = empty(
        "Eşleşen yazı yok",
        "Filtreleri temizleyerek diğer içeriklere dönebilirsin.",
        button("clear", "Filtreleri temizle"),
      );
    else if (saved)
      cards = empty(
        "Henüz kayıtlı yazı yok",
        "Bir yazının ayraç simgesine dokun. Etkin kaynaklardaki kayıtların burada görünür.",
      );
    else if (discover)
      cards = empty("Henüz eşleşme yok", "İlgi alanlarını veya etkin kaynaklarını değiştirebilirsin.");
    else
      cards = empty(
        "Gösterilecek içerik yok",
        "Kaynak durumunu ve filtrelerini kontrol edebilirsin.",
        button("nav", "Kaynaklara bak", "rss", "primary"),
      );
  } else
    cards +=
      '<div class="end">' +
      (page ? button("page", icon("left") + " Önceki", page - 1) : "") +
      (last ? "<span>" + (page + 1) + " / " + (last + 1) + "</span>" : "") +
      (page < last
        ? button("page", "Sonraki " + icon("right"), page + 1)
        : "<strong>Bu kadar. İyi günler.</strong>") +
      "</div>";
  if (view === "home") {
    let data = coverage(visible)
      .filter((x) => x.n)
      .slice(0, 5);
    rail =
      (data.length
        ? group(
            icon("trend") + " Bu hafta",
            data
              .map((x) =>
                button("topic", "<span>" + esc(x.name) + "</span><b>" + x.n + "</b>", x.name, "trend"),
              )
              .join("") + "<small>Kaynaklarındaki içerik sayısı</small>",
          )
        : "") +
      group(
        icon("rss") + " Yayınlarım",
        state.sources
          .filter(enabled)
          .slice(0, 5)
          .map((s) => '<div class="line">' + mark(s) + "<span>" + esc(s.name) + "</span></div>")
          .join("") + button("nav", "Kaynakları düzenle " + icon("arrow"), "rss", "link"),
      );
  }
  return (
    '<div class="layout"><div class="column">' +
    head +
    '<div class="stories">' +
    cards +
    "</div></div>" +
    (rail ? '<div class="rail">' + rail + "</div>" : "") +
    "</div>"
  );
}
function mark(s) {
  let label = s.name.startsWith("AA ")
    ? "AA"
    : s.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toLocaleUpperCase("tr-TR");
  return '<span class="mark ' + s.cat + '">' + esc(label) + "</span>";
}
function article(a, i) {
  let s = src(a.sid),
    saved = state.saved.includes(a.id),
    read = state.read.includes(a.id);
  return (
    '<article class="' +
    (read ? "seen" : "") +
    '">' +
    button(
      "read",
      '<div class="meta">' +
        mark(s) +
        "<strong>" +
        esc(s.name) +
        "</strong><span>·</span>" +
        dateShort(a.date) +
        (read ? icon("check") : "") +
        "</div><h3>" +
        esc(a.title) +
        "</h3>" +
        (a.body && a.body !== a.title ? "<p>" + esc(a.body.slice(0, 325)) + "</p>" : "") +
        '<div class="meta"><span class="label ' +
        a.cat +
        '">' +
        cats[a.cat] +
        "</span>" +
        (s.kind !== "Haber" ? esc(s.kind) : "") +
        (a.tags[0] !== cats[a.cat] ? esc(a.tags[0]) : "") +
        "</div>",
      i,
      "story",
    ) +
    button(
      "save",
      icon("bookmark", saved),
      i,
      "ib save " + (saved ? "selected" : ""),
      saved ? "Kaydı kaldır" : "Kaydet",
    ) +
    "</article>"
  );
}
function detail(i) {
  let a = visible[i];
  if (!a) return;
  selected = a;
  if (!state.read.includes(a.id)) {
    state.read.push(a.id);
    persist();
  }
  let s = src(a.sid),
    saved = state.saved.includes(a.id);
  modal(
    cats[a.cat],
    '<div class="meta">' +
      mark(s) +
      esc(s.name) +
      " · " +
      dateLabel(a.date) +
      "</div><h2>" +
      esc(a.title) +
      '</h2><div class="reading">' +
      esc(a.body && a.body !== a.title ? a.body : "Kaynak yalnızca başlık sağladı.") +
      '</div><p class="hint">Yayının sunduğu metin · ' +
      esc(new URL(a.url).hostname) +
      '</p><div class="actions">' +
      button("visit", "Kaynağa git " + icon("out"), "", "primary") +
      button("detailSave", icon("bookmark", saved) + (saved ? " Kayıtlı" : " Kaydet")) +
      '</div><div class="actions">' +
      button("hide", "Bunu gizle", "", "link") +
      button("markUnread", "Okunmadı işaretle", "", "link") +
      button("edit", "Filtrele", s.id, "link") +
      "</div>",
  );
}
function sources() {
  let tabs = ["Hepsi", "Etkin", "Kişiler", "Eklediklerim"];
  let filtered = state.sources.filter(
    (s) =>
      sourceTab === tabs[0] ||
      (sourceTab === tabs[1] && enabled(s)) ||
      (sourceTab === tabs[2] && s.person) ||
      (sourceTab === tabs[3] && s.id.startsWith("u")),
  );
  return (
    (selecting
      ? '<div class="actions">' +
        button("nav", "Seçtiklerimle devam et " + icon("arrow"), "home", "primary") +
        "</div>"
      : statusLine()) +
    '<div class="chips">' +
    tabs.map((n) => chip("sourceTab", n, n, n === sourceTab)).join("") +
    '</div><div class="box feedlist">' +
    filtered
      .map((s) => {
        let desc =
          s.kind + " · " + cats[s.cat] + (s.person && s.person !== s.name ? " · " + s.person : "");
        let status =
          s.on && social(s) && !state.social
            ? "Sosyal kaynaklar kapalı"
            : !s.on
              ? ""
              : s.error
                ? s.error
                : s.last
                  ? dateShort(s.last) +
                    " · " +
                    cache.filter((a) => a.sid === s.id && allowed(a, s, state)).length +
                    " içerik"
                  : "Henüz alınmadı";
        return (
          '<div class="row">' +
          mark(s) +
          button(
            "edit",
            "<strong>" +
              esc(s.name) +
              "</strong><small>" +
              esc(desc) +
              "</small>" +
              (status
                ? '<small class="' + (s.error ? "error" : "ok") + '">' + esc(status) + "</small>"
                : ""),
            s.id,
            "grow edit",
          ) +
          ib("edit", "settings", "Kaynağı düzenle", s.id) +
          sw("toggleSource", s.id, s.on, s.name + " · " + s.kind) +
          "</div>"
        );
      })
      .join("") +
    (!filtered.length ? "<p>Burada henüz bir kaynak yok.</p>" : "") +
    '</div><p class="hint">Kaynak adına dokunarak dahil edilecek ve gizlenecek kelimeleri belirleyebilirsin. Bir yayın birden fazla konudan içerik getirebilir. Gösterilecek konuları Ayarlar’dan seç.</p>'
  );
}
const field = (label, key, value, placeholder = "", required = false) =>
  "<label>" +
  esc(label) +
  '<input name="' +
  key +
  '" value="' +
  esc(value) +
  '" placeholder="' +
  esc(placeholder) +
  '" ' +
  (required ? "required" : "") +
  ' autocomplete="off"></label>';
function editor(id, forPerson = false) {
  let s = src(id) || {
    name: "",
    url: "",
    person: "",
    include: "",
    exclude: "",
    cat: "tech",
    kind: forPerson ? "Blog" : "Haber",
  };
  modal(
    id ? "Kaynağı düzenle" : forPerson ? "Kişi ekle" : "Kaynak ekle",
    '<form id="sourceForm" data-id="' +
      esc(id) +
      '">' +
      field("Yayın adı", "name", s.name, "Örn. Araştırma günlüğü", true) +
      field("Kişi", "person", s.person, "Aynı isimdeki yayınlar birleşir", forPerson) +
      '<div class="duo"><label>Tür<select name="kind">' +
      kinds.map((k) => opt(k, k, s.kind)).join("") +
      '</select></label><label>Ana konu<select name="cat">' +
      Object.entries(cats)
        .map(([k, v]) => opt(k, v, s.cat))
        .join("") +
      "</select></label></div>" +
      field("HTTPS yayın adresi veya kimlik", "url", s.url, "https://…/feed.xml", true) +
      '<small id="addrHelp"></small>' +
      field("Yalnızca bunlardan biri geçerse", "include", s.include, "robot, uzay, yazılım") +
      field("Şu kelimeleri gizle", "exclude", s.exclude, "oyun, otomobil") +
      '<p class="hint">Virgülle ayır. Boş bırakırsan ek kural uygulanmaz. Siyaset ve tartışma filtresi her zaman açık.</p><div class="actions"><button class="primary" type="submit">Kaydet</button>' +
      (id ? button("remove", "Kaynağı sil", id, "danger") : "") +
      '</div><small class="error" id="formError"></small></form>',
  );
  if (id && !id.startsWith("u")) {
    let f = $("#sourceForm");
    f.elements.url.readOnly = true;
    f.elements.kind.disabled = true;
  }
  addressHint();
}
function addressHint() {
  let help = {
    YouTube: "UC ile başlayan kanal kimliği veya kanalın Atom adresi.",
    GitHub: "Depo sahibi/depo adı. Örnek: ollama/ollama",
    Bluesky: "Profil adı. Örnek: simonwillison.net",
    Mastodon: "Örnek: @kullanıcı@mastodon.social",
  };
  $("#addrHelp").textContent =
    help[$("#sourceForm").elements.kind.value] ||
    "RSS veya Atom bağlantısını gir. Ana sayfa bağlantısı çalışmaz.";
}
function settings() {
  let control = (k, t, d) => row(t, d, sw("setting", k, state[k], t));
  return (
    group(
      "Okuma tercihleri",
      '<div class="chips wrap">' +
        Object.entries(cats)
          .map(([k, v]) => chip("categorySet", v, k, state.categories.includes(k)))
          .join("") +
        "</div>" +
        control("auto", "Günde bir kez getir", "Günün ilk açılışında. Sürekli yenileme yok.") +
        control(
          "social",
          "Sosyal kaynaklar",
          "YouTube, Mastodon ve Bluesky yayınlarını birlikte yönet.",
        ) +
        control(
          "behavior",
          "Okuma geçmişinden öğren",
          "Açtığın ve kaydettiğin konulara Keşfet’te öncelik ver. Veriler bu cihazda kalır.",
        ) +
        row("Görünüm", "", button("theme", state.theme === "dark" ? "Açık tema" : "Koyu tema")),
    ) +
    group(
      "İçerik filtreleri",
      '<p class="hint">Siyaset, çatışma, tartışma ve reklam sözcükleri taranır. Konusu belirlenemeyen içerikler gösterilmez. Kelime filtresi hata yapabilir ve dış bağlantılardaki sayfaları kapsamaz.</p><form id="filterForm">' +
        field("Tüm kaynaklarda gizle", "exclude", state.exclude, "kripto, futbol, oyun") +
        field("Projelerim için ara", "projects", state.projects, "otomasyon, e-ticaret, API") +
        '<small>Kelimeleri virgülle ayır. Bunlar sadece bu cihazda aranır.</small><button class="primary">Filtreleri kaydet</button></form>',
    ) +
    group(
      "Yerel veriler",
      row(
        "Cihazlar arası aktarım",
        "Yedek, kaynakları, filtreleri, geçmişi ve çevrimdışı metinleri içerir. Otomatik eşitleme yok.",
        "",
      ) +
        '<div class="actions">' +
        button("export", "Yedek al") +
        button("import", "Yedek yükle") +
        "</div>" +
        row("Okuma geçmişi", state.read.length + " kayıt", button("forget", "Temizle", "", "link")) +
        row(
          "Gizlediğim yazılar",
          state.hidden.length + " içerik",
          button("unhide", "Geri getir", "", "link"),
        ) +
        row(
          "Bülteni duraklat",
          state.paused > Date.now()
            ? dateLabel(state.paused, true) + " tarihine kadar"
            : "Bültenin içeriği ve süresi sınırsız.",
          state.paused > Date.now() ? button("resume", "Devam et") : button("pause", "Duraklat"),
        ) +
        button("reset", "Tüm yerel verileri sil", "", "danger"),
    ) +
    '<p class="hint">Yalın 1.0 · ' +
    (native ? "iPhone" : extension ? "Windows" : "Çevrimdışı örnek") +
    " · Reklamsız ve yapay zekâsız. Kaynaklara doğrudan bağlanılır. X ve Instagram bağlı değil.</p>"
  );
}
function confirmBox(title, text, cmd, val = "") {
  modal(
    title,
    "<p>" +
      esc(text) +
      '</p><div class="actions">' +
      button("close", "Vazgeç") +
      button(cmd, "Onayla", val, "primary") +
      "</div>",
  );
}
async function update(force = false) {
  if (busy || !state.started || state.paused > Date.now() || demo) return;
  let jobs = state.sources.filter(
    (s) =>
      enabled(s) && (!s.last || day(s.last) !== today()) && (force || day(s.attempt || 0) !== today()),
  );
  if (!jobs.length) {
    render();
    return;
  }
  busy = true;
  let done = 0;
  const tick = () => {
    progress = "Yayınlar alınıyor · " + done + " / " + jobs.length;
    if ($("#status")) $("#status").textContent = progress;
  };
  tick();
  render();
  let pendingJobs = jobs.slice();
  async function worker() {
    while (pendingJobs.length) {
      let s = pendingJobs.shift();
      s.attempt = Date.now();
      if (!enabled(s) || src(s.id) !== s) continue;
      try {
        let xml = await download(s.url),
          { items, count } = parseFeed(xml, s);
        if (!enabled(s) || src(s.id) !== s) continue;
        let keep = new Set(items.map((a) => a.id));
        let cutoff = Date.now() - 14 * 86400000;
        cache = cache
          .filter(
            (a) =>
              a.sid !== s.id || (!keep.has(a.id) && (state.saved.includes(a.id) || a.date > cutoff)),
          )
          .concat(items);
        s.last = Date.now();
        s.error = "";
        s.count = count;
      } catch (e) {
        s.error = /HTTP \d+|izin|RSS|XML/.test(e.message) ? e.message : "Bağlanılamadı. Tekrar dene.";
      }
      done++;
      tick();
    }
  }
  try {
    await Promise.all(Array.from({ length: native ? 1 : 4 }, worker));
  } finally {
    busy = false;
    let ids = new Set(cache.map((a) => a.id));
    for (let k of ["read", "hidden"]) state[k] = state[k].filter((id) => ids.has(id));
    await persist(true);
    render();
    if (jobs.some((s) => s.error)) toast("Bazı yayınlar alınamadı. Önceki içerikler korundu.");
  }
}
function restore(raw) {
  let data = JSON.parse(raw),
    p = data.prefs,
    orig = defaults(),
    next = [];
  if (
    !p ||
    p.version !== 1 ||
    !Array.isArray(p.sources) ||
    !Array.isArray(data.cache) ||
    !Array.isArray(p.categories)
  )
    throw Error("Yalın yedeği gerekli");
  for (let s of p.sources) {
    let preset = presets.find((x) => x.id === s.id);
    if (
      (!preset && !/^u[0-9]+$/.test(s.id)) ||
      !safeUrl(s.url) ||
      (preset && preset.url !== s.url) ||
      next.some((x) => x.id === s.id) ||
      !kinds.includes(s.kind) ||
      !Object.hasOwn(cats, s.cat)
    )
      throw Error("Geçersiz kaynak");
    let o = {};
    for (let k of ["id", "url", "kind", "cat", "name", "person", "include", "exclude"]) {
      if (typeof s[k] !== "string") throw Error("Bozuk kaynak");
      o[k] = s[k];
    }
    if (preset) o.kind = preset.kind;
    o.on = !!s.on;
    o.last = Math.min(Number(s.last) || 0, Date.now());
    next.push(o);
  }
  orig.sources = next;
  for (let k of ["read", "saved", "hidden", "categories", "favorites"])
    orig[k] = p[k].filter((v) => typeof v === "string");
  orig.categories = orig.categories.filter((v) => Object.hasOwn(cats, v));
  if (!orig.categories.length) throw Error("Eksik konu");
  for (let k of ["exclude", "projects"]) orig[k] = String(p[k] || "");
  for (let k of ["social", "behavior", "auto"]) orig[k] = !!p[k];
  orig.paused = Math.max(0, Math.min(Number(p.paused) || 0, Date.now() + 30 * 86400000));
  orig.theme = p.theme === "dark" ? "dark" : "light";
  orig.started = true;
  let articles = [];
  for (let a of data.cache) {
    let s = next.find((s) => s.id === a.sid);
    if (!s || !safeUrl(a.url) || typeof a.title !== "string" || typeof a.body !== "string") continue;
    let cls = classify(a.title, a.body, a.url.split("/").slice(3).join("/"), s.cat);
    if (cls)
      articles.push({
        sid: s.id,
        title: a.title,
        body: a.body,
        url: a.url,
        date: Number(a.date) || 0,
        id: s.id + "|" + a.url + "|" + fold(a.title),
        ...cls,
      });
  }
  return { prefs: orig, cache: articles };
}
let restored = null;
document.addEventListener("change", (e) => {
  if (e.target.name === "kind") addressHint();
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  let form = e.target,
    f = form.elements;
  if (form.id === "filterForm") {
    state.exclude = f.exclude.value.trim();
    state.projects = f.projects.value.trim();
    persist();
    render();
    toast("Filtreler kaydedildi");
    return;
  }
  if (form.id === "searchForm") {
    q = f.query.value.trim();
    page = 0;
    dialog.close();
    render();
    return;
  }
  if (form.id !== "sourceForm") return;
  let old = src(form.dataset.id),
    id = old?.id || "u" + Date.now(),
    kind = f.kind.value,
    url = address(kind, f.url.value);
  let error = $("#formError"),
    name = f.name.value.trim();
  if (!name || !url) {
    error.textContent = "Yayın adını ve geçerli bir HTTPS adresi veya kimlik gir.";
    return;
  }
  if (state.sources.some((s) => s.url === url && s.id !== id)) {
    error.textContent = "Bu kaynak zaten listede.";
    return;
  }
  if (busy && old?.url !== url) {
    error.textContent = "İndirme tamamlanınca tekrar dene.";
    return;
  }
  try {
    if (
      extension &&
      !presets.some((p) => permissionOrigin(p.url) === permissionOrigin(url)) &&
      !(await permit(url))
    ) {
      error.textContent = "Bu adrese erişim izni gerekiyor.";
      return;
    }
    let changed = old && url !== old.url;
    if (changed && cache.some((a) => a.sid === id)) {
      error.textContent = "İçeriği olan kaynağın adresi değiştirilemez. Yeni bir kaynak ekle.";
      return;
    }
    let item = {
      ...(changed ? {} : old),
      id,
      name,
      kind,
      url,
      person: f.person.value.trim(),
      cat: f.cat.value,
      include: f.include.value.trim(),
      exclude: f.exclude.value.trim(),
      on: old?.on ?? true,
    };
    if (old) Object.assign(old, item);
    else state.sources.push(item);
    if (changed) {
      old.last = 0;
      old.attempt = 0;
      old.error = "";
    }
    dialog.close();
    page = 0;
    persist();
    render();
    toast(demo ? "Örnekte canlı bağlantı kapalı" : "Kaynak kaydedildi");
    if (!busy && item.on && !selecting && state.auto && (changed || !old || old.error)) update(true);
  } catch (err) {
    error.textContent = err.message;
  }
});
document.addEventListener("click", async (e) => {
  let b = e.target.closest("[data-act]");
  if (!b) return;
  const k = b.dataset.act,
    v = b.dataset.v,
    s = src(v);
  if (
    busy &&
    [
      "reset",
      "import",
      "restore",
      "remove",
      "delete",
      "wipe",
      "pause",
      "sleep",
      "toggleSource",
      "setting",
      "new",
    ].includes(k)
  ) {
    toast("Önce yayınların alınmasını bekle.");
    return;
  }
  try {
    switch (k) {
      case "nav":
        navigate(v);
        if (selecting && ["home", "people", "compass"].includes(v)) {
          selecting = false;
          if (state.auto) update(false);
        }
        return;
      case "close":
        dialog.close();
        return;
      case "setup":
        selecting = true;
        if (demo) cache = example.flatMap((x) => parseFeed(x.xml, src(x.sid)).items);
        state.started = true;
        persist();
        navigate("rss");
        return;
      case "start":
        if (demo) cache = example.flatMap((x) => parseFeed(x.xml, src(x.sid)).items);
        state.started = true;
        persist();
        navigate("home");
        return update(true);
      case "update":
        selecting = false;
        return update(true);
      case "persons":
        navigate("rss");
        sourceTab = "Kişiler";
        break;
      case "sourceTab":
        sourceTab = v;
        break;
      case "cat":
        category = v;
        page = 0;
        break;
      case "categorySet":
        if (state.categories.length === 1 && state.categories.includes(v)) {
          toast("En az bir konu seç.");
          return;
        }
        state.categories = toggle(state.categories, v);
        persist();
        break;
      case "mode":
        mode = v;
        topic = "";
        page = 0;
        break;
      case "person":
        person = v;
        page = 0;
        break;
      case "topic":
        topic = topic === v ? "" : v;
        page = 0;
        category = "";
        break;
      case "fav":
        state.favorites = toggle(state.favorites, v);
        persist();
        page = 0;
        break;
      case "page":
        page = +v;
        scrollTo(0, 0);
        break;
      case "unread":
        unread = !unread;
        page = 0;
        break;
      case "search":
        modal(
          "İçeriklerde ara",
          '<form id="searchForm">' +
            field("Başlık, metin veya yayın", "query", q, "Arama yap") +
            '<button class="primary wide">Ara</button></form>',
        );
        $("#searchForm input").focus();
        return;
      case "clear":
        q = topic = category = "";
        page = 0;
        unread = false;
        break;
      case "read":
        return detail(+v);
      case "save":
      case "detailSave": {
        let a = k === "save" ? visible[+v] : selected;
        state.saved = toggle(state.saved, a.id);
        persist();
        toast(state.saved.includes(a.id) ? "Kaydedildi" : "Kayıt kaldırıldı");
        if (k === "detailSave") dialog.close();
        break;
      }
      case "hide":
        state.hidden.push(selected.id);
        dialog.close();
        persist();
        break;
      case "markUnread":
        state.read = state.read.filter((id) => id !== selected.id);
        dialog.close();
        persist();
        break;
      case "visit":
        return confirmBox(
          "Yalın’dan ayrılıyorsun",
          new URL(selected.url).hostname +
            " açılacak. Dış sayfalarda filtreler, yorum ve öneri engelleri uygulanmaz.",
          "visitNow",
        );
      case "visitNow":
        dialog.close();
        return await visit(selected.url);
      case "new":
        return editor("", v === "people");
      case "edit":
        return editor(v);
      case "remove":
        return confirmBox(
          "Kaynağı sil",
          s.name + " ve bu kaynağın kayıtlı içerikleri cihazdan silinecek.",
          "delete",
          v,
        );
      case "delete":
        state.sources = state.sources.filter((x) => x.id !== v);
        cache = cache.filter((x) => x.sid !== v);
        for (let key of ["saved", "read", "hidden"])
          state[key] = state[key].filter((id) => !id.startsWith(v + "|"));
        persist(true);
        dialog.close();
        break;
      case "toggleSource":
        if (
          !s.on &&
          extension &&
          !presets.some((p) => permissionOrigin(p.url) === permissionOrigin(s.url)) &&
          !(await permit(s.url))
        )
          return toast("Erişim izni verilmedi.");
        s.on = !s.on;
        persist();
        render();
        if (s.on && state.started && enabled(s) && state.auto && !selecting) update(false);
        return;
      case "setting":
        state[v] = !state[v];
        persist();
        if (v === "social" && state.social && state.auto) update();
        break;
      case "theme":
        state.theme = state.theme === "dark" ? "light" : "dark";
        persist();
        break;
      case "unhide":
        state.hidden = [];
        persist();
        break;
      case "forget":
        return confirmBox(
          "Geçmişi temizle",
          "Okunma işaretleri silinir. Kaydedilenler korunur.",
          "forgotten",
        );
      case "forgotten":
        state.read = [];
        dialog.close();
        persist();
        break;
      case "pause":
        return modal(
          "Bülteni duraklat",
          '<p>Kaydedilenleri okumaya devam edebilirsin.</p><div class="actions">' +
            [1, 7, 30].map((d) => button("sleep", d + " gün", d)).join("") +
            "</div>",
        );
      case "sleep":
        state.paused = Date.now() + Number(v) * 86400000;
        dialog.close();
        persist();
        navigate("home");
        return;
      case "resume":
        state.paused = 0;
        persist();
        navigate("home");
        if (state.auto) update();
        return;
      case "export":
        return await backup({ prefs: state, cache });
      case "import":
        restored = restore(await chooseFile());
        return confirmBox(
          "Yedeği yükle",
          restored.prefs.sources.length +
            " kaynak ve " +
            restored.cache.length +
            " yazı yerel verilerin yerini alacak. Yalnızca kendi yedeğini yükle. Özel yayınlara yeniden erişim izni gerekebilir.",
          "restore",
        );
      case "restore":
        selecting = false;
        state = restored.prefs;
        cache = restored.cache;
        restored = null;
        await persist(true);
        navigate("home");
        return;
      case "reset":
        return confirmBox(
          "Tüm verileri sil",
          "Kaynaklar, kayıtlar, geçmiş, filtreler ve cihazdaki haberler silinir. Bu işlem geri alınamaz.",
          "wipe",
        );
      case "wipe":
        selecting = false;
        state = defaults();
        cache = [];
        selected = restored = null;
        await persist(true);
        navigate("home");
        return;
    }
    render();
  } catch (err) {
    fail(err);
  }
});
dialog.addEventListener("close", () => {
  if (state?.started) render();
});
async function boot() {
  try {
    state = (await readData("prefs")) || defaults();
    cache = (await readData("cache")) || [];
    if (demo && !state.started && typeof example !== "undefined") {
      state.started = true;
      cache = example.flatMap((x) => parseFeed(x.xml, src(x.sid)).items);
      persist(true);
    }
    render();
    app.removeAttribute("aria-busy");
    if (state.started && state.auto) await update();
  } catch (e) {
    loadError = true;
    app.textContent =
      "Yalın yerel verileri açamadı. Depolama iznini ve boş alanı kontrol et. " + e.message;
    console.error(e);
  }
}
// A tab or a WebView may still be open on the next day. Never refresh on a timer.
document.addEventListener("visibilitychange", () => {
  if (
    document.hidden ||
    !state?.started ||
    !state.auto ||
    dialog.open ||
    selecting ||
    busy ||
    view !== "home"
  )
    return;
  if (
    state.sources.some(
      (s) => enabled(s) && day(s.last || 0) !== today() && day(s.attempt || 0) !== today(),
    )
  )
    update(false);
});
boot();
