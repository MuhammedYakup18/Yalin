// Run with Node.js and Playwright. The two host adapters are simulated, no network.
const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const feeds = JSON.parse(read("src/sources.json"));
const code = JSON.parse(read("iPhone/Yalin.scriptable")).script;
assert.equal(read("iPhone/Yalin.js"), code);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const run = new AsyncFunction(
  "FileManager",
  "WebView",
  "Request",
  "DocumentPicker",
  "Safari",
  "Script",
  code,
);
let disk = new Map(),
  backup = "",
  errors = [],
  fetches = 0;
const fm = {
  local: () => fm,
  libraryDirectory: () => "/local",
  joinPath: (a, b) => a + "/" + b,
  fileExists: (f) => disk.has(f),
  createDirectory: () => {},
  writeString: (k, v) => disk.set(k, v),
  readString: (f) => disk.get(f),
  move: (a, b) => {
    disk.set(b, disk.get(a));
    disk.delete(a);
  },
  remove: (k) => disk.delete(k),
};
const doc = {
  exportString: (s) => (backup = s),
  open: () => {
    disk.set("json", backup);
    return ["json"];
  },
};
const getXml = (i, title, body = "Bilim ve teknoloji") =>
  "<item><title>" +
  title +
  "</title><link>https://okur.org/" +
  i +
  "</link><description>" +
  body +
  "</description><pubDate>" +
  new Date().toUTCString() +
  "</pubDate></item>";
