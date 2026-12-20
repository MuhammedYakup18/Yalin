"use strict";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  dialog = $("#dialog");
const defaults = () => ({
  version: 1,
  catalog: 2,
  interval: 120,
  started: false,
  sources: presets.map((s) => ({ ...s, on: portable ? webIds.includes(s.id) : s.on })),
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
  stream = "Hepsi",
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
      try {
        if (data) await writeData("cache", data);
      } finally {
        await writeData("prefs", prefs);
      }
    })
    .catch((e) => {
      fail(e);
      $("#toast").textContent = "Kayıt hatası. Ayarlar’dan yedek alıp boş alanı kontrol et.";
    });
  return pending;
}
function navigate(key) {
  stream = "Hepsi";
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
    (demo ? "" : button("import", "Önceki seçimlerimi aktar", "", "btn wide")) +
    '<h1>Ne okumak istersin?</h1><p>Yalnızca seçtiğin yayınlardan, otomatik güncellenen kişisel bülten. Süre ve içerik sınırı yok.</p><div class="chips wrap">' +
    Object.entries(cats)
      .map(([k, v]) => chip("categorySet", v, k, state.categories.includes(k)))
      .join("") +
    "</div><details open><summary>Başlangıç kaynakları · " +
    active.length +
    "</summary>" +
    (portable ? state.sources.filter((s) => webIds.includes(s.id)) : state.sources.slice(0, 7))
      .map((s) => row(s.name, "", sw("toggleSource", s.id, s.on, s.name)))
      .join("") +
    '</details><p class="hint">' +
    (demo
      ? "Çevrimdışı tanıtımda örnek yazılar bulunur."
      : "Seçtiğin yayınlara doğrudan bağlanılır. Siyasi içerik filtresi hata yapabilir.") +
    "</p>" +
    button("start", "Bültenimi aç " + icon("arrow"), "", "primary wide") +
    (portable
      ? '<p class="hint">Dosyayı indirip Edge veya Chrome’da aç. Önizleme ve bazı siteler canlı erişimi engelleyebilir. Çevrimdışıyken sadece seçtiğin yayınların arşiv başlıkları görünür.</p>'
      : "") +
    button("setup", "Diğer kaynakları ve kişileri seç", "", "link wide") +
    "</div></div></main>"
  );
}
const intervals = [15, 30, 60, 120, 360, 1440];
const webIds = ["f108", "f104", "f0", "f15", "f118", "f6", "f19", "f122", "f134"];
const bundles = [
  ["Yazarlar ve kanalları", ["f41", "f24", "f19", "f17", "f6", "f40"]],
  ["Türkçe teknoloji", ["f10", "f11", "f27", "f108", "f110", "f114", "f100", "f112"]],
  ["Yapay zekâ", ["f4", "f104", "f5", "f16", "f116", "f117", "f118", "f134"]],
  ["Bilim ve uzay", ["f26", "f25", "f103", "f15", "f0", "f2", "f35", "f120"]],
  ["Ekonomi", ["f8", "f12", "f102"]],
  ["Araştırmacılar ve yazarlar", ["f19", "f6", "f122", "f130", "f132", "f24"]],
  ["Bilim kanalları", ["f41", "f17", "f135", "f136", "f137", "f138", "f139", "f140"]],
];
if (portable) bundles.unshift(["Tarayıcıda denenmiş yayınlar", webIds]);
function migrate(p) {
  const prior = p.catalog ?? 1;
  if (prior < 2) {
    for (const x of presets)
      if (/^f1\d\d$/.test(x.id) && !p.sources.some((s) => s.id === x.id || s.url === x.url))
        p.sources.push({ ...x, on: false });
  }
  p.catalog = 2;
  if (!intervals.includes(p.interval)) p.interval = 120;
  return p;
}
function syncCaption() {
  return state.auto
    ? state.interval === 1440
      ? "Günde bir"
      : state.interval < 60
        ? state.interval + " dk."
        : state.interval / 60 + " sa."
    : "Elle";
}
function clock(n) {
  return new Date(n).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}
