// 앱 화면 파일을 기기에 보관해 두고, 인터넷이 없을 때 그 사본으로 연다.
// 메뉴와 사진은 여기가 아니라 IndexedDB(또는 Firebase)에 저장된다.
const CACHE = "baby-menu-notes-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "firebase-config.js", "icon-180.png", "icon-512.png"];
// 같이 쓰기에 필요한 Firebase 프로그램 파일도 보관해서, 인터넷이 없어도 마지막으로 본 메뉴가 열리게 한다.
const SDK_HOST = "www.gstatic.com";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 온라인이면 새 버전을 받아 사본을 갱신하고, 실패하면 보관한 사본을 쓴다.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const own = url.origin === location.origin;
  if (e.request.method !== "GET" || !(own || url.hostname === SDK_HOST)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: own }).then((hit) => hit || (own ? caches.match("index.html") : Response.error())))
  );
});
