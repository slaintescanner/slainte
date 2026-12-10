const files = import.meta.glob<{ default: { url: string } }>("@/assets/shops/*.asset.json", { eager: true });

const ORDER = ["tesco", "supervalu", "aldi", "lidl", "dunnes", "ms", "centra", "spar", "boots", "hollandbarrett", "mccabes", "dealz"];
const NAMES: Record<string, string> = {
  tesco: "Tesco", supervalu: "SuperValu", aldi: "Aldi", lidl: "Lidl", dunnes: "Dunnes Stores", ms: "M&S",
  centra: "Centra", spar: "Spar", boots: "Boots", hollandbarrett: "Holland & Barrett", mccabes: "McCabes Pharmacy", dealz: "Dealz",
};

const logos = ORDER.flatMap((id) => {
  const entry = Object.entries(files).find(([path]) => path.endsWith(`shop-${id}.png.asset.json`));
  return entry ? [{ id, url: entry[1].default.url, name: NAMES[id] ?? id }] : [];
});

export function ShopMarquee() {
  return (
    <section className="bg-background pt-4 pb-12 sm:pt-6 sm:pb-16" aria-label="Shops you can scan products from">
      <div className="shop-marquee overflow-hidden">
        <ul className="shop-marquee-track flex w-max items-center">
          {[0, 1].map((copy) =>
            logos.map((l) => (
              <li key={`${copy}-${l.id}`} className="shrink-0 px-8 sm:px-16" aria-hidden={copy === 1}>
                <img src={l.url} alt={copy === 0 ? l.name : ""} loading="lazy" className="h-5 w-auto" />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