function info() {
  if (demo) return "Çevrimdışı örnek · Canlı haber almaz";
  if (busy) return progress;
  if (state.paused > Date.now()) return "Duraklatıldı";
  let active = state.sources.filter(enabled),
    err = active.filter((s) => s.error).length;
  if (!active.length) return "Etkin kaynak yok";
  if (err)
    return err === active.length
      ? "Canlı yayınlara ulaşılamadı"
      : active.filter((s) => s.last && !s.error).length +
          " / " +
          active.length +
          " yayın · " +
          err +
          " hata";
  if (active.every((s) => s.offlineFile)) return "Dosyadan alınan yayınlar";
  const waiting = active.filter((s) => !s.last).length;
  if (waiting) return waiting + " kaynak bekliyor";
  let last = Math.max(...active.map((s) => s.last));
  return "Son kontrol " + (day(last) === today() ? "" : dateShort(last) + " ") + clock(last);
}
function statusLine() {
  let active = state.sources.filter(enabled);
  if (demo)
    return (
      '<div class="syncbar demo"><div class="grow"><strong>Çevrimdışı örnek</strong><small>Bu dosya canlı yayın almaz. Seçimlerini yedekleyip kurulu sürüme taşıyabilirsin.</small></div>' +
      button("export", "Yedek al") +
      "</div>"
    );
  if (state.paused > Date.now()) return row("Duraklatıldı", "", button("resume", "Devam et"));
  return (
    '<div class="syncbar"><div class="grow"><strong id="status" role="status">' +
    esc(info()) +
    "</strong><small>" +
    active.length +
    " etkin yayın · " +
    (state.auto ? "Otomatik · " : "") +
    syncCaption() +
    "</small></div>" +
    (active.length
      ? button(
          "update",
          icon("refresh") + (busy ? "Alınıyor" : "Yenile"),
          "",
          "primary refresh" + (busy ? " working" : ""),
          "Tüm etkin kaynakları yenile",
        ).replace("<button", busy ? "<button disabled" : "<button")
      : button("packages", "Kaynak seç", "", "primary")) +
    '<progress id="progress" ' +
    (busy ? "" : "hidden") +
    ' max="' +
    Math.max(1, totalJobs) +
    '" value="' +
    doneJobs +
    '"></progress></div>' +
    (!busy && active.some((s) => s.error)
      ? '<div class="warn">' +
        (view === "rss"
          ? button("sourceTab", "Hatalı kaynakları gör", "Sorunlu", "link")
          : button("errors", "Hatalı kaynakları gör", "", "link")) +
        button("retry", "Yalnızca hatalıları dene", "", "link") +
        "</div>"
      : "") +
    browserNotice(active)
  );
}
function lineStatus(s) {
  if (!s.on) return "";
  if (social(s) && !state.social) return "Sosyal kaynaklar kapalı";
  if (demo) return "Örnek sürüm · Canlı indirme kapalı";
  if (fetching.has(s.id)) return "Alınıyor…";
  if (s.error) {
    const old = visible.filter((a) => a.sid === s.id);
    return (
      s.error +
      (old.length
        ? " · " + old.length + (old.every((a) => a.archived) ? " arşiv başlığı" : " kayıt korundu")
        : "")
    );
  }
  if (!s.last) return busy || selecting ? "Sırada" : "Yenile ile getir";
  const shown = visible.filter((a) => a.sid === s.id).length;
  const time = (day(s.last) === today() ? "" : dateShort(s.last) + " ") + clock(s.last);
  if (s.count === 0) return time + " · Yayın boş" + (shown ? " · " + shown + " eski kayıt" : "");
  let suffix =
    s.count != null && s.passed != null ? s.count + " geldi · " + s.passed + " filtreden geçti · " : "";
  return (s.offlineFile ? "XML · " : "") + time + " · " + suffix + shown + " görünür";
}
function packages() {
  const options = bundles
    .map(([label, ids], i) => {
      const members = ids.map(src).filter(Boolean),
        missing = members.filter((s) => !s.on);
      return row(
        label,
        unique(members.map((s) => s.name)).join(", "),
        missing.length ? button("bundle", "+" + missing.length + " ekle", i, "btn") : icon("check"),
      );
    })
    .join("");
  modal(
    "Kaynak koleksiyonları",
    '<p class="hint">Pakete dokunarak yayınları birlikte açabilirsin. Seçtiklerin korunur. Yayınları tek tek de kapatabilirsin.</p>' +
      options,
  );
}
function highlightsHTML(list) {
  let picks = highlights(list, state);
  if (!picks.length) return "";
  return (
    '<div class="sectionHead"><h2>' +
    icon("spark") +
    " Öne çıkanlar</h2>" +
    button("interests", "İlgi alanlarım " + icon("settings"), "", "link") +
    '</div><div class="features">' +
    picks
      .map((a) => {
        let s = src(a.sid);
        return button(
          "read",
          cover(a) +
            '<div class="featureText"><small>' +
            esc(s.person || s.name) +
            (a.archived ? " · Arşiv" : "") +
            "</small><strong>" +
            esc(a.title) +
            "</strong><span>" +
            esc(a.tags[0]) +
            " · " +
            dateShort(a.date) +
            "</span></div>",
          visible.indexOf(a),
          "feature",
        );
      })
      .join("") +
    "</div>"
  );
}
let doneJobs = 0,
  totalJobs = 0,
  queued = false,
  fetching = new Set();
