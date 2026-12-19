"use strict";
const native = window.YALIN_IOS === true;
const extension = location.protocol === "chrome-extension:";
const demo = !native && !extension;
let queue = [],
  requests = new Map(),
  counter = 0,
  listener = null;
function pass() {
  if (listener && queue.length) {
    const fn = listener;
    listener = null;
    fn(JSON.stringify(queue.shift()));
  }
}
window.nextMessage = (callback) => {
  listener = callback;
  pass();
};
window.receive = ({ id, value, error }) => {
  let handler = requests.get(id);
  requests.delete(id);
  if (handler) error ? handler.reject(Error(error)) : handler.resolve(value);
};
function send(cmd, data = {}) {
  return new Promise((resolve, reject) => {
    let id = ++counter;
    requests.set(id, { resolve, reject });
    // Prioritise local writes over network work.
    if (cmd === "get") queue.push({ id, cmd, data });
    else
      queue.splice(
        queue.findIndex((x) => x.cmd === "get") < 0
          ? queue.length
          : queue.findIndex((x) => x.cmd === "get"),
        0,
        { id, cmd, data },
      );
    pass();
  });
}
const temp = new Map();
function sampleRead(key) {
  try {
    return localStorage.getItem("yalin_" + key);
  } catch {
    return temp.get(key);
  }
}
async function readData(key) {
  let raw = native
    ? await send("read", { key })
    : extension
      ? (await chrome.storage.local.get(key))[key]
      : sampleRead(key);
  return raw ? JSON.parse(raw) : null;
}
async function writeData(key, obj) {
  let value = JSON.stringify(obj);
  if (native) return send("write", { key, value });
  if (extension) return chrome.storage.local.set({ [key]: value });
  try {
    localStorage.setItem("yalin_" + key, value);
  } catch {
    temp.set(key, value);
  }
}
function permissionOrigin(url) {
  return new URL(url).origin + "/*";
}
async function permit(url) {
  if (!extension) return true;
  return chrome.permissions.request({ origins: [permissionOrigin(url)] });
}
async function download(url) {
  if (!safeUrl(url)) throw Error("Bağlantı geçersiz");
  if (native) return send("get", { url });
  if (extension && !(await chrome.permissions.contains({ origins: [permissionOrigin(url)] })))
    throw Error("Erişim izni gerekiyor");
  let controller = new AbortController(),
    tid = setTimeout(() => controller.abort(), 18000);
  try {
    let res = await fetch(url, {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (!res.ok) throw Error("HTTP " + res.status);
    if (!safeUrl(res.url)) throw Error("Yönlendirme geçersiz");
    if (Number(res.headers.get("content-length")) > 8000000) throw Error("Dosya çok büyük");
    return await res.text();
  } finally {
    clearTimeout(tid);
  }
}
function visit(url) {
  if (!safeUrl(url)) return;
  if (native) return send("open", { url });
  window.open(url, "_blank", "noopener,noreferrer");
}
function backup(obj) {
  let value = JSON.stringify(obj);
  if (native) return send("export", { value });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([value], { type: "application/json" }));
  link.download = "Yalin-yedek.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
function chooseFile() {
  if (native) return send("import");
  return new Promise((resolve, reject) => {
    let input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => input.files[0]?.text().then(resolve, reject);
    input.click();
  });
}
