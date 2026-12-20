"use strict";
// Pure feed, safety and ranking functions. No analytics or API credentials.
const cats = { ai: "Yapay zekâ", tech: "Teknoloji", sci: "Bilim", eco: "Ekonomi" };
const kinds = [
  "Haber",
  "Blog",
  "Makale",
  "Veri",
  "YouTube",
  "GitHub",
  "Bluesky",
  "Mastodon",
  "Podcast",
  "Bülten",
];
const fold = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u200B-\u200D\uFEFF]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const words = (s) =>
  String(s || "")
    .split(/[,;\n]/)
    .map(fold)
    .filter(Boolean);
const match = (text, list) => list.some((k) => text.includes(k));
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const unique = (a) => Array.from(new Set(a));
function safeUrl(input, base) {
  try {
    let u = new URL(input, base),
      h = u.hostname;
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      !h.includes(".") ||
      /^[\d.]+$|\.(local|localhost|internal|home|test)$|\.$/i.test(h) ||
      /(^|\.)(x\.com|twitter\.com|instagram\.com|tiktok\.com|facebook\.com|t\.co)$/i.test(h)
    )
      return "";
    u.hash = "";
    return u.href;
  } catch {
    return "";
  }
}
function address(type, val) {
  let v = val.trim();
  if (type === "YouTube" && /^UC[\w-]{22}$/.test(v))
    v = "https://www.youtube.com/feeds/videos.xml?channel_id=" + v;
  if (type === "GitHub" && /^[\w.-]+\/[\w.-]+$/.test(v))
    v = "https://github.com/" + v + "/releases.atom";
  if (type === "Bluesky" && /^@?[a-z0-9.-]+\.[a-z]+$/i.test(v))
    v = "https://bsky.app/profile/" + v.replace(/^@/, "") + "/rss";
  if (type === "Mastodon" && /^@?[\w.-]+@[\w.-]+$/.test(v)) {
    let [user, host] = v.replace(/^@/, "").split("@");
    v = "https://" + host + "/@" + user + ".rss";
  }
  return safeUrl(v);
}
const blocked =
  /\b(?:siyas|referandum|anayasa|parlamento|kabine|secmen|yolsuz|sorusturma|ab komisyon|ideoloj|ideolog|halk oylamasi|agitasyon|provokasyon|white house|ballot|european commission|elected|invasion|genocide|politik|politic|geopolit|secim|sandik|iktidar|muhalefet|propaganda|protest|baskan|bakan|hukumet|devlet baskan|cumhurbaskan|meclis|milletvekil|tbmm|belediye|valilik|kayyum|parti(?:si|ler|li|den|ye|nin|miz|\b)|party\b|miting|koalisyon|diploma[st]|yaptirim|ambargo|darbe|multeci|gocmen|tartis|kutuplas|polemik|atism|skandal|kriz|boykot|tepki cek|tepki gos|tepkiler|elesti[r]|sucla|kavga|gerilim|isyan|hakaret|tehdit|cinayet|tecavuz|taciz|siddet|nefret|teror|savas|catis|saldir|asker|ordu\b|savunma sanayi|muhimmat|silah|bomba|fuze|siha|bayraktar|aselsan|roketsan|f 16|nato|casus|gozalti|tutuk|mahkeme|yargi|dava\b|istifa|din\b|dini\b|islam|hristiyan|yahudi|mezhep|irkci|kumar|bahis|magazin\b|dedikodu|reklam|sponsor|indirim|kupon|son dakika|sok\b|iddia|skandal|komplo|propagand|election|electoral|minister|senator|senate|congress|parliament|president|government|democrat|republican|campaign|diplomacy|sanction|immigration|activism|controvers|outrage|backlash|debate|scandal|dispute|conflict|terror|extremis|war\b|warfare|military|army\b|weapon|missile|defense|defence|attack|violence|killed|shooting|racis|religio|lawsuit|accused|outrage|gambling|rumour|rumor|breaking news|advertisement|trump|biden|musk\b|putin|zelensk|erdogan|imamoglu|kilicdaroglu|bahceli|netanyahu|israil|israel|gazze|gaza|filistin|palestin|ukrayna|ukrain|hamas|ak parti|akp\b|chp\b|mhp\b|dem parti|pkk\b)/;