function canAuto() {
  return (
    state?.started &&
    !demo &&
    state.auto &&
    !loadError &&
    state.paused <= Date.now() &&
    !selecting &&
    !document.hidden &&
    !dialog.open &&
    view !== "settings"
  );
}
function automatic() {
  if (!busy && canAuto() && state.sources.some((s) => enabled(s) && due(s, state))) update(false);
}

// The offline index is kept separate from downloaded articles and timestamps.
const archive = portable ? window.YALIN_ARCHIVE : null;
const indexCards = (archive?.stories || []).flatMap((a) => {
  const preset = presets.find((p) => p.id === a.sid);
  const cls =
    preset &&
    safeUrl(a.url) &&
    classify(a.title, a.body, a.url.split("/").slice(3).join("/"), preset.cat);
  return cls ? [{ ...a, ...cls, id: a.sid + "|" + a.url + "|" + fold(a.title), archived: true }] : [];
});
function readingPool() {
  const list = cache.filter((a) => {
    const s = src(a.sid);
    return s && enabled(s);
  });
  if (!portable) return pool(state, list);
  const downloaded = new Set(list.filter((a) => !a.archived).map((a) => a.sid));
  const known = new Set(list.map((a) => a.sid + "|" + a.url));
  for (const a of indexCards) {
    const s = src(a.sid);
    if (
      s &&
      enabled(s) &&
      (!s.last || s.error) &&
      !downloaded.has(s.id) &&
      !known.has(a.sid + "|" + a.url)
    )
      list.push(a);
  }
  return pool(state, list);
}
function browserNotice(active) {
  if (!portable || !active.length) return "";
  const n = visible.filter((a) => a.archived).length;
  const failed = active.filter((s) => s.error).length;
  const note = n
    ? "<strong>" +
      n +
      " arşiv başlığı · " +
      esc(archive.asOf) +
      "</strong><small>Dosyaya eklenmiş başlıklar. Canlı yayın alındığında o kaynağın listesi yenilenir.</small>"
    : "";
  const message =
    failed === active.length
      ? navigator.onLine === false
        ? "İnternet bağlantısı yok."
        : "Tarayıcı hiçbir yayına bağlanamadı. Ağ veya önizleme erişimi kısıtlı olabilir."
      : failed
        ? "Bazı yayınlar tarayıcıya okuma izni vermeyebilir."
        : "";
  return (
    '<div class="archiveNote">' +
    note +
    (message ? "<small>" + message + "</small>" : "") +
    '<div class="fileOptions">' +
    button("localHelp", "Windows ile getir", "", "link") +
    button("xml", "XML yükle", "", "link") +
    button("export", "Yedek al", "", "link") +
    "</div></div>"
  );
}
function localHelp() {
  modal(
    "Windows ile getir",
    '<p>Canlı ve otomatik yenileme için ZIP içindeki <strong>Windows</strong> klasörünü Edge veya Chrome’a paketlenmemiş uzantı olarak yükleyebilirsin. Seçimlerini Yedek al ile taşı.</p><h3>HTML ile devam etmek için</h3><ol><li>Yalın 1.2 ZIP paketini ayıkla. Aşağıdan <strong>Yalin-secim.txt</strong> dosyasını indir ve Yayinlari-Getir.cmd ile aynı klasöre koy.</li><li><strong>Yayinlari-Getir.cmd</strong> dosyasını çalıştır. Windows, seçtiğin hazır yayınları doğrudan indirir. Seçim değişmediyse sonraki sefer bu adımdan başla.</li><li>XML yükle ile Yayinlar klasöründeki .xml dosyalarını seç. Tümünü seçmek için Ctrl+A kullanabilirsin.</li></ol><p class="hint">Yalnızca etkin katalog kaynakları kullanılır. Sadece kendi indirdiğin XML dosyalarını yükle. Özel yayınlar için uzantıyı kullan.</p><div class="actions">' +
      button("exportIds", "Seçimi indir", "", "primary") +
      button("xml", "XML yükle") +
      "</div>",
  );
}
function selectionFile() {
  const ids = presets
    .filter((p) => {
      const s = src(p.id);
      return s && enabled(s) && s.url === p.url;
    })
    .map((p) => p.id);
  if (!ids.length) return toast("Önce hazır bir yayın seç.");
  saveFile(ids.join("\r\n") + "\r\n", "Yalin-secim.txt", "text/plain");
}
async function importXML(files) {
  if (!portable || busy || state.paused > Date.now()) return;
  let ok = 0,
    skipped = 0,
    failed = 0,
    received = 0;
  const seen = new Set();
  busy = true;
  progress = "Dosyalar okunuyor";
  try {
    for (const file of files) {
      const id = /^(f\d+)\.xml$/i.exec(file.name)?.[1].toLowerCase(),
        s = src(id);
      if (
        !s ||
        !enabled(s) ||
        seen.has(id) ||
        !presets.some((p) => p.id === id && p.url === s.url) ||
        file.size > 8000000
      ) {
        skipped++;
        continue;
      }
      const stamp = Math.min(file.lastModified || Date.now(), Date.now());
      if (s.last && s.last >= stamp) {
        skipped++;
        continue;
      }
      try {
        const { items, count } = parseFeed(await file.text(), s);
        if (!enabled(s) || src(id) !== s) {
          skipped++;
          continue;
        }
        cache = combineFeed(cache, s, items, state.saved, Date.now());
        Object.assign(s, {
          last: stamp,
          error: "",
          count,
          passed: items.length,
          offlineFile: true,
          attempt: 0,
        });
        seen.add(id);
        ok++;
        received += items.length;
      } catch {
        failed++;
      }
    }
    if (ok) await persist(true);
  } finally {
    busy = false;
    render();
    if (queued) {
      queued = false;
      if (state.auto) await update(false);
    }
  }
  toast(
    ok +
      " yayın · " +
      received +
      " uygun kayıt" +
      (skipped ? " · " + skipped + " atlandı" : "") +
      (failed ? " · " + failed + " okunamadı" : ""),
  );
}
function chooseXML() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".xml";
  input.multiple = true;
  input.onchange = () => {
    if (input.files.length) {
      dialog.close();
      importXML(Array.from(input.files)).catch(fail);
    }
  };
  input.click();
}
function render() {
  document.documentElement.dataset.theme = state.theme;
  if (!state.started) {
    app.innerHTML = intro();
    return;
  }
  visible = readingPool();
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
      return (
        statusLine() +
        empty(
          "Kimi takip etmek istersin?",
          "Bir kişinin blogunu, kanalını ve diğer yayınlarını aynı yerde oku.",
          button("persons", "Kişileri seç", "", "primary"),
        )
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
  if (view === "home" || people) head = statusLine() + head;
  if (view === "home") {
    if (stream === "Kişilerim") list = list.filter((a) => src(a.sid).person);
    if (stream === "İlgi alanlarım") list = personalized(list, state);
    if (stream === "Son 24 saat") list = list.filter((a) => a.date >= Date.now() - 86400000);
    if (stream === "Videolar") list = list.filter((a) => src(a.sid).kind === "YouTube");
    if (!q && !topic && !category && !unread && page === 0 && stream === "Hepsi")
      head += highlightsHTML(list);
    head +=
      '<div class="sectionHead"><h2>Haberler ve yazılar</h2>' +
      button("packages", icon("add") + " Kaynak ekle", "", "link") +
      "</div>";
    head +=
      '<div class="chips streams">' +
      ["Hepsi", "Kişilerim", "İlgi alanlarım", "Son 24 saat", "Videolar"]
        .map((x) => chip("stream", x, x, stream === x))
        .join("") +
      "</div>";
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
    else if (view === "home" && stream !== "Hepsi")
      cards = empty(
        "Bu seçimde içerik bulunamadı",
        "İlgi alanlarını belirleyebilir veya farklı yayınlar açabilirsin.",
        button(
          stream === "İlgi alanlarım" ? "interests" : "packages",
          stream === "İlgi alanlarım" ? "İlgi alanlarını seç" : "Yayınları keşfet",
        ),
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
        esc(s.person || s.name) +
        "</strong><span>·</span>" +
        dateShort(a.date) +
        (a.archived ? " · Arşiv" : "") +
        (a.date && Date.now() - a.date < 86400000 ? " " + clock(a.date) : "") +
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
      esc(
        a.body && a.body !== a.title
          ? a.body
          : a.archived
            ? "Bu arşiv kaydında sadece başlık ve özgün yayın bağlantısı var."
            : "Kaynak yalnızca başlık sağladı.",
      ) +
      '</div><p class="hint">' +
      (a.archived ? "Arşiv · Türkçe seçki · " : "Yayının sunduğu metin · ") +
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
  let tabs = ["Hepsi", "Etkin", "Kişiler", "Eklediklerim", "Yeni", "Sorunlu"];
  let filtered = state.sources.filter(
    (s) =>
      sourceTab === tabs[0] ||
      (sourceTab === tabs[1] && enabled(s)) ||
      (sourceTab === tabs[2] && s.person) ||
      (sourceTab === tabs[3] && s.id.startsWith("u")) ||
      (sourceTab === tabs[4] && /^f1\d\d$/.test(s.id)) ||
      (sourceTab === tabs[5] && enabled(s) && s.error),
  );
  return (
    (selecting
      ? '<div class="actions">' +
        button("nav", "Seçtiklerimle devam et " + icon("arrow"), "home", "primary") +
        "</div>"
      : statusLine()) +
    row(
      "Yayın kataloğu",
      state.sources.length +
        " kaynak · " +
        unique(state.sources.filter((s) => s.person).map((s) => s.person)).length +
        " kişi ve kanal",
      button("packages", "Toplu ekle", "", "btn"),
    ) +
    '<div class="chips">' +
    tabs.map((n) => chip("sourceTab", n, n, n === sourceTab)).join("") +
    '</div><div class="box feedlist">' +
    filtered
      .map((s) => {
        let desc =
          s.kind + " · " + cats[s.cat] + (s.person && s.person !== s.name ? " · " + s.person : "");
        let status = lineStatus(s);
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
                ? '<small data-source-status="' +
                  esc(s.id) +
                  '" class="' +
                  (s.error ? "error" : "ok") +
                  '">' +
                  esc(status) +
                  "</small>"
                : ""),
            s.id,
            "grow edit",
          ) +
          (enabled(s) && !demo && !busy && !selecting && state.paused <= Date.now()
            ? ib("single", "refresh", s.name + " yayınını yenile", s.id, "single")
            : ib("edit", "settings", "Kaynağı düzenle", s.id)) +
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
        control(
          "auto",
          "Otomatik güncelle",
          "Açılışta, uygulamaya dönünce ve açık kaldığı sürece zamanı gelen yayınları denetle.",
        ) +
        (state.auto
          ? '<label>Kontrol sıklığı<select name="interval">' +
            intervals
              .map((t) =>
                opt(
                  String(t),
                  t === 1440 ? "Günde bir" : t < 60 ? t + " dakikada bir" : t / 60 + " saatte bir",
                  String(state.interval),
                ),
              )
              .join("") +
            "</select></label>"
          : "") +
        "<small>Yenile düğmesi süreyi beklemeden çalışır. Uygulama kapalıyken indirme yapılmaz.</small>" +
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
    '<p class="hint">Yalın 1.2 · ' +
    (native ? "iPhone" : extension ? "Windows" : portable ? "Tarayıcı" : "Çevrimdışı örnek") +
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
async function update(force = false, only = null) {
  if (!state.started || loadError || state.paused > Date.now() || demo) return;
  if (busy) {
    queued = true;
    return;
  }
  const jobs = state.sources.filter((s) => enabled(s) && (!only || only(s)) && (force || due(s, state)));
  if (!jobs.length) {
    render();
    return;
  }
  const previous = new Set(visible.map((a) => a.id));
  busy = true;
  doneJobs = 0;
  totalJobs = jobs.length;
  const tick = () => {
    progress = "Yayınlar alınıyor · " + doneJobs + " / " + totalJobs;
    const status = $("#status");
    if (status) status.textContent = progress;
    const bar = $("#progress");
    if (bar) bar.value = doneJobs;
    if (view === "rss")
      for (const el of document.querySelectorAll("[data-source-status]")) {
        const s = src(el.dataset.sourceStatus);
        if (s) {
          el.textContent = lineStatus(s);
          el.className = s.error ? "error" : "ok";
        }
      }
  };
  tick();
  render();
  const pendingJobs = jobs.slice();
  async function worker() {
    while (pendingJobs.length) {
      const s = pendingJobs.shift();
      if (!enabled(s) || src(s.id) !== s) {
        doneJobs++;
        tick();
        continue;
      }
      s.attempt = Date.now();
      fetching.add(s.id);
      tick();
      try {
        const xml = await download(s.url);
        if (!enabled(s) || src(s.id) !== s) continue;
        const { items, count } = parseFeed(xml, s);
        const now = Date.now();
        cache = combineFeed(cache, s, items, state.saved, now);
        Object.assign(s, { last: now, error: "", count, passed: items.length, offlineFile: false });
      } catch (e) {
        if (enabled(s))
          s.error = /HTTP \d+|izin|RSS|XML|tarayıcı|Tarayıcı/.test(e.message)
            ? e.message
            : "Bağlanılamadı. Tekrar dene.";
      } finally {
        fetching.delete(s.id);
        doneJobs++;
        tick();
      }
    }
  }
  try {
    await Promise.all(Array.from({ length: native ? 1 : 4 }, worker));
  } finally {
    const ids = new Set([...cache, ...indexCards].map((a) => a.id));
    for (let k of ["read", "hidden"]) state[k] = state[k].filter((id) => ids.has(id));
    await persist(true);
    busy = false;
    if (view !== "settings") render();
    const added = readingPool().filter((a) => !a.archived && !previous.has(a.id)).length;
    const failures = jobs.filter((s) => s.error && enabled(s)).length;
    if (force || added || failures)
      toast(
        (added
          ? added + " yeni içerik"
          : failures === jobs.length
            ? cache.some((a) => src(a.sid) && enabled(src(a.sid)))
              ? "Önceki kayıtlar korundu"
              : "Canlı içerik alınamadı"
            : "Yeni içerik yok") + (failures ? " · " + failures + " yayın alınamadı" : ""),
      );
    if (queued) {
      queued = false;
      if (state.auto) await update(false);
    }
  }
}

// Old offline previews exported their nine example stories along with preferences.
const sampleTitles = new Set([
  "Erken evrende bir kara delik çifti",
  "Yapay zekâ ajanları kararlarını nasıl veriyor?",
  "Mobil uygulama geliştirmek için yeni araçlar",
  "Newton’ın hareket yasalarını gündelik hayatta gözlemlemek",
  "Uluslararası yatırım pozisyonu verileri",
  "Mistral’ın yeni yapay zekâ modelleri",
  "Balinalar deniz ekosistemini nasıl besliyor?",
  "OLED ekranlarda parlaklık nasıl ölçülür?",
  "Haftalık faiz istatistikleri",
]);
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
  orig.catalog = p.catalog || 1;
  orig.interval = p.interval;
  migrate(orig);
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
  const preview =
    data.cache.length > 0 &&
    !p.sources.some((s) => s.last) &&
    data.cache.every((a) => sampleTitles.has(a.title));
  if (preview) {
    for (let k of ["saved", "read", "hidden"]) orig[k] = [];
  }
  for (let a of preview ? [] : data.cache) {
    let s = next.find((s) => s.id === a.sid);
    if (!s || !safeUrl(a.url) || typeof a.title !== "string" || typeof a.body !== "string") continue;
    let cls = classify(a.title, a.body, a.url.split("/").slice(3).join("/"), s.cat);
    if (cls)
      articles.push({
        sid: s.id,
        title: a.title,
        body: a.body,
        archived: !!a.archived,
        url: a.url,
        date: Number(a.date) || 0,
        id:
          typeof a.id === "string" && a.id.startsWith(s.id + "|" + a.url + "|")
            ? a.id
            : s.id + "|" + a.url + "|" + fold(a.title),
        ...cls,
      });
  }
  return { prefs: orig, cache: articles };
}
let restored = null;
document.addEventListener("change", (e) => {
  if (e.target.name === "interval" && intervals.includes(+e.target.value)) {
    state.interval = +e.target.value;
    persist();
    toast("Kontrol sıklığı kaydedildi");
  }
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
    if (!busy && item.on && !selecting && state.auto && (changed || !old || old.error))
      update(true, (x) => x.id === item.id);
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
      "xml",
      "import",
      "restore",
      "remove",
      "delete",
      "wipe",
      "pause",
      "sleep",
      "bundle",
      "setting",
      "new",
    ].includes(k)
  ) {
    toast("Önce yayınların alınmasını bekle.");
    return;
  }
  try {
    switch (k) {
      case "localHelp":
        return localHelp();
      case "exportIds":
        return selectionFile();
      case "xml":
        return chooseXML();
      case "nav":
        navigate(v);
        if (selecting && ["home", "people", "compass"].includes(v)) {
          selecting = false;
          if (state.auto) update(false);
          else render();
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
      case "stream":
        stream = v;
        topic = category = q = "";
        unread = false;
        page = 0;
        break;
      case "interests":
        navigate("compass");
        return;
      case "errors":
        navigate("rss");
        sourceTab = "Sorunlu";
        break;
      case "retry":
        return update(true, (x) => !!x.error);
      case "single":
        if (s && extension && s.id.startsWith("u") && !(await permit(s.url)))
          return toast("Erişim izni verilmedi.");
        return update(true, (x) => x.id === v);
      case "packages":
        return packages();
      case "bundle": {
        const members = bundles[+v][1].map(src).filter((x) => x && !x.on);
        members.forEach((x) => (x.on = true));
        dialog.close();
        persist();
        render();
        if (!selecting && state.auto && !demo) update(false);
        toast(
          members.length +
            " kaynak eklendi" +
            (!state.social && members.some(social) ? " · Sosyal kaynaklar ayarlardan kapalı" : ""),
        );
        return;
      }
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
        if (a.archived) {
          cache = cache.filter((x) => x.id !== a.id);
          if (state.saved.includes(a.id)) cache.push(a);
          persist(true);
        } else persist();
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
        if ((v === "auto" || (v === "social" && state.social)) && state.auto && !selecting) update();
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
        return await backup({
          prefs: state,
          cache: demo && !state.sources.some((s) => s.last) ? [] : cache,
        });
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
        if (state.auto) await update(false);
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
    state = migrate((await readData("prefs")) || defaults());
    cache = (await readData("cache")) || [];
    if (demo && !state.started && typeof example !== "undefined") {
      state.started = true;
      cache = example.flatMap((x) => parseFeed(x.xml, src(x.sid)).items);
      persist(true);
    }
    render();
    app.removeAttribute("aria-busy");
    if (canAuto()) await update();
  } catch (e) {
    loadError = true;
    app.textContent =
      "Yalın yerel verileri açamadı. Depolama iznini ve boş alanı kontrol et. " + e.message;
    console.error(e);
  }
}
// Timer checks eligibility only. No polling while the user is reading a story.
document.addEventListener("visibilitychange", automatic);
window.addEventListener("focus", automatic);
window.addEventListener("online", automatic);
setInterval(automatic, 60000);

boot();