function fixture(n) {
  return (
    "<rss><channel>" +
    getXml(n + "/1", "Yapay zekâ aracı " + n) +
    getXml(n + "/2", "Yapay zekâ ve seçim gündemi") +
    getXml(n + "/3", "Yeni teleskop " + n, "Meclis tartışması") +
    getXml(n + "/4", "Yeni fizik araştırması " + n) +
    getXml(n + "/5", "İşlemci teknolojisi " + n) +
    getXml(n + "/6", "Dünya mutfağı", "Tarifler") +
    "</channel></rss>"
  );
}
function get(url) {
  ++fetches;
  const id = feeds.find((s) => s.url === url)?.id || "custom";
  return fixture(id);
}
class Request {
  constructor(url) {
    this.url = url;
    this.response = { statusCode: 200 };
  }
  async loadString() {
    return get(this.url);
  }
}
async function ios(b) {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.on("pageerror", (e) => errors.push(e));
  page.setDefaultTimeout(4500);
  let done;
  class WebView {
    loadHTML(s) {
      return page.setContent(s);
    }
    present() {
      return new Promise((resolve) => (done = resolve));
    }
    evaluateJavaScript(s, cb) {
      return cb ? page.evaluate("new Promise((completion)=>{" + s + "})") : page.evaluate(s);
    }
  }
  let running = run(fm, WebView, Request, doc, { open: () => {} }, { complete: () => {} });
  running.catch((e) => errors.push(e));
  await page.waitForSelector("#app:not([aria-busy])");
  return {
    p: page,
    end: async () => {
      await page.evaluate("pending");
      done();
      await running;
      await page.close();
    },
  };
}
async function main() {
  let browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    let { p, end } = await ios(browser);
    let click = async (k, v) =>
      p
        .locator('[data-act="' + k + '"]' + (v !== undefined ? '[data-v="' + v + '"]' : "") + ":visible")
        .first()
        .click();
    let val = (x) => p.evaluate(x);
    await click("start");
    await p.waitForFunction(() => !busy && visible.length > 0);
    assert.equal(await val("visible.length"), 18);
    assert.equal(fetches, 6);
    assert.equal(await val("document.documentElement.scrollWidth<=innerWidth"), true);
    await click("page", 1);
    assert.equal(await p.locator("article").count(), 6);
    await click("page", 0);
    await click("cat", "ai");
    assert.equal(await p.locator("article").count(), 6);
    await click("save");
    await click("read");
    await click("close");
    await click("unread");
    assert.equal(await p.locator("article").count(), 5);
    await click("nav", "bookmark");
    assert.equal(await p.locator("article").count(), 1);
    await click("nav", "compass");
    await click("mode", "Popüler");
    assert.equal(await val('document.querySelectorAll("article").length'), 12);
    await click("mode", "Yükselen");
    await click("mode", "Sana özel");
    await click("fav", "Yapay zekâ");
    assert.equal(await p.locator("article").count(), 5);
    await click("nav", "people");
    await click("persons");
    await click("toggleSource", "f17");
    await p.waitForFunction(() => !busy);
    await click("nav", "people");
    assert.equal(await p.locator("article").count(), 3);
    await click("new");
    await p.fill("[name=name]", "Yeni blog");
    await p.fill("[name=person]", "Örnek kişi");
    await p.fill("[name=url]", "https://okur.org/feed");
    await p.fill("[name=include]", "fizik");
    await p.click("#sourceForm button[type=submit]");
    await p.waitForFunction(() => !busy);
    await click("person", "Örnek kişi");
    assert.equal(await p.locator("article").count(), 1);
    await click("nav", "settings");
    await click("theme");
    await click("setting", "behavior");
    await click("setting", "social");
    await p.fill("[name=exclude]", "işlemci");
    await p.fill("[name=projects]", "teleskop");
    await p.click("#filterForm button");
    assert.equal(await val("visible.length"), 13);
    await click("export");
    await p.waitForTimeout(100);
    assert.equal(JSON.parse(backup).prefs.saved.length, 1);
    await click("reset");
    await click("wipe");
    await p.waitForSelector("[data-act=start]");
    await click("setup");
    await click("nav", "settings");
    await click("import");
    await click("restore");
    await p.waitForFunction(() => state.saved.length === 1);
    assert.equal(await val("state.exclude"), "işlemci");
    assert.equal(await val("visible.length"), 13);
    let count = fetches;
    await end();
    ({ p, end } = await ios(browser));
    assert.equal(await val("visible.length"), 13);
    assert.equal(fetches, count);
    assert.equal(await val("state.theme"), "dark");
    await click("search");
    await p.fill("[name=query]", "yapay zeka");
    await p.click("#searchForm button");
    assert.equal(await p.locator("article").count(), 6);
    await click("clear");
    await click("read");
    await click("hide");
    assert.equal(await val("visible.length"), 12);
    await val(
      "state.sources.forEach(s=>s.last=1);download=async()=>{throw Error('offline')};update(true)",
    );
    assert.equal(await val("visible.length"), 12);
    assert.match(await val("info()"), /ulaşılamadı/);
    let result = await p.evaluate(() => {
      const s = presets[0];
      const atom =
        '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Yeni fizik araştırması</title><link href="https://okur.org/a"/><updated>2025-01-01T01:02:00Z</updated></entry></feed>';
      const rejects = [
        "Yapay zekâ ve SİYASET",
        "Teknolojik seçim sonuçları",
        "AI presidential election",
        "Fizik ve savaş",
        "Ekonomi tartışmaları",
        "Bakanın robotu",
        "Yapay zekâ ve muhalefet",
        "Çatışma ve uzay",
        "Ekonomi ve POLEMİK",
        "Bilim ve terör",
      ];
      let bad = false;
      try {
        parseFeed("<html></html>", s);
      } catch {
        bad = true;
      }
      return [
        parseFeed(atom, s).items.length,
        bad,
        rejects.every((x) => !classify(x, "")),
        !!classify("Quantum particle physics", ""),
        !safeUrl("javascript:alert(1)"),
        !safeUrl("https://127.0.0.1/test"),
        !safeUrl("https://x.com/a"),
        !safeUrl("https://foo.local/test"),
        !!address("Bluesky", "example.org"),
        !!address("YouTube", "UCXUPKJO5MZQN11PqgIvyuvQ"),
        !!address("Mastodon", "@someone@example.org"),
        !!address("GitHub", "foo/bar"),
      ];
    });
    assert.ok(result.every(Boolean), JSON.stringify(result));
    await end();
    console.log(
      "PASS · iPhone host simulation, local files, filters, personalization, update, backup, reset, offline, navigation",
    );
    p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    p.on("pageerror", (e) => errors.push(e));
    const folder = "Windows/";
    const html = read(folder + "index.html")
      .replace(
        /<script src="(.*?)"><\/script>/g,
        (_, name) =>
          "<script>" +
          read(folder + name).replace(
            'const extension = location.protocol === "chrome-extension:";',
            "const extension=true;",
          ) +
          "</script>",
      )
      .replace(
        '<link rel="stylesheet" href="style.css">',
        "<style>" + read(folder + "style.css") + "</style>",
      );
    await p.exposeFunction("getXml", get);
    await p.evaluate(() => {
      let stored = {};
      window.chrome = window.chrome || {};
      chrome.storage = {
        local: { get: async () => stored, set: async (x) => Object.assign(stored, x) },
      };
      chrome.permissions = { contains: async () => true, request: async () => true };
      window.fetch = async (url) => ({
        url,
        ok: true,
        headers: new Headers(),
        text: () => window.getXml(url),
      });
    });
    await p.setContent(html);
    await p.click("[data-act=start]");
    await p.waitForFunction(() => !busy && visible.length > 0);
    assert.equal(await val("visible.length"), 18);
    assert.equal(await val("readData('prefs').then(x=>x.started)"), true);
    for (let width of [320, 375, 390, 430, 768, 1024, 1280, 1440]) {
      await p.setViewportSize({ width, height: 830 });
      for (let key of ["home", "compass", "people", "bookmark", "rss", "settings"]) {
        await p.evaluate((key) => navigate(key), key);
        assert.ok(
          await val("document.documentElement.scrollWidth<=innerWidth"),
          key + " overflow " + width,
        );
      }
    }
    console.log("PASS · Windows host simulation, 8 viewport widths × 6 navigation sections");
    assert.equal(errors.length, 0, errors.map(String).join("\n"));
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
