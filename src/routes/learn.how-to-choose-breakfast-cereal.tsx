import { createFileRoute, Link } from "@tanstack/react-router";
import { Wheat, Scale, ClipboardList, Leaf } from "lucide-react";
import { ArticleFaq, ArticleImage, DataTable, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd, articleJsonLd, faqJsonLd } from "@/lib/seo";
import cover from "@/assets/journal/breakfast-cereal-share.jpg.asset.json";
import { CerealProductExamples } from "@/components/nura/cereal-product-examples";
const path = "/learn/how-to-choose-breakfast-cereal";
const headline = "Breakfast Cereal: What Actually Makes One Better Than Another?";
const title = "Breakfast Cereal: What Actually Makes One Better? | Sláinte";
const description = "What makes one breakfast cereal better than another? Learn how to compare fibre, sugar, salt, wholegrains, fortification and serving size without being fooled by the front of the box.";
const faqs = [{"q": "What should I look for in a breakfast cereal?", "a": "Start with fibre, sugars, salt, wholegrain content, ingredients and serving size. Fortification and protein can also be useful characteristics."}, {"q": "How much fibre should cereal contain?", "a": "EU rules allow a source of fibre claim from at least 3g per 100g or 1.5g per 100 kcal, while high fibre requires 6g per 100g or 3g per 100 kcal."}, {"q": "Is porridge healthier than breakfast cereal?", "a": "Plain oats can have a strong nutritional profile, but “breakfast cereal” covers hundreds of different products. Compare exact products rather than entire categories."}, {"q": "Is fortified cereal unhealthy?", "a": "No. Added vitamins and minerals are genuine nutrients. Fortification simply should not make sugar, salt or fibre invisible."}, {"q": "Is granola healthy?", "a": "It can contain useful wholegrains, nuts and seeds, but some granolas are also energy-dense and contain added sugars or oils. Check the exact label."}, {"q": "Is low-sugar cereal always healthier?", "a": "No. It could still be low in fibre or relatively high in salt."}, {"q": "Should I compare cereals per serving or per 100g?", "a": "Use per 100g for a fair product-to-product comparison, then use the serving information to understand the amount you actually eat."}, {"q": "Are all cereals ultra-processed?", "a": "No. Breakfast cereals range from plain rolled oats to highly formulated products."}];
const takeaways = ["Do not choose cereal from the front of the box alone.", "Fibre is one of the most useful first checks.", "In the EU, high-fibre and source-of-fibre claims have legal thresholds.", "FSAI's Irish cereal work used a practical benchmark of around 3g fibre or more and 6g sugar or less per recommended serving, alongside limits for fat, saturates and salt.", "Sugar is important, but not the only thing to check.", "Salt can vary considerably between cereals.", "Wholegrain is useful but does not automatically mean low sugar.", "Added vitamins and minerals are genuine nutritional positives.", "Fortification does not erase a cereal's sugar, salt or fibre profile.", "Serving sizes can make comparisons look better or worse.", "Compare per 100g first.", "Your actual bowl may be larger than the suggested serving.", "Milk and toppings change the finished breakfast.", "Granola and muesli are categories, not nutritional guarantees.", "There is no single “healthy cereal” rule.", "Compare the whole label."];
const shoppingSteps = [{"title": "Check fibre first", "body": "A cereal providing around 3g or more per bowl is a useful benchmark from FSAI's Irish work."}, {"title": "Check sugar", "body": "Look at both the number and the ingredients."}, {"title": "Check salt", "body": "Especially between similar flaked cereals."}, {"title": "Look for wholegrain", "body": "Preferably high in the ingredients list."}, {"title": "Recognise fortification", "body": "Do not dismiss vitamins just because they were added."}, {"title": "Compare per 100g", "body": "Then look at the portion you actually eat."}, {"title": "Add the rest of breakfast", "body": "Milk, yoghurt, fruit, nuts and toppings all change the final meal."}];
export const Route = createFileRoute("/learn/how-to-choose-breakfast-cereal")({
 head: () => ({ ...pageHead({ title, description, path, type: "article" }), scripts: [
 breadcrumbJsonLd([{label:"Home",to:"/"},{label:"Journal",to:"/media"},{label:"Breakfast Cereal",to:path}]),
 articleJsonLd({headline,description,path,reviewed:"2026-10-10"}), faqJsonLd(faqs)] }),
 component: BreakfastCerealPage,
});
const icons = [Wheat, Scale, ClipboardList, Leaf];
function Panels({ items, note }: { items: [string,string,string][]; note?: string }) {
 return <Section tone="surface"><Reveal className="mx-auto max-w-4xl"><div className="grid gap-5 sm:grid-cols-2">
 {items.map(([label,value,detail],i)=>{ const Icon=icons[i%icons.length] ?? Wheat; return <figure key={label} className="rounded-3xl border border-border bg-card p-6 sm:p-8">
 <Icon className={i%2===0 ? "h-7 w-7 text-risk-free" : "h-7 w-7 text-risk-moderate"} aria-hidden />
 <h3 className="mt-5 text-lg font-bold text-primary">{label}</h3><p className="mt-3 text-2xl font-extrabold text-accent-foreground">{value}</p><figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</figcaption></figure>})}
 </div>{note && <p className="mt-5 text-center text-sm text-muted-foreground">{note}</p>}</Reveal></Section>;
}
function BreakfastCerealPage() {
 return <PageShell><BackLink /><PageHero h1={headline} lead="Fibre, sugar, salt and the bowl you actually pour all matter." intro={<p>A legitimate wholegrain, protein or vitamin claim tells you something useful. It does not tell you everything. Compare the complete label before the front of the box makes the decision for you.</p>} />
 <ArticleImage src={cover.url} alt="Illustrative oats, corn flakes and granola boxes and bowls beside a card reading Read the whole label" caption="Illustrative packaging, not real product labels or scores." eager />
<Prose><p>The cereal aisle is one of the easiest places in a supermarket to get distracted by the front of the box.</p>
<p><strong>HIGH PROTEIN</strong></p>
<p><strong>SOURCE OF FIBRE</strong></p>
<p><strong>WITH 8 VITAMINS</strong></p>
<p><strong>WHOLEGRAIN</strong></p>
<p><strong>LOW FAT</strong></p>
<p>All of those claims can be completely legitimate.</p>
<p>None of them tells you whether the cereal is the better choice on its own.</p>
<p>One cereal might be heavily fortified but relatively low in fibre.</p>
<p>Another might be high in fibre but contain more sugar.</p>
<p>A granola might look “natural” while being much more energy-dense than a plain flaked cereal.</p>
<p>And a 30g serving on the box might bear little resemblance to the bowl you actually pour.</p>
<p>So rather than hunting for a magic cereal, compare the parts that actually change between products:</p>
<p><strong>fibre, sugars, salt, wholegrains, ingredients, fortification and portion size.</strong></p></Prose>
<Prose title={"Start with fibre"}><p>If you only check one positive nutrient on a cereal label, fibre is a useful place to start.</p>
<p>Irish healthy-eating guidance recommends wholemeal and wholegrain cereals and notes that they provide fibre as part of a balanced diet.</p>
<p>EU rules also give <strong>source of fibre</strong> and <strong>high fibre</strong> precise meanings.</p>
<p>A cereal can claim to be a <strong>source of fibre</strong> when it contains at least:</p>
<p><strong>3g fibre per 100g</strong></p>
<p>or:</p>
<p><strong>1.5g per 100 kcal</strong></p>
<p>A <strong>high fibre</strong> claim requires at least:</p>
<p><strong>6g per 100g</strong></p>
<p>or:</p>
<p><strong>3g per 100 kcal.</strong></p>
<p>That means “high fibre” is not just marketing language.</p>
<p>But there is still a catch.</p>
<p>A cereal can legally be high in fibre while also containing plenty of sugar or salt.</p>
<p>The fibre claim answers one question.</p>
<p>You still need the rest of the label.</p></Prose>
<Panels items={[["Source of fibre", "≥3g per 100g", "or ≥1.5g per 100 kcal"], ["High fibre", "≥6g per 100g", "or ≥3g per 100 kcal"]]} note="A valid positive claim does not describe the whole cereal." />
<Prose title={"What does FSAI suggest looking for?"} tone="card"><p>The Food Safety Authority of Ireland analysed 453 breakfast cereals sold in Ireland between July 2016 and March 2017, in a report published in 2020 and built a practical “Healthier Choice” framework using the nutrition label.</p>
<p>For a manufacturer-recommended serving, the FSAI framework looked for approximately:</p>
<ul><li><strong>3g or more fibre</strong></li><li><strong>6g or less sugar</strong></li><li><strong>3g or less total fat</strong></li><li><strong>1.5g or less saturated fat</strong></li><li><strong>0.3g or less salt</strong></li></ul>
<p>The report also found that nutrition and health claims on the pack did not reliably distinguish the cereals meeting its healthier-choice criteria from the others.</p>
<p>The framework also allowed adjustments to the fat and saturated-fat limits to account for naturally occurring fats in nuts. It is a historical comparison framework, not a current survey of every cereal on Irish shelves.</p>
<p>That last point is especially useful.</p>
<p>A cereal can have a perfectly legal positive claim without being strong across every nutritional measure.</p></Prose>
<Panels items={[["Fibre", "≥3g", "Per manufacturer-recommended serving"], ["Sugars", "≤6g", "Per manufacturer-recommended serving"], ["Total fat", "≤3g", "Nut-related adjustments were allowed"], ["Saturated fat", "≤1.5g", "Nut-related adjustments were allowed"], ["Salt", "≤0.3g", "Per manufacturer-recommended serving"]]} note="FSAI’s 2020 practical comparison framework, not a universal health score or the legal definition of low sugar or low salt." />
<Prose title={"Do not start with calories"}><p>Two cereals can have very similar calories per 100g and very different nutritional profiles.</p>
<p>The current manufacturer nutrition information gives us a useful example.</p>
<p><strong>Flahavan's Irish Porridge</strong> lists:</p>
<p><strong>371 kcal per 100g</strong></p>
<p>while <strong>Kellogg's Corn Flakes</strong> lists:</p>
<p><strong>378 kcal per 100g.</strong></p>
<p>Almost identical energy.</p>
<p>But their fibre, sugar, protein and salt differ substantially.</p>
<p>That is why:</p>
<p><strong>lower calories = better cereal</strong></p>
<p>is not a useful rule.</p></Prose>
<Prose title={"Sugar matters, but read it properly"} tone="card"><p>The nutrition panel shows:</p>
<p><strong>of which sugars</strong></p>
<p>That is a useful number.</p>
<p>WHO recommends keeping free sugars below 10% of total energy intake, with a further reduction towards 5% providing additional benefits.</p>
<p>But the sugars line does not always tell you where the sugar came from.</p>
<p>Look at the ingredients too.</p>
<p>Possible sources include:</p>
<ul><li>sugar</li><li>honey</li><li>syrups</li><li>fruit juice concentrates</li><li>dried fruit</li><li>malt extracts</li></ul>
<p>Dried fruit complicates the picture because it can increase the total sugars number while also contributing fibre and micronutrients.</p>
<p>So:</p>
<p><strong>higher sugar = automatically worse</strong></p>
<p>can also be too simplistic.</p>
<p>The ingredient source and overall cereal still matter.</p>
<p>Our <Link to="/learn/how-much-sugar-is-too-much" className="font-bold text-primary underline">guide to daily sugar intake</Link> explains why the EU’s 90g total-sugars reference intake is different from WHO free-sugars guidance.</p>
<p><Link to="/learn/ingredients-list-ireland" className="font-bold text-primary underline">How to Read an Ingredients List</Link></p></Prose>
<Prose title={"Wholegrain deserves attention"}><p>Irish healthy-eating guidance recommends choosing wholegrain or wholemeal cereals more often.</p>
<p>Wholegrain includes the bran, germ and endosperm of the grain, unlike a refined grain from which some components have been removed. Wholegrain does not necessarily mean the grain is physically intact.</p>
<p>That can mean more:</p>
<ul><li>fibre</li><li>vitamins</li><li>minerals</li><li>intact grain components</li></ul>
<p>But <strong>wholegrain</strong> is another example of a useful positive feature that does not automatically settle the whole product.</p>
<p>A cereal can contain wholegrain and still contain:</p>
<ul><li>substantial added sugar</li><li>chocolate</li><li>syrups</li><li>large amounts of oil</li><li>significant salt</li></ul>
<p>Look at the complete formulation.</p></Prose>
<Prose title={"Porridge is a useful benchmark"} tone="card"><p>Plain oats give us one of the simplest cereal labels.</p>
<p>The current Flahavan's Irish Porridge label contains:</p>
<p><strong>100% wholegrain rolled oats.</strong></p>
<p>Per 100g, it currently lists:</p>
<ul><li>371 kcal</li><li>0.9g sugars</li><li>8.3g fibre</li><li>11g protein</li><li>less than 0.01g salt</li></ul>
<p>That makes plain oats a useful benchmark when looking at more complicated breakfast cereals.</p>
<p>Not because every person needs to eat porridge.</p>
<p>But because the ingredient list is so simple that you can see what changes as cereal becomes more formulated.</p></Prose>
<Prose title={"Fortified cereal is not “fake nutrition”"}><p>This is another area where online food discussions can become unnecessarily simplistic.</p>
<p>Many breakfast cereals are fortified with vitamins and minerals.</p>
<p>That means nutrients are added during manufacturing.</p>
<p>Those nutrients do not suddenly become meaningless because they were added.</p>
<p>The current Kellogg's Corn Flakes label, for example, includes added:</p>
<ul><li>vitamin D</li><li>thiamin</li><li>riboflavin</li><li>niacin</li><li>vitamin B6</li><li>folic acid</li><li>vitamin B12</li><li>iron</li></ul>
<p>A current 30g serving is listed as providing 50% of the reference value for vitamin D and 25% for several B vitamins.</p>
<p>That is a genuine nutritional characteristic of the product.</p>
<p>It should not be ignored simply because plain oats have a shorter ingredients list.</p></Prose>
<Prose title={"But fortification does not cancel sugar or salt"} tone="card"><p>The reverse is equally important.</p>
<p>Added vitamins do not make every other part of the cereal irrelevant.</p>
<p>The same current Corn Flakes listing gives, per 100g:</p>
<ul><li>8g sugars</li><li>3g fibre</li><li>1.1g salt</li></ul>
<p>Compare that with the current oats example:</p>
<ul><li>0.9g sugars</li><li>8.3g fibre</li><li>less than 0.01g salt</li></ul>
<p>The lesson is not:</p>
<p><strong>Fortified cereal bad.</strong></p>
<p>The lesson is:</p>
<p><strong>Fortification is one positive characteristic. Fibre, sugar and salt remain separate characteristics.</strong></p></Prose>
<Panels items={[["Fortification can add", "Vitamins and minerals", "Genuine nutritional characteristics"], ["Still check", "Fibre, sugars and salt", "Ingredients and portion still matter"]]} note="One does not cancel the other." />
<Prose title={"Salt is easy to overlook"}><p>People naturally look for sugar in breakfast cereal.</p>
<p>Salt receives less attention.</p>
<p>But some cereals contain much more salt than others.</p>
<p>The current examples above make that obvious:</p>
<p>Flahavan's oats list:</p>
<p><strong>&lt;0.01g salt per 100g</strong></p>
<p>Corn Flakes list:</p>
<p><strong>1.1g per 100g.</strong></p>
<p>That does not make corn flakes “toxic”.</p>
<p>It shows why only checking sugar misses part of the comparison.</p></Prose>
<Prose title={"Does protein matter?"} tone="card"><p>Yes, but breakfast cereal does not need to become another protein competition.</p>
<p>Some cereals naturally contain more protein than others.</p>
<p>Protein may also be deliberately added to newer products.</p>
<p>That can be useful.</p>
<p>But just as with protein yoghurt:</p>
<p><strong>more protein does not automatically mean better.</strong></p>
<p>Check whether the protein increase came alongside changes in:</p>
<ul><li>sugar</li><li>calories</li><li>fat</li><li>ingredients</li><li>portion size</li></ul>
<p><Link to="/learn/high-protein" className="font-bold text-primary underline">What Does High Protein Mean?</Link></p></Prose>
<Prose><p>Our <Link to="/learn/protein-yoghurt" className="font-bold text-primary underline">protein yoghurt guide</Link> explains the same distinction between a useful protein number and the rest of the food.</p></Prose>
<Prose title={"What about granola?"}><p>Granola is the perfect example of why branding and appearance are poor shortcuts.</p>
<p>It can contain genuinely useful foods:</p>
<ul><li>oats</li><li>nuts</li><li>seeds</li><li>dried fruit</li></ul>
<p>It can also contain:</p>
<ul><li>oil</li><li>honey</li><li>syrups</li><li>sugar</li></ul>
<p>Those ingredients can make granola more energy-dense than a plain flaked cereal.</p>
<p>That does not make granola bad.</p>
<p>A bowl containing oats, nuts and seeds can be nutritionally useful.</p>
<p>But:</p>
<p><strong>natural-looking</strong></p>
<p>does not automatically mean:</p>
<p><strong>lower calorie or lower sugar.</strong></p>
<p>Read the actual product.</p><p>See our <Link to="/learn/granola-vs-muesli" className="font-bold text-primary underline">granola vs muesli comparison</Link> for three Flahavan’s products and their full nutrition labels.</p></Prose>
<Prose title={"Muesli can vary enormously too"} tone="card"><p>One muesli might be mostly:</p>
<ul><li>rolled oats</li><li>wheat flakes</li><li>nuts</li><li>seeds</li></ul>
<p>Another could contain:</p>
<ul><li>lots of dried fruit</li><li>chocolate</li><li>sweetened clusters</li><li>added sugar</li></ul>
<p>There is no universal nutrition profile called:</p>
<p><strong>muesli.</strong></p>
<p>The category name is not enough.</p></Prose>
<Prose title={"Serving sizes can change the story"}><p>This is one of the easiest ways for cereal labels to become confusing.</p>
<p>Manufacturers often present nutrition per serving.</p>
<p>For example, the current Corn Flakes listing uses:</p>
<p><strong>30g</strong></p>
<p>as its serving.</p>
<p>Flahavan's uses:</p>
<p><strong>40g</strong></p>
<p>for its porridge example.</p>
<p>If you compare the serving columns directly, you are comparing different quantities of food.</p>
<p>That can make one product appear lower in:</p>
<ul><li>sugar</li><li>calories</li><li>salt</li></ul>
<p>simply because the stated serving is smaller.</p>
<p>For product-to-product comparison, start with:</p>
<p><strong>per 100g</strong></p>
<p>Then use the serving column to understand what you actually eat.</p></Prose>
<Panels items={[["Corn Flakes example", "30g serving", "The manufacturer’s suggested portion"], ["Porridge example", "40g serving", "A different quantity of cereal"]]} note="Compare per 100g first; then consider the amount in your actual bowl." />
<Prose title={"And most people do not weigh their cereal"} tone="card"><p>This creates another real-world issue.</p>
<p>A suggested 30g bowl can look surprisingly small.</p>
<p>If you routinely pour 60g, you are consuming roughly twice the cereal values shown for a 30g portion.</p>
<p>That is not a reason to obsessively weigh breakfast forever.</p>
<p>It is a reason to understand what the serving column represents.</p>
<p>For a week, measuring the bowl you normally pour can be more useful than assuming the front-of-pack serving matches reality.</p></Prose>
<Prose title={"Milk changes the breakfast too"}><p>Cereal is rarely eaten dry.</p>
<p>Add milk and you add:</p>
<ul><li>protein</li><li>calcium</li><li>naturally occurring lactose</li><li>calories</li><li>potentially fat depending on the milk</li></ul>
<p>Add yoghurt and the meal changes again.</p>
<p>Add fruit and you add more fibre and micronutrients.</p>
<p>Add honey and you increase free sugars. Our <Link to="/learn/honey-vs-sugar-vs-maple-syrup" className="font-bold text-primary underline">honey, sugar and maple syrup comparison</Link> explains how those sweeteners differ by equal weight.</p>
<p>The cereal label is the cereal.</p>
<p>It is not automatically the finished breakfast.</p></Prose>
<Prose title={"A low-sugar cereal can still be low in fibre"} tone="card"><p>This is important because people often focus almost exclusively on sugar.</p>
<p>Imagine two cereals:</p>
<h3>Cereal A</h3>
<p>2g sugar per serving 0.8g fibre</p>
<h3>Cereal B</h3>
<p>5g sugar per serving 4g fibre</p>
<p>The first cereal contains less sugar.</p>
<p>That does not automatically settle which breakfast is better for you.</p>
<p>The whole nutrient profile matters.</p>
<p>This is exactly why FSAI's practical cereal framework looked at several characteristics simultaneously rather than a single nutrient.</p></Prose>
<Panels items={[["Illustrative cereal A", "2g sugars · 0.8g fibre", "Per serving"], ["Illustrative cereal B", "5g sugars · 4g fibre", "Per serving"]]} note="Teaching examples, not real products or scores. The whole nutrient profile matters." />
<Prose title={"A high-fibre cereal can still contain sugar"}><p>The same logic works in reverse.</p>
<p>A cereal can genuinely qualify as <strong>high fibre</strong> while containing more sugar than another cereal.</p>
<p>The fibre claim remains valid.</p>
<p>It simply does not mean:</p>
<p><strong>low sugar.</strong></p>
<p>EU nutrition claims are designed to tell you something specific about a food, not to function as an overall health score.</p></Prose>
<Prose title={"Are breakfast cereals ultra-processed?"} tone="card"><p>Some are.</p>
<p>Some are not.</p>
<p>Plain rolled oats are minimally processed compared with highly formulated cereals containing:</p>
<ul><li>refined grains</li><li>flavours</li><li>sweeteners</li><li>colours</li><li>multiple texture agents</li></ul>
<p>But processing classification and nutritional quality are not identical.</p>
<p>A fortified flaked cereal can still provide useful micronutrients.</p>
<p>A minimally processed cereal can still become a poor breakfast if covered in large quantities of added sugar.</p>
<p>Do not use processing classification as the only lens.</p>
<p><Link to="/learn/ultra-processed-foods-ireland" className="font-bold text-primary underline">Ultra-Processed Foods</Link></p></Prose>
<Prose title={"Does cereal need to be “perfect”?"}><p>No.</p>
<p>Breakfast is part of the whole diet.</p>
<p>A cereal that:</p>
<ul><li>you enjoy</li><li>gives you useful fibre</li><li>does not load the bowl with sugar and salt</li><li>works with milk, yoghurt or fruit</li><li>fits your budget</li></ul>
<p>can be perfectly reasonable.</p>
<p>The goal is not to find a cereal with every number at zero.</p>
<p>The goal is to know what you are buying.</p></Prose>
<Prose title={"What should you actually compare?"} tone="card"><p>When two cereals are beside each other:</p>
<h3>1. Fibre</h3>
<p>Higher is generally useful.</p>
<p>Check whether it legally qualifies as source/high fibre.</p>
<h3>2. Sugars</h3>
<p>Compare per 100g first.</p>
<p>Then look at the ingredients to understand the likely sources.</p>
<h3>3. Salt</h3>
<p>Do not ignore it because the food tastes sweet.</p>
<h3>4. Wholegrain content</h3>
<p>Look at the ingredients rather than relying on brown packaging.</p>
<h3>5. Protein</h3>
<p>Useful, but not automatically the deciding factor.</p>
<h3>6. Fortification</h3>
<p>Added vitamins and minerals are real nutritional information.</p>
<h3>7. Serving size</h3>
<p>Compare equal quantities before comparing manufacturer portions.</p>
<h3>8. Ingredients</h3>
<p>Look at what actually makes up the cereal.</p></Prose>
<Panels items={[["Fibre", "Read the amount", "A useful positive check"], ["Sugars", "Number and source", "Read the ingredients too"], ["Salt", "Do not overlook it", "Even in sweet cereals"], ["Wholegrain", "Read the ingredients", "Not the colour of the box"], ["Protein", "Keep it in context", "Not the only deciding factor"], ["Fortification", "Recognise added nutrients", "They do not erase other numbers"], ["Serving", "Compare equal amounts", "Per 100g, then your bowl"], ["Ingredients", "See what makes the cereal", "The complete formulation"]]} />
<Prose title={"A real comparison: oats and corn flakes"}><p>The two manufacturer labels demonstrate why this framework works.</p>
<h3>Flahavan's Irish Porridge, per 100g</h3>
<ul><li>371 kcal</li><li>0.9g sugars</li><li>8.3g fibre</li><li>11g protein</li><li>&lt;0.01g salt</li><li>100% wholegrain rolled oats</li></ul>
<h3>Kellogg's Corn Flakes, per 100g</h3>
<ul><li>378 kcal</li><li>8g sugars</li><li>3g fibre</li><li>7g protein</li><li>1.1g salt</li><li>fortified with multiple vitamins and iron</li></ul>
<p>Calories alone barely separate them.</p>
<p>The rest of the label does.</p>
<p>The oats are stronger on fibre, sugar and salt in this exact comparison.</p>
<p>The Corn Flakes provide substantial fortification.</p>
<p>That is a much more useful conclusion than:</p>
<p><strong>one is healthy and one is unhealthy.</strong></p></Prose>
<DataTable caption="Similar energy, different labels" headers={["Per 100g", "Flahavan’s Irish Porridge", "Kellogg’s Corn Flakes"]} rows={[["Energy", "371 kcal", "378 kcal"], ["Sugars", "0.9g", "8g"], ["Fibre", "8.3g", "3g"], ["Protein", "11g", "7g"], ["Salt", "Less than 0.01g", "1.1g"]]} note="Manufacturer label examples checked 10 October 2026. Corn Flakes also provide added vitamins and iron; these figures are not a Sláinte Score or a ranking of all cereals." />
<CerealProductExamples />
<QuickSteps title="What this means when you're shopping" items={shoppingSteps} />
<Prose title={"How Sláinte helps"}><p>Breakfast cereal is a perfect example of why one-number shopping does not work.</p>
<p>A cereal can be:</p>
<p><strong>high fibre</strong></p>
<p>but relatively sugary.</p>
<p>Another can be:</p>
<p><strong>low sugar</strong></p>
<p>but low in fibre.</p>
<p>Another can be:</p>
<p><strong>fortified</strong></p>
<p>but salty.</p>
<p>Sláinte can bring those pieces together so a front-of-pack claim does not become the entire product story.</p>
<p>The point is not to find a cereal with a perfect label.</p>
<p>It is to make the trade-offs obvious.</p>
<p><Link to="/learn/food-labels" className="font-bold text-primary underline">Food Labels Explained</Link></p>
<p><Link to="/learn/ingredients-list-ireland" className="font-bold text-primary underline">How to Read an Ingredients List</Link></p></Prose>
<Prose><p>For named products, see our <Link to="/learn/$slug" params={{ slug: "irish-breakfast-cereals-compared" }} className="font-bold text-primary underline">Irish breakfast cereal comparison</Link>, or open the <Link to="/compare/cereal" className="font-bold text-primary underline">cereal comparison tool</Link>.</p><p>Milk and yoghurt change the meal too: see <Link to="/learn/$slug" params={{ slug: "plain-vs-flavoured-yoghurt" }} className="font-bold text-primary underline">plain vs flavoured yoghurt</Link>.</p></Prose><Section><Reveal className="mx-auto max-w-3xl text-center"><Button asChild className="h-14 rounded-full px-9 text-base font-bold"><Link to="/scan">Scan a cereal</Link></Button></Reveal></Section>
<ArticleFaq items={faqs} /><Takeaways items={takeaways} /></PageShell>;
}
