// Runs inside the shop's page on the phone, from the moment the page starts. It watches the page
// and reports what it states about its product: the name, any barcode in the page's own product
// data and its text, so Sláinte can find the ingredient list and nutrition table. It reports the
// instant a label shows up, wherever it sits: the page, a drawer or pop-up over it, or a section
// the shop keeps folded away. A page that shows no label still reports its name once, a moment
// after it opens, so the product can be looked up by name. It does not wait for the page to finish loading, and it follows
// moves between products that do not reload the page. The only thing it ever touches is a closed
// "Ingredients" or "Nutrition" section whose text the shop has not put on the page yet, which it
// opens once. It also lists the addresses of the product's own photos, so a label printed in a
// photo can be read when the page's text has none. Injecting it again is safe: the copy already
// running just looks again.
export const WATCH_SHOP_PAGE = `(function () {
  if (!window.ReactNativeWebView) return;
  if (window.__slainte) { window.__slainte(false); return; }
  var page = "", mask = 0, size = 0, sends = 0, timer = 0, lastRun = 0, opened = 0, born = 0;
  var LABEL = /ingredients?/i, PER100 = /per\\s*100\\s*(g|ml)/i;
  // The word "ingredients" is on most pages as a closed heading or in the small print; a label is
  // the list itself and the table itself, so those are what decide whether to look further.
  var LIST = /ingredients?[ \\t]*[:\\n][^\\n]*,[^\\n]*/i, TABLE = /carbohydrate/i, TABLE2 = /protein/i;
  function whole(t) { return LIST.test(t) && PER100.test(t) && TABLE.test(t) && TABLE2.test(t); }
  var SECTION = /^(ingredients?|nutrition(al)?( information| info| values| facts)?|ingredients? (&|and) (nutrition|allergens)( information| info)?|product (details|information|info))$/i;
  function here() { return location.href.split(/[?#]/)[0]; }
  function post(o) { try { window.ReactNativeWebView.postMessage(JSON.stringify(o)); } catch (e) {} }
  function productData() {
    var out = { name: "", brand: "", gtins: [], product: false };
    function walk(n) {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (n["@graph"]) walk(n["@graph"]);
      var t = n["@type"];
      // A product sold in flavours or sizes is a ProductGroup. Its variants' barcodes are left
      // alone: they belong to flavours that may not be the one on screen.
      var types = Array.isArray(t) ? t : [t];
      if (types.indexOf("Product") >= 0 || types.indexOf("ProductGroup") >= 0) {
        out.product = true;
        if (!out.name && typeof n.name === "string") out.name = n.name;
        var b = n.brand;
        if (!out.brand && b) out.brand = typeof b === "string" ? b : (b.name || "");
        ["gtin", "gtin13", "gtin14", "gtin12", "gtin8"].forEach(function (k) { if (n[k]) out.gtins.push(String(n[k])); });
      }
    }
    var scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i++) { try { walk(JSON.parse(scripts[i].textContent || "")); } catch (e) {} }
    var og = document.querySelector('meta[property="og:type"]');
    if (og && /product/i.test(og.content || "")) out.product = true;
    return out;
  }
  function shown(el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; }
  // Text of a section the page holds but is not showing, laid out the way shown text reads.
  function flat(n) {
    if (n.nodeType === 3) return n.nodeValue || "";
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG)$/i.test(n.tagName)) return "";
    var s = "";
    for (var c = n.firstChild; c; c = c.nextSibling) s += flat(c);
    if (/^(TD|TH)$/.test(n.tagName)) return s + "\\t";
    if (/^(TR|P|DIV|LI|BR|H[1-6]|TABLE|SECTION|DT|DD|UL|OL|DL|ARTICLE|SUMMARY|DETAILS)$/.test(n.tagName)) return "\\n" + s + "\\n";
    return s;
  }
  function folded() {
    var out = "", kept = [];
    var els = document.querySelectorAll('[hidden],[aria-hidden="true"],details:not([open]),[role="tabpanel"],[role="region"],[class*="ollaps"],[class*="ccordion"],[class*="tab-pane"],[class*="anel"]');
    // The panel a closed heading button points at is folded whatever way the shop hides it.
    var list = [], closed = document.querySelectorAll('[aria-expanded="false"][aria-controls]');
    for (var c = 0; c < closed.length && c < 40; c++) {
      var panel = document.getElementById(closed[c].getAttribute("aria-controls") || "");
      if (panel) { panel.__slainteFolded = 1; list.push(panel); }
    }
    for (var e = 0; e < els.length; e++) list.push(els[e]);
    els = list;
    for (var i = 0; i < els.length && kept.length < 6; i++) {
      var el = els[i], tc = el.textContent || "";
      if (tc.length < 20 || tc.length > 12000 || !(LABEL.test(tc) || PER100.test(tc))) continue;
      if (!el.__slainteFolded && shown(el) && !(el.tagName === "DETAILS" && !el.open)) continue;
      var inside = false;
      for (var k = 0; k < kept.length; k++) if (kept[k].contains(el)) inside = true;
      if (inside) continue;
      kept.push(el);
      out += "\\n" + flat(el) + "\\n";
    }
    return out;
  }
  // A closed section named for the label, whose text is not on the page until it is opened.
  function open() {
    if (opened >= 3) return;
    var els = document.querySelectorAll('button[aria-expanded="false"],[role="button"][aria-expanded="false"],summary');
    for (var i = 0; i < els.length && opened < 3; i++) {
      var el = els[i];
      if (el.__slainte || el.getAttribute("aria-haspopup") || !shown(el)) continue;
      if (!SECTION.test(String(el.innerText || el.textContent || "").replace(/\\s+/g, " ").trim())) continue;
      el.__slainte = 1;
      opened++;
      try { el.click(); } catch (e) {}
    }
  }
  // The product's own photos near the top of the page: not the shop's furniture, and not the
  // pictures of other products, which link away to their own pages.
  function photos() {
    var out = [], seen = {}, imgs = document.images, path = location.pathname;
    for (var i = 0; i < imgs.length && out.length < 8; i++) {
      var el = imgs[i];
      var src = el.getAttribute("data-old-hires") || el.currentSrc || el.src || el.getAttribute("data-src") || "";
      if (!/^https:/.test(src) || src.length > 500 || /\.(svg|gif)([?#]|$)/i.test(src)) continue;
      if (el.closest("header,footer,nav")) continue;
      var a = el.closest("a[href]");
      if (a) { try { var u = new URL(a.href, location.href); if (u.pathname !== path && !/\.(jpe?g|png|webp)$/i.test(u.pathname)) continue; } catch (e) { continue; } }
      var r = el.getBoundingClientRect();
      if (r.width < 60 && !(el.naturalWidth >= 200)) continue;
      if (r.top + (window.scrollY || 0) > 2600) continue;
      // Amazon serves one photo at any size: ask for one large enough to read small print.
      if (/media-amazon\.com|ssl-images-amazon\.com/.test(src)) src = src.replace(/\._[^\/.]+_\.(jpe?g|png|webp)/i, "._SL1200_.$1");
      var key = src.split(/[?#]/)[0];
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ url: src, alt: String(el.alt || el.getAttribute("aria-label") || "").slice(0, 200) });
    }
    return out;
  }
  function trimmed(text) {
    if (text.length <= 60000) return text;
    var out = text.slice(0, 16000), re = /ingredients?|per\\s*100\\s*(?:g|ml)/gi, m, end = 16000;
    while ((m = re.exec(text)) && out.length < 56000) {
      if (m.index < end) continue;
      var from = Math.max(end, m.index - 600);
      end = Math.min(text.length, m.index + 3500);
      out += "\\n" + text.slice(from, end);
      re.lastIndex = end;
    }
    return out.slice(0, 60000);
  }
  function scan(force) {
    timer = 0;
    lastRun = Date.now();
    var at = here();
    if (at !== page) {
      page = at; mask = 0; size = 0; sends = 0; opened = 0; born = Date.now();
      post({ slainte: 2, url: location.href });
    }
    if (!document.body) return;
    if (!force && sends >= 6) return;
    var text = document.body.innerText || "";
    if (!whole(text)) text += folded();
    var d = productData();
    var now = (d.gtins.length ? 1 : 0) | (LABEL.test(text) ? 2 : 0) | (PER100.test(text) ? 4 : 0);
    // Nothing to read after the page has had a moment: open a closed label section, once.
    if (!LIST.test(text) && text.length > 400 && Date.now() - born > 1200) open();
    var grew = (now & 6) && Math.abs(text.length - size) > Math.max(200, size * 0.15);
    // No label seen after a moment: the name and the page text still go out, once, since a
    // fresh food shows a nutrition table under no "Ingredients" heading.
    if (Date.now() - born > 1500) now |= 8;
    if (!force && !(now & ~mask) && !grew) return;
    if (!now && !force) return;
    // A product opened in a pop-up over a list is named by the pop-up, never by a cookie notice.
    var layer = null, layers = document.querySelectorAll('dialog[open],[role="dialog"],[aria-modal="true"]');
    for (var i = 0; i < layers.length && !layer; i++) {
      var lt = layers[i].innerText || "";
      if (shown(layers[i]) && LABEL.test(lt) && !/cookie|privacy|consent/i.test(lt.slice(0, 300))) layer = layers[i].querySelector("h1,h2");
    }
    // The heading that names the product: a shop can put a helper heading first, so the one the
    // page's own title repeats wins over the first on the page.
    var h1 = null, hs = document.querySelectorAll("h1"), og = document.querySelector('meta[property="og:title"]');
    var tab = String(document.title || "").replace(/\\s+/g, " ").toLowerCase();
    for (var j = 0; j < hs.length && !h1; j++) {
      var ht = String(hs[j].innerText || "").replace(/\\s+/g, " ").trim().toLowerCase();
      if (ht.length >= 4 && shown(hs[j]) && tab.indexOf(ht.slice(0, 16)) >= 0) h1 = hs[j];
    }
    // No heading the page's title repeats: the first heading can be the shop's own helper
    // ("What next?" on Amazon), so a product-name element the title repeats is asked first,
    // then, on Amazon, the page title itself.
    var named = "";
    if (!h1) {
      var cands = document.querySelectorAll('#productTitle,#title,[itemprop="name"]');
      for (var q = 0; q < cands.length && !named; q++) {
        var ct = String(cands[q].innerText || "").replace(/\\s+/g, " ").trim();
        if (ct.length >= 4 && tab.indexOf(ct.toLowerCase().slice(0, 16)) >= 0) named = ct;
      }
      if (!named && /(^|\\.)amazon\\./.test(location.hostname)) {
        var at = String(document.title || "").replace(/\\s+/g, " ").replace(/^Amazon\\.[a-z.]+\\s*:\\s*/i, "").replace(/\\s*:\\s*Amazon\\.[a-z.]+.*$/i, "").trim();
        if (at.length >= 8 && !/^amazon/i.test(at)) named = at;
      }
    }
    if (!h1) h1 = hs[0] || null;
    var title = String((layer && layer.innerText) || named || (h1 && h1.innerText) || d.name || (og && og.content) || document.title || "").replace(/\\s+/g, " ").trim();
    // Product data left over from the last product, on a shop that swaps pages without reloading.
    var own = !d.name || !h1 || !title || d.name.toLowerCase().indexOf(title.toLowerCase().slice(0, 12)) >= 0 || title.toLowerCase().indexOf(d.name.toLowerCase().slice(0, 12)) >= 0;
    mask |= now; size = text.length; sends++;
    post({
      slainte: 1,
      url: location.href,
      name: title.slice(0, 400),
      brand: own ? String(d.brand || "").slice(0, 200) : "",
      gtins: own ? d.gtins.slice(0, 8) : [],
      product: d.product,
      images: photos(),
      text: trimmed(text)
    });
  }
  function soon() {
    if (here() !== page) { if (timer) clearTimeout(timer); timer = 0; scan(false); return; }
    if (timer || sends >= 6) return;
    timer = setTimeout(function () { scan(false); }, Math.max(0, 250 - (Date.now() - lastRun)));
  }
  window.__slainte = function (force) { if (force) scan(true); else soon(); };
  ["pushState", "replaceState"].forEach(function (k) {
    var orig = history[k];
    history[k] = function () { var r = orig.apply(this, arguments); setTimeout(soon, 0); return r; };
  });
  window.addEventListener("popstate", soon);
  window.addEventListener("hashchange", soon);
  document.addEventListener("DOMContentLoaded", soon);
  window.addEventListener("load", soon);
  try { new MutationObserver(soon).observe(document, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  setInterval(soon, 1000);
  soon();
})(); true;`;

