// Runs inside the shop's page on the phone. It only reads: the product's name, any barcode in the
// page's own product data, and the visible text of the page's main area, so Sláinte can find the
// ingredient list and nutrition table. It changes nothing on the page. Reading waits until the
// text stops changing, because shops load the product details after the page itself.
export const COLLECT_SHOP_PAGE = `(function () {
  if (!window.ReactNativeWebView) return;
  var started = location.href, last = -1, tries = 0;
  function productData() {
    var out = { name: "", brand: "", gtins: [] };
    function walk(n) {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (n["@graph"]) walk(n["@graph"]);
      var t = n["@type"];
      if (t === "Product" || (Array.isArray(t) && t.indexOf("Product") >= 0)) {
        if (!out.name && typeof n.name === "string") out.name = n.name;
        var b = n.brand;
        if (!out.brand && b) out.brand = typeof b === "string" ? b : (b.name || "");
        ["gtin", "gtin13", "gtin14", "gtin12", "gtin8"].forEach(function (k) { if (n[k]) out.gtins.push(String(n[k])); });
      }
    }
    var scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i++) { try { walk(JSON.parse(scripts[i].textContent || "")); } catch (e) {} }
    return out;
  }
  function root() { return document.querySelector("main") || document.querySelector('[role="main"]') || document.body; }
  function send() {
    var d = productData(), h1 = document.querySelector("h1"), og = document.querySelector('meta[property="og:title"]');
    var r = root();
    window.ReactNativeWebView.postMessage(JSON.stringify({
      slainte: 1,
      url: location.href,
      name: String(d.name || (h1 && h1.innerText) || (og && og.content) || document.title || "").slice(0, 400),
      brand: String(d.brand || "").slice(0, 200),
      gtins: d.gtins.slice(0, 8),
      text: String((r && r.innerText) || "").slice(0, 60000)
    }));
  }
  (function tick() {
    if (location.href !== started) return;
    var r = root(), size = ((r && r.innerText) || "").length;
    tries++;
    if ((tries > 2 && size > 200 && size === last) || tries > 16) { send(); return; }
    last = size;
    setTimeout(tick, 350);
  })();
})(); true;`;