const subjects = [
  [
    "Yapay zekâ",
    "ai",
    /\b(yapay zeka|artificial intelligence|deepseek|gemma|llama|pytorch|tensorflow|makineli ogrenme|buyuk dil|uretken model|yapay sinir|goruntu isleme|dogal dil isleme|fine tuning|inference|reasoning model|diffusion model|neurips|rag\b|agent harness|model context protocol|codex|grok\b|copilot|multimodal|ai\b|openai|anthropic|claude|gemini|gpt|chatgpt|microgpt|llms?\b|language model|dil model|neural net|sinir ag|deepmind|qwen|deep learning|makine ogren|machine learning|agentic|mistral|ollama|hugging face|transformer model)/,
  ],
  [
    "Uzay",
    "sci",
    /\b(uzay|yildiz|asteroi|evren|evrende|gezegen|teleskop|galaksi|uydu|kara delik|gunes sistemi|nasa|spacex|roket|jupiter|saturn|yorunge|samanyolu|astronaut|exoplanet|astronomi|space|lunar|orbit|galax|planet|astronom|black hole|mars\b|webb\b|cosmic|stars?\b|uranus)/,
  ],
  [
    "Fizik ve matematik",
    "sci",
    /\b(fizik|kuantum|matematik|kimya|kimyasal|molekul|sayilar|sayi kume|newton|mol\b|hareket yasa|parcacik|iletken|atom|quantum|physics|chemical|chemistry|geometri|cebir|teorem|istatistik|olasili[kğ]|calculus|algebra|equation|geometry|probability|superconduct|particle|math|photon|gravity|molecule)/,
  ],
  [
    "Yaşam bilimleri",
    "sci",
    /\b(bilim|arastirma|ekosistem|okyanus|beyin|biyolo|genetik|hucre|doku\b|gozyasi|balina|deniz|orman|hayvan|bitki|evrim|flamingo|iklim|saglik|hastali|bakteri|biyoteknoloji|noro|evrimsel|canli tur|organizma|bagisiklik|mikrop|bacteria|organism|oxygen|hearts?\b|photosynthesis|fungi|immune|biotech|genomic|medical|cognitive|genetic|cancer|microbi|arkeolo|dinozor|fosil|virus|protein|dna\b|rna\b|biology|research|neuron|science|brain|health|cell\b|ecology|evolution|climate|ocean|genome)/,
  ],
  [
    "Donanım",
    "tech",
    /\b(donanim|bilisim|5g\b|6g\b|ram\b|ssd\b|kamera|tablet|xiaomi|huawei|macbook|qualcomm|snapdragon|grafik kart|anakart|akilli gozluk|laptop|semiconductor|raspberry pi|islemci|ekran|akilli saat|telefon|android|iphone|ipad|apple|bilgisayar|samsung|dizustu|cip\b|bellek|monitor|nvidia|amd\b|intel\b|gpu|cpu|hardware|chip|oled|laptop|smartphone)/,
  ],
  [
    "Yazılım",
    "tech",
    /\b(yazilim|sistem tasarim|backend|frontend|web gelistir|algoritma|kodlama|kubernetes|docker|typescript|react\b|open source|data science|veri bilimi|veri analiz|veri muhendis|saas|erp\b|cloud computing|architecture pattern|database|debugging|scripting|swift\b|postgres|devops|refactor|computer science|algorithm|software engineering|uygulama|gelistirici|programlama|acik kaynak|github|linux|android|windows|ios\b|macos|tarayici|siber|veri taban|veritabani|internet|teknoloji|software|technology|database|dataset|datasette|python|javascript|open source|developer|coding|programming|api\b|sql|rust\b|safari|chrome|microsoft|google|mozilla)/,
  ],
  [
    "Enerji ve robotik",
    "tech",
    /\b(robot|otomasyon|elektrikli|otomobil|batarya|enerji|gunes panel|ruzgar turbin|sarj|sensor|pil\b|hidrojen|energy|battery|electric|solar|automation|aerospace)/,
  ],
  [
    "Girişimler",
    "eco",
    /\b(girisim|startup|yatirim al|ecommerce|kitle fonlamasi|fintech|e ticaret|yatirim turu|venture capital|funding)/,
  ],
  [
    "Ekonomik veriler",
    "eco",
    /\b(ekonomi|enflasyon|faiz|istihdam|issizli|ihracat|ithalat|sanayi|uretim|tuketici|finans|tuik|tcmb|banka|yatirim|doviz|oden?meler|kredi|parasal|likidite|tasarruf|mevduat|cari acik|sermaye|borsa|tu(fe|ik)|gayrisafi|maliyet|piyasa|ihrac|emek verimliligi|kapasite kullanim|is gucu|hasila|gsyh|makroekonom|stagflasyon|central bank|stock market|supply chain|recession|tahvil|fiyat endeks|perakende|cari islem|buyume|dis ticaret|econom|inflation|interest rate|monetary|gdp\b|employment|finance|investment|productivity)/,
  ],
];
function topics(title, body) {
  let tags = subjects.filter((t) => t[2].test(title)).map((t) => t[0]);
  if (!tags.length) tags = subjects.filter((t) => t[2].test(body.slice(0, 1050))).map((t) => t[0]);
  return tags;
}
function classify(title, body, extra = "", sourceCat = "tech") {
  let t = fold(title),
    b = fold(body),
    scan = t + " " + b + " " + fold(extra);
  if (
    /\b(filmi|dizisi|devam filmi|film fragman|bim market|son dakika|futbol|skor|ünlu|unlu oyuncu|dedikodu|alisveris|kupon|kampanya|tikla|kacirma|dizi oner|celebrity|box office|football|premier league|netflix)\b/.test(
      t,
    )
  )
    return null;
  if (!t || blocked.test(scan) || /\b(shorts|reels|retweet|rt)\b/.test(scan)) return null;
  let tags = topics(t, b);
  if (!tags.length) return null;
  let cat = subjects.find((a) => a[0] === tags[0])[1];
  if (sourceCat === "eco" && tags.includes("Ekonomik veriler")) cat = "eco";
  return { tags, cat };
}
function plain(raw) {
  let s = String(raw || "")
    .replace(/<(style|script|svg|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|li|div|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  const m = {
    nbsp: " ",
    amp: "&",
    quot: '"',
    apos: "'",
    lt: "<",
    gt: ">",
    ndash: "–",
    mdash: "—",
    rsquo: "’",
    lsquo: "‘",
    ldquo: "“",
    rdquo: "”",
    hellip: "…",
  };
  return s
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (_, v) => {
      if (v[0] !== "#") return m[v] || " ";
      let n = parseInt(v.slice(v[1] === "x" ? 2 : 1), v[1] === "x" ? 16 : 10);
      return n > 0 && n <= 1114111 ? String.fromCodePoint(n) : " ";
    })
    .replace(/[ \t\r]+/g, " ")
    .replace(/ *\n[\n ]*/g, "\n")
    .trim();
}
function stamp(s) {
  let month = "oca sub mar nis may haz tem agu eyl eki kas ara".split(" ");
  let a = s.trim().match(/^(\d+) (\S+) (\d{4}) (\d\d:\d\d:\d\d)$/);
  if (a && month.includes(fold(a[2])))
    return Date.UTC(+a[3], month.indexOf(fold(a[2])), +a[1], ...a[4].split(":").map(Number)) - 10800000;
  let n = Date.parse(s);
  return Number.isFinite(n) ? n : 0;
}
function parseFeed(xml, src) {
  if (!xml || xml.length > 8000000 || /<!DOCTYPE|<!ENTITY/i.test(xml))
    throw Error("Desteklenmeyen XML veya çok büyük dosya");
  let d = new DOMParser().parseFromString(xml.trim(), "application/xml");
  if (
    d.getElementsByTagName("parsererror").length ||
    !["rss", "feed", "rdf"].includes(d.documentElement.localName.toLowerCase())
  )
    throw Error("Geçerli RSS veya Atom bulunamadı");
  // Only direct feed entries are parsed, HTML embedded in a description is never inserted into the page.
  let entries = Array.from(d.getElementsByTagNameNS("*", "item")).concat(
    Array.from(d.getElementsByTagNameNS("*", "entry")),
  );
  let items = [];
  for (let el of entries) {
    let kids = Array.from(el.children),
      find = (n) => kids.find((x) => x.localName === n),
      get = (n) => find(n)?.textContent.trim() || "";
    let link = kids.find(
      (x) => x.localName === "link" && (!x.hasAttribute("rel") || x.getAttribute("rel") === "alternate"),
    );
    let raw = link?.getAttribute("href") || link?.textContent.trim() || get("guid");
    if (!raw || /\/shorts\//i.test(raw)) continue;
    let url = safeUrl(raw.replace(/^http:/i, "https:"), src.url);
    if (!url) continue;
    let desc =
      get("description") ||
      get("summary") ||
      el.getElementsByTagNameNS("*", "description")[0]?.textContent ||
      "";
    let full = get("encoded") || get("content"),
      title = plain(get("title")).replace(/\s+/g, " ");
    if (src.id === "f26" && desc.includes("field--name-body"))
      desc = desc
        .split("field--name-body")
        .pop()
        .split(">Body</div>")
        .pop()
        .split("field--name-")[0]
        .replace(/^[^<]{0,140}>/, "");
    let body = plain(full.length > desc.length ? full : desc);
    if (!title && body) title = body.split("\n")[0].slice(0, 135);
    if (!title) continue;
    let extra =
      kids
        .filter((x) => x.localName === "category")
        .map((x) => x.getAttribute("term") || x.textContent)
        .join(" ") +
      " " +
      plain(desc) +
      " " +
      plain(full) +
      " " +
      url.split("/").slice(3).join("/");
    let cls = classify(title, body, extra, src.cat);
    if (!cls) continue;
    let date = stamp(get("pubDate") || get("published") || get("date") || get("updated"));
    if (!date && get("published")) date = stamp(get("updated"));
    if (date > Date.now() + 86400000) date = 0;
    let id = src.id + "|" + url + "|" + fold(title);
    items.push({ id, sid: src.id, title, body, url, date, ...cls });
  }
  return { items, count: entries.length };
}
function allowed(item, source, state) {
  if (!source?.on || !state.categories.includes(item.cat) || state.hidden.includes(item.id))
    return false;
  if (!state.exclude && !source.exclude && !source.include) return true;
  const s = fold(item.title + " " + item.body + " " + item.url);
  return (
    !match(s, words(state.exclude)) &&
    !match(s, words(source.exclude)) &&
    (!words(source.include).length || match(s, words(source.include)))
  );
}
function pool(state, cache) {
  let result = [],
    links = new Set(),
    names = new Set();
  let sources = new Map(state.sources.map((s) => [s.id, s]));
  for (let a of cache.slice().sort((x, y) => y.date - x.date)) {
    let key = fold(a.title),
      link = a.url.split("?utm_")[0];
    if (!allowed(a, sources.get(a.sid), state) || links.has(link) || (key.length > 25 && names.has(key)))
      continue;
    result.push(a);
    links.add(link);
    names.add(key);
  }
  return result;
}
function coverage(list, now = Date.now()) {
  let week = 604800000;
  return subjects
    .map(([name]) => {
      let relevant = list.filter((x) => x.tags.includes(name)),
        cur = relevant.filter((x) => x.date >= now - week && x.date <= now);
      let prev = relevant.filter((x) => x.date >= now - 2 * week && x.date < now - week).length;
      return {
        name,
        total: relevant.length,
        n: cur.length,
        reach: unique(cur.map((a) => a.sid)).length,
        delta: cur.length - prev,
      };
    })
    .filter((x) => x.total)
    .sort((a, b) => b.reach - a.reach || b.n - a.n || b.total - a.total);
}
function personalized(list, state) {
  let weights = new Map();
  if (state.behavior)
    for (let a of list) {
      let w = Number(state.read.includes(a.id)) + 3 * Number(state.saved.includes(a.id));
      for (let k of a.tags) weights.set(k, (weights.get(k) || 0) + w);
    }
  let score = (a) =>
    a.tags.reduce((n, k) => n + (weights.get(k) || 0) + (state.favorites.includes(k) ? 20 : 0), 0);
  return list
    .filter((a) => score(a) > 0 && !state.read.includes(a.id))
    .sort((a, b) => score(b) - score(a) || b.date - a.date);
}

// Stable identities keep read and saved flags intact when a publisher edits a headline.
function combineFeed(cache, s, items, saved, now) {
  const others = [],
    prior = new Map(),
    ids = new Set();
  for (const a of cache) {
    if (a.sid !== s.id) others.push(a);
    else prior.set(a.url, a);
  }
  const next = [];
  for (const a of items) {
    if (ids.has(a.url)) continue;
    ids.add(a.url);
    const prev = prior.get(a.url);
    next.push({ ...a, id: prev?.id || a.id, received: prev ? prev.received || 0 : now });
  }
  for (const a of prior.values())
    if (!ids.has(a.url) && (saved.includes(a.id) || (!a.archived && a.date > now - 14 * 86400000)))
      next.push(a);
  return others.concat(next);
}
function due(s, prefs, now = Date.now()) {
  if (!s.on || !prefs.auto || prefs.paused > now) return false;
  if (s.error && s.attempt && now - s.attempt < Math.min(30, prefs.interval) * 60000) return false;
  return (
    !s.last ||
    now - s.last >= prefs.interval * 60000 ||
    (prefs.interval === 1440 && new Date(s.last).toDateString() !== new Date(now).toDateString())
  );
}
function highlights(list, prefs, now = Date.now()) {
  const chosen = [],
    used = new Set(),
    seen = new Set(prefs.read);
  const byId = new Map(prefs.sources.map((s) => [s.id, s]));
  const candidates = list.filter((a) => !seen.has(a.id));
  const author = (a) => byId.get(a.sid)?.person || a.sid;
  const recent = candidates.filter((a) => a.date > now - 7 * 86400000);
  const base =
    recent.length < 3
      ? candidates
      : new Set(recent.map(author)).size >= 3
        ? recent
        : candidates.filter((a) => a.date > now - 30 * 86400000);
  const key = words(prefs.projects);
  const featuredPool = new Set(base);
  const priority = personalized(list, prefs).filter((a) => featuredPool.has(a));
  function pick(pool) {
    const a =
      pool.find((a) => !used.has(author(a)) && !chosen.some((b) => b.cat === a.cat)) ||
      pool.find((a) => !used.has(author(a))) ||
      (pool === base ? pool.find((a) => !chosen.includes(a)) : null);
    if (a && chosen.length < 3) {
      chosen.push(a);
      used.add(author(a));
    }
  }
  if (key.length) pick(base.filter((a) => match(fold(a.title + " " + a.body.slice(0, 500)), key)));
  if (priority.length) pick(priority);
  pick(base.filter((a) => byId.get(a.sid)?.person));
  for (let i = 0; i < 3; i++) pick(base);
  return chosen;
}
