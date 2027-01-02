// The trolley helper: Sláinte opens each product on the shop's own site and presses the shop's
// own Add button, one product at a time. It never touches checkout, payment or the account.

/** The shop's own number for a product page, such as 1019632000 in ".../kerrygold-butter-id-1019632000". */
export function shopProductId(url: string): string | null {
  return /-id-(\d{6,})(?:[/?#]|$)/i.exec(url)?.[1] ?? null;
}

/** True when two addresses are the same product, whatever name the shop puts before its number. */
export function sameShopProduct(a: string, b: string): boolean {
  const id = shopProductId(a);
  return id !== null && id === shopProductId(b);
}

export type TrolleyState = "added" | "signin" | "missing" | "unsure";
export type TrolleyReport = { id: string; state: TrolleyState };

/** What the page said after the Add press, or null for any other message. */
export function trolleyReport(data: string): TrolleyReport | null {
  try {
    const d = JSON.parse(data) as Record<string, unknown>;
    const state = d["state"];
    if (d["slainte"] !== 3 || typeof d["id"] !== "string") return null;
    if (state !== "added" && state !== "signin" && state !== "missing" && state !== "unsure") return null;
    return { id: d["id"], state };
  } catch {
    return null;
  }
}

/** Fill trolley is switched off for now (owner, 2 Jan 2027): the list opens each item for the shopper instead. */
export const TROLLEY_ON = false;

/** Shops the helper knows the Add button of. */
export const TROLLEY_SHOPS: ReadonlySet<string> = new Set(["supervalu"]);

/**
 * Runs in the product page. Waits for the shop's Add to Trolley button for this product, presses
 * it once, then reports what happened: added, the shop asked for sign-in, no button, or unsure.
 */
export function addToTrolleyScript(id: string): string {
  const safe = id.replace(/\D/g, "");
  return `(function(){
  var id=${JSON.stringify(safe)};
  if(window.__slainteTrolley===id)return;
  window.__slainteTrolley=id;
  function post(state){window.__slainteTrolley=null;try{window.ReactNativeWebView.postMessage(JSON.stringify({slainte:3,id:id,state:state}))}catch(e){}}
  function shown(el){return !!(el.offsetWidth||el.offsetHeight||el.getClientRects().length)}
  function buttons(){return Array.prototype.slice.call(document.querySelectorAll('button'))}
  function addButton(){
    var all=buttons();
    for(var i=0;i<all.length;i++){var b=all[i];if(!shown(b))continue;
      var t=b.getAttribute('data-testid')||'';
      if(t.indexOf('addToCart_'+id)===0||b.id==='product-'+id+'-pdp')return b}
    return null}
  function inTrolley(){
    var all=buttons();
    for(var i=0;i<all.length;i++){var b=all[i];if(!shown(b))continue;
      var t=(b.getAttribute('data-testid')||'')+' '+(b.getAttribute('aria-label')||'');
      if(t.indexOf(id)>=0&&/increase|decrease|increment|decrement|remove|quantity/i.test(t))return true}
    return false}
  function signIn(){
    var d=document.querySelectorAll('[role=dialog],[aria-modal=true]');
    for(var i=0;i<d.length;i++){if(shown(d[i])&&/log in to continue|sign in or register|log in or register/i.test(d[i].innerText||''))return true}
    return false}
  if(inTrolley())return post('added');
  var ticks=0,pressed=false,gone=0;
  var timer=setInterval(function(){
    ticks++;
    if(!pressed){
      if(inTrolley()){clearInterval(timer);return post('added')}
      var b=addButton();
      if(b){b.click();pressed=true;ticks=0}
      else if(ticks>48){clearInterval(timer);post('missing')}
      return}
    if(signIn()){clearInterval(timer);return post('signin')}
    if(inTrolley()){clearInterval(timer);return post('added')}
    gone=addButton()?0:gone+1;
    if(gone>=4){clearInterval(timer);return post('added')}
    if(ticks>32){clearInterval(timer);post('unsure')}
  },250);
})();true;`;
}

/** Where the helper stands, for the floating notice over the shop's page. */
export type TrolleyNotice =
  | { kind: "filling"; at: number; of: number; name: string }
  | { kind: "signin" | "unsure" | "slow" }
  | { kind: "done"; added: number; picks: number };

export type TrolleyPill = {
  title: string;
  detail: string;
  /** The one thing to do next, or null when there is nothing to do but read. */
  action: "stop" | "carry-on" | "show-list" | null;
  actionLabel: string | null;
  busy: boolean;
};

/** The words on the floating notice. Sign-in is the shopper's to do on the shop's own page. */
export function trolleyPill(notice: TrolleyNotice, shopName: string): TrolleyPill {
  switch (notice.kind) {
    case "filling":
      return { title: `Adding ${notice.at} of ${notice.of}`, detail: notice.name, action: "stop", actionLabel: "Stop", busy: true };
    case "signin":
      return {
        title: `Sign in to ${shopName}`,
        detail: "Sign in on this page, then tap Carry on.",
        action: "carry-on",
        actionLabel: "Carry on",
        busy: false,
      };
    case "unsure":
      return {
        title: "Check your trolley",
        detail: "Sláinte could not tell if that one went in.",
        action: "carry-on",
        actionLabel: "Carry on",
        busy: false,
      };
    case "slow":
      return {
        title: `${shopName} took too long`,
        detail: "That product did not load in time.",
        action: "carry-on",
        actionLabel: "Carry on",
        busy: false,
      };
    case "done": {
      const title = notice.added === 0 ? "Nothing new to add" : `${notice.added} in your trolley`;
      return notice.picks > 0
        ? { title, detail: `${notice.picks} left to pick yourself.`, action: "show-list", actionLabel: "Show list", busy: false }
        : { title, detail: "Check it before you pay.", action: null, actionLabel: null, busy: false };
    }
  }
}
