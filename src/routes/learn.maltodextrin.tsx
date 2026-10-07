import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Layers, Package, Wheat, FlaskConical, Utensils } from "lucide-react";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd, articleJsonLd, faqJsonLd } from "@/lib/seo";
import cover from "@/assets/journal/maltodextrin-hero.jpg.asset.json";
import { MaltodextrinProductExample } from "@/components/nura/maltodextrin-product-example";
const headline = "Maltodextrin: What Is It Doing in Your Food?";
const title = `${headline} | Sláinte`;
const description = "Maltodextrin appears in protein bars, powders, snacks and sauces. Learn what it is, why manufacturers use it, how it affects blood sugar and why it may not appear under ‘sugars’ on the label.";
const path = "/learn/maltodextrin";
const faqs = [{"q": "What is maltodextrin?", "a": "Maltodextrin is a carbohydrate made by partially breaking down starch into shorter chains composed mainly of glucose units."}, {"q": "Is maltodextrin sugar?", "a": "It is made from glucose units, but EU nutrition labelling defines “sugars” specifically as monosaccharides and disaccharides. Maltodextrin is therefore not simply equivalent to the “of which sugars” number on the label."}, {"q": "Does maltodextrin raise blood sugar?", "a": "Digestible maltodextrin is rapidly digested and can produce a significant post-meal glucose response. The amount consumed and the rest of the food or meal matter."}, {"q": "Is maltodextrin an E number?", "a": "No. Maltodextrin is generally declared by its ingredient name rather than an E number."}, {"q": "Why is maltodextrin added to food?", "a": "It can be used for functions including bulking, carrying flavours or other ingredients, texture, stability and powder formulation."}, {"q": "Is resistant maltodextrin the same thing?", "a": "No. Resistant maltodextrin is designed to resist digestion and behaves more like a fermentable fibre."}, {"q": "Can maltodextrin be made from wheat?", "a": "Yes. EU rules specifically exempt wheat-based maltodextrins from mandatory wheat allergen declaration because of the degree of processing."}, {"q": "Does maltodextrin contain gluten?", "a": "Wheat-based maltodextrins are exempt from mandatory wheat allergen labelling, but a finished food may only be labelled gluten-free in the EU if it meets the legal gluten threshold of no more than 20 mg/kg."}, {"q": "Is maltodextrin bad for your gut?", "a": "Human research has reported physiological and microbiome effects, but findings are variable and do not justify a blanket claim that maltodextrin “destroys the gut”."}];
const takeaways = ["Maltodextrin is made by partially breaking down starch.", "It consists largely of chains of glucose units.", "It is a carbohydrate.", "It is not an E number.", "It is used for functions including bulking, texture, carrying flavours and powder formulation.", "Maltodextrin can appear in a food with a relatively low “of which sugars” number.", "That is because EU labelling defines sugars more narrowly than total carbohydrate.", "Digestible maltodextrin can be broken down rapidly to glucose.", "There is no need to pretend one exact glycaemic-index number applies to every maltodextrin product.", "Resistant maltodextrin is a different type of ingredient and should not be confused with ordinary digestible maltodextrin.", "Wheat-based maltodextrins are specifically exempt from mandatory wheat-allergen declaration under EU rules.", "“Gluten-free” is a separate regulated claim with a maximum gluten threshold of 20 mg/kg.", "Seeing maltodextrin on a label is not a reason to panic.", "Look at its position in the ingredients, total carbohydrate, portion and the rest of the product."];
const shoppingSteps = [
 {title: "Look at where it appears", body: "Ingredients are generally listed by descending weight."},
 {title: "Check total carbohydrate", body: "Do not only read the ‘of which sugars’ line."},
 {title: "Check the product type", body: "A sports drink and a seasoning powder use carbohydrate for different reasons."},
 {title: "Look at the entire formulation", body: "Maltodextrin is one ingredient, not a verdict on the whole food."},
 {title: "Resistant or regular?", body: "Resistant maltodextrin and ordinary maltodextrin behave differently."},
 {title: "Consider the portion and meal", body: "Amount, portion and the rest of the meal influence the glucose response."},
];
export const Route = createFileRoute("/learn/maltodextrin")({
 head: () => ({...pageHead({title,description,path,type:"article"}), scripts: [
 breadcrumbJsonLd([{label:"Home",to:"/"},{label:"Journal",to:"/media"},{label:"Maltodextrin",to:path}]),
 articleJsonLd({headline,description,path,reviewed:"2026-10-07"}), faqJsonLd(faqs)
 ]}), component: MaltodextrinPage,
});
const tones = ["bg-risk-free/10 text-risk-free", "bg-risk-low/15 text-risk-low", "bg-risk-moderate/10 text-risk-moderate"];
function Flow({steps}: {steps:string[]}) {
 return <Section tone="surface"><Reveal className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">{steps.map((step,i)=><div key={step} className="flex min-w-0 max-w-full items-center gap-4 max-sm:flex-col">{i>0 && <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground max-sm:rotate-90" aria-hidden />}<p className={`max-w-full rounded-3xl px-6 py-5 text-center text-lg font-bold ${tones[i%tones.length]}`}>{step}</p></div>)}</Reveal></Section>;
}
const icons=[Package,Layers,FlaskConical,Wheat,Utensils];
function Features({items,caption}: {items:[string,string][];caption?:string}) {
 return <Section tone="surface"><Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">{items.map(([title,body],i)=>{const Icon=icons[i%icons.length] ?? Package;return <article key={title} className="rounded-3xl border border-border bg-card p-6"><Icon className={`mb-4 h-7 w-7 ${i%2===0 ? "text-risk-free":"text-risk-moderate"}`} aria-hidden /><h3 className="text-xl font-bold text-primary">{title}</h3><p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p></article>;})}{caption && <p className="text-center text-sm font-bold text-primary sm:col-span-2">{caption}</p>}</Reveal></Section>;
}
function LabelVisual() {
 return <Section tone="surface"><Reveal className="mx-auto max-w-3xl"><figure className="rounded-3xl border border-border bg-card p-6 sm:p-8"><p className="text-xs font-bold uppercase text-accent-foreground">Illustrative label · not a product result</p><dl className="mt-6 border-y border-border text-lg text-primary"><div className="flex justify-between gap-4 border-b border-border py-5 font-bold"><dt>Carbohydrate</dt><dd>25 g</dd></div><div className="flex justify-between gap-4 py-5 pl-5"><dt>of which sugars</dt><dd>3 g</dd></div></dl><figcaption className="mt-6 text-base leading-relaxed text-muted-foreground">“Sugars” is a subset of carbohydrate, not another name for all carbohydrate. These example figures do not reveal the amount of maltodextrin.</figcaption></figure></Reveal></Section>;
}
function IngredientVisual() {
 return <Section tone="surface"><Reveal className="mx-auto max-w-3xl"><figure className="rounded-3xl border border-border bg-card p-6 sm:p-8"><p className="text-xs font-bold uppercase text-accent-foreground">Example ingredients list</p><p className="mt-5 text-xl leading-relaxed text-primary">Oats, <mark className="rounded bg-risk-free/15 px-2 py-1 text-risk-free">Maltodextrin</mark>, Cocoa, Flavouring, Salt…</p><figcaption className="mt-5 text-base text-muted-foreground">Order gives context. It does not automatically give exact quantity.</figcaption></figure></Reveal></Section>;
}
function MaltodextrinPage() {return <PageShell><BackLink /><PageHero h1={headline} lead="A carbohydrate ingredient that the sugars line does not fully describe." intro={<><p>You pick up a protein bar. The front says <strong>LOW SUGAR</strong>. Then you turn it around and see <strong>maltodextrin</strong> near the top of the ingredients. So is maltodextrin just another name for sugar? Not quite.</p><p>Maltodextrin is a <strong>starch-derived carbohydrate made from chains of glucose units</strong>. Digestible maltodextrin can be broken down rapidly in the small intestine, yet under EU nutrition-labelling rules it does not necessarily appear entirely under <strong>“of which sugars”.</strong></p><p>The ingredients list and nutrition table answer different questions. And despite the slightly chemical-sounding name, maltodextrin is not an E number.</p></>} className="pb-8 sm:pb-10" /><ArticleImage src={cover.url} alt="Painted editorial illustration of an opened chocolate bar, maize, potato and maltodextrin powder beside an example ingredients card and separate carbohydrate and sugars cards" eager ratio="aspect-[16/9]" />
<Prose title="What is maltodextrin?"><p>Maltodextrin is made by partially breaking down starch into shorter carbohydrate chains.</p>
<p>The US regulatory definition describes maltodextrin as a nutritive saccharide polymer made primarily of glucose units and produced by partial hydrolysis of starch.</p>
<p>In simple terms:</p>
<p><strong>starch → partially broken down → shorter glucose chains → maltodextrin</strong></p>
<p>It is usually sold as a white powder and has relatively little sweetness compared with table sugar.</p>
<p>Depending on the manufacturer, the original starch can come from sources including:</p>
<ul><li>maize</li><li>potato</li><li>rice</li><li>wheat</li></ul>
<p>The finished ingredient behaves differently from the intact starch it started as.</p></Prose>
<Flow steps={["Starch", "Partial hydrolysis", "Shorter glucose chains", "Maltodextrin powder"]} />
<Prose title="Maltodextrin is not an E number" tone="card"><p>This is worth making clear because Sláinte has spent a lot of time explaining E numbers.</p>
<p>Maltodextrin is normally listed simply as:</p>
<p><strong>maltodextrin</strong></p>
<p>in the ingredients.</p>
<p>You will not generally see:</p>
<p><strong>E-something</strong></p>
<p>beside it.</p>
<p>It is being used as a food ingredient rather than being identified through the EU E-number system.</p>
<p>So a long or unfamiliar ingredient name does not automatically mean:</p>
<p><strong>food additive with an E number.</strong></p>
<p><Link to="/learn/e-numbers-ireland" className="font-bold text-primary underline">What Are E Numbers?</Link>.</p></Prose>
<Prose title="Why is maltodextrin in so many foods?"><p>Because it is technically useful.</p>
<p>Maltodextrin can perform several jobs without adding the same intense sweetness you would get from ordinary sugar.</p>
<p>Food technology literature describes uses including:</p>
<ul><li>bulking</li><li>carrying other ingredients</li><li>stabilising formulations</li><li>controlling moisture</li><li>helping with texture</li><li>helping powdered ingredients disperse</li><li>encapsulating flavours or other compounds</li></ul>
<p>That makes it useful across very different foods.</p>
<p>You may encounter it in products such as:</p>
<ul><li>seasoning mixes</li><li>powdered drinks</li><li>sports nutrition</li><li>protein products</li><li>snack foods</li><li>sauces</li><li>soups</li><li>desserts</li><li>flavour preparations</li></ul>
<p>Its presence does not necessarily mean it is there to make the food sweeter.</p></Prose>
<Features items={[["Bulk", "Adds volume without intense sweetness."], ["Texture", "Helps create the desired consistency."], ["Carrier", "Carries flavours and small amounts of other ingredients."], ["Powder formulation", "Helps powdered ingredients disperse."], ["Stability", "Helps manage moisture and formulation."]]} />
<Prose title="Is maltodextrin sugar?"><p>This depends on what you mean by “sugar”.</p>
<p>Chemically, maltodextrin is built from glucose units.</p>
<p>But on an EU nutrition label, <strong>“sugars” has a specific legal definition</strong>.</p>
<p>EU food-information law defines sugars as the monosaccharides and disaccharides present in food. Carbohydrate is the broader category.</p>
<p>Maltodextrin contains longer chains of glucose units.</p>
<p>So it can contribute carbohydrate without all of that carbohydrate appearing under:</p>
<p><strong>of which sugars</strong></p>
<p>on the nutrition table.</p>
<p>This is why saying:</p>
<blockquote className="border-l-2 border-accent-foreground pl-5 text-primary">“The product only has 2g sugar, so there can't be much rapidly digestible carbohydrate in it.”</blockquote>
<p>can be misleading.</p>
<p>Look at <strong>total carbohydrate</strong> as well.</p></Prose>
<LabelVisual />
<Prose title="So can something be “low sugar” and still contain maltodextrin?" tone="card"><p>Yes.</p>
<p>Those statements are not automatically contradictory.</p>
<p>A product could contain maltodextrin while still having a relatively low declared <strong>sugars</strong> value because EU labelling defines sugars specifically as mono- and disaccharides.</p>
<p>That does not mean the maltodextrin is metabolically invisible.</p>
<p>Digestible maltodextrin still provides carbohydrate.</p>
<p>This is exactly why it helps to read both:</p>
<p><strong>the nutrition table</strong></p>
<p>and:</p>
<p><strong>the ingredients list.</strong></p>
<p>Neither tells the whole story on its own.</p></Prose>
<Prose title="What does maltodextrin do to blood sugar?"><p>This is where online discussions often become exaggerated.</p>
<p>Digestible maltodextrin is generally broken down quickly into glucose.</p>
<p>A scientific review of digestible maltodextrins notes that glucose released from them is rapidly absorbed in the small intestine and that replacing less processed starch with maltodextrin can increase post-meal glycaemia.</p>
<p>Controlled studies also commonly use maltodextrin as a <strong>rapidly digested carbohydrate comparator</strong> when testing slower-digesting carbohydrates.</p>
<p>So the useful conclusion is:</p>
<p><strong>Digestible maltodextrin can raise blood glucose quickly.</strong></p>
<p>Not:</p>
<p><strong>Any food containing maltodextrin will automatically cause a dangerous blood-sugar spike.</strong></p>
<p>The response depends on:</p>
<ul><li>how much maltodextrin is present</li><li>the portion eaten</li><li>what else is in the food</li><li>the individual's glucose response</li><li>the rest of the meal</li></ul></Prose>
<Features items={[["Rapid digestion", "Digestible maltodextrin can be broken down quickly into glucose."], ["Meal context", "Amount, portion, formulation and your individual response matter."]]} />
<Prose title="What about the glycaemic index?"><p>You will often see very precise maltodextrin glycaemic-index numbers online.</p>
<p>Be careful with them.</p>
<p>Maltodextrin is not one single molecular product sold in exactly the same form everywhere.</p>
<p>Different maltodextrins can differ in their chain structure and degree of hydrolysis.</p>
<p>Food context also matters.</p>
<p>It is safer and more useful to say that <strong>digestible maltodextrins are typically rapidly digested carbohydrates</strong> rather than pretending one internet GI number describes every product.</p></Prose>
<Flow steps={["Rapidly digestible carbohydrate", "Dose + formulation + meal context matter"]} />
<Prose title="Maltodextrin is not the same as resistant maltodextrin" tone="card"><p>This distinction matters.</p>
<p>You may also see:</p>
<p><strong>resistant maltodextrin</strong></p>
<p>That is not metabolically identical to ordinary digestible maltodextrin.</p>
<p>Resistant maltodextrin is designed to resist digestion in the small intestine and behaves more like a fermentable fibre.</p>
<p>Human studies have investigated resistant maltodextrin separately; a systematic review and meta-analysis found increases in stool volume and bowel-movement frequency. Those findings should not be applied to ordinary digestible maltodextrin.</p>
<p>So do not take research on:</p>
<p><strong>resistant maltodextrin</strong></p>
<p>and apply it automatically to:</p>
<p><strong>ordinary maltodextrin.</strong></p>
<p>They need to be identified correctly.</p></Prose>
<Features items={[["Digestible maltodextrin", "Rapidly digested carbohydrate."], ["Resistant maltodextrin", "Designed to resist digestion in the small intestine; behaves more like fermentable fibre."]]} />
<Prose title="Why is maltodextrin used in protein powders?"><p>One reason is that powders contain more than protein.</p>
<p>A manufacturer may need:</p>
<ul><li>flavour carriers</li><li>bulking material</li><li>texture</li><li>improved mixing</li><li>a carrier for small quantities of other ingredients</li></ul>
<p>Maltodextrin can help with some of those functions.</p>
<p>In some sports-carbohydrate products, the carbohydrate itself may also be intentionally included as an energy source.</p>
<p>Maltodextrin is also deliberately used in sports nutrition as a fast-digesting carbohydrate source during longer or high-volume training sessions.</p>
<p>That means seeing maltodextrin in a protein or supplement product does not tell you its purpose automatically.</p>
<p>Look at:</p>
<ul><li>where it appears in the ingredients</li><li>total carbohydrate</li><li>serving size</li><li>the type of product</li></ul>
<p><Link to="/learn/high-protein" className="font-bold text-primary underline">What Does High Protein Mean?</Link>.</p></Prose>
<MaltodextrinProductExample />
<Prose title="Does ingredient order tell you how much maltodextrin is present?"><p>It gives you some information.</p>
<p>Under EU food-labelling rules, ingredients are generally listed in <strong>descending order of weight as used during manufacture</strong>.</p>
<p>So if maltodextrin is second on an ingredients list, it was generally used in a greater amount by weight than ingredients appearing much further down.</p>
<p>But the list does <strong>not</strong> normally tell you the exact percentage of maltodextrin unless specific quantitative declaration rules apply.</p>
<p>So:</p>
<p><strong>high on the list = potentially significant ingredient</strong></p>
<p>does not equal:</p>
<p><strong>we know the exact grams.</strong></p></Prose>
<IngredientVisual />
<Prose title="Can maltodextrin come from wheat?" tone="card"><p>Yes.</p>
<p>This creates an interesting labelling point.</p>
<p>EU allergen rules specifically exempt <strong>wheat-based maltodextrins</strong> from the mandatory wheat-allergen declaration requirement.</p>
<p>FSAI explains that certain allergen-derived ingredients are exempt because the relevant protein components have been removed during processing.</p>
<p>That does <strong>not</strong> mean every food containing maltodextrin can automatically make a:</p>
<p><strong>GLUTEN-FREE</strong></p>
<p>claim.</p>
<p>In the EU, a food labelled gluten-free must contain no more than <strong>20 mg/kg gluten</strong> in the food as sold.</p>
<p>Those are different regulatory questions.</p></Prose>
<Prose title="Does maltodextrin damage your gut?"><p>This is another area where internet claims run ahead of simple answers.</p>
<p>A 2022 systematic review looked at human clinical trials in which maltodextrin had been used as a placebo or control and reported that physiological or microbiome changes were observed in a substantial proportion of the included studies.</p>
<p>However, the direction of those effects varied considerably between studies, as did:</p>
<ul><li>dose</li><li>duration</li><li>participant population</li><li>product form</li><li>outcomes measured</li></ul>
<p>That is not strong justification for telling every consumer:</p>
<blockquote className="border-l-2 border-accent-foreground pl-5 text-primary">Maltodextrin destroys your gut bacteria.</blockquote>
<p>The evidence is more complicated.</p>
<p>It does mean maltodextrin should not always be assumed to be biologically inert simply because researchers have sometimes used it as a placebo.</p>
<p>Resistant maltodextrin again needs to be kept separate because it can have quite different effects on gut fermentation.</p></Prose>
<Prose title="Is maltodextrin ultra-processed?"><p>Maltodextrin is an industrially produced starch-derived ingredient.</p>
<p>That fact alone should not be turned into:</p>
<blockquote className="border-l-2 border-accent-foreground pl-5 text-primary">Any product containing maltodextrin is automatically unhealthy.</blockquote>
<p>NOVA classification looks at the formulation and processing of the <strong>food as a whole</strong>.</p>
<p>Maltodextrin may be one marker of a highly formulated food, particularly alongside multiple flavourings, colours, sweeteners or other functional ingredients.</p>
<p>But one word in the ingredients list should not replace assessment of the complete product.</p>
<p><Link to="/learn/ultra-processed-foods-ireland" className="font-bold text-primary underline">Ultra-Processed Foods: What the Evidence Shows</Link>.</p></Prose>
<Prose title="Is maltodextrin bad for you?" tone="card"><p>For most people, that is the wrong question.</p>
<p>Maltodextrin is a digestible carbohydrate ingredient.</p>
<p>The more useful questions are:</p>
<h3>How much is in the food?</h3>
<p>The ingredients order may give you a clue, but not always an exact amount.</p>
<h3>What kind of product is it?</h3>
<p>Maltodextrin in a sports carbohydrate drink has a very different purpose from maltodextrin used as a small flavour carrier.</p>
<h3>What does the rest of the nutrition look like?</h3>
<p>Check:</p>
<ul><li>total carbohydrate</li><li>sugars</li><li>fibre</li><li>protein</li><li>saturated fat</li><li>salt</li><li>energy</li></ul>
<h3>How often are you eating the product?</h3>
<p>One ingredient should not be detached from the wider diet.</p>
<h3>Are you specifically managing blood glucose?</h3>
<p>Then the fact that digestible maltodextrin can be rapidly converted to glucose may be more relevant.</p>
<p>This article is general food-information guidance, not personalised diabetes advice.</p></Prose>
<Prose title="Maltodextrin vs sugar"><p>The comparison is useful, but they are not the same substance.</p>
<div className="overflow-x-auto"><table className="w-full min-w-[32rem] text-left text-sm"><thead><tr><th scope="col" className="border-b border-border p-3 text-primary">Comparison</th><th scope="col" className="border-b border-border p-3 text-primary">Maltodextrin</th><th scope="col" className="border-b border-border p-3 text-primary">Table sugar</th></tr></thead><tbody><tr><td className="border-b border-border p-3">Built from</td><td className="border-b border-border p-3">Glucose chains</td><td className="border-b border-border p-3">Glucose + fructose</td></tr><tr><td className="border-b border-border p-3">Taste</td><td className="border-b border-border p-3">Usually mildly sweet or nearly neutral</td><td className="border-b border-border p-3">Sweet</td></tr><tr><td className="border-b border-border p-3">Main nutrition category</td><td className="border-b border-border p-3">Carbohydrate</td><td className="border-b border-border p-3">Carbohydrate</td></tr><tr><td className="border-b border-border p-3">Entire amount counted as EU “sugars”?</td><td className="border-b border-border p-3">No</td><td className="border-b border-border p-3">Yes</td></tr><tr><td className="border-b border-border p-3">Can raise blood glucose?</td><td className="border-b border-border p-3">Yes</td><td className="border-b border-border p-3">Yes</td></tr><tr><td className="border-b border-border p-3">Used mainly for</td><td className="border-b border-border p-3">Multiple technical/energy functions</td><td className="border-b border-border p-3">Sweetening and other functions</td></tr></tbody></table></div>
<p>Do not turn this into:</p>
<p><strong>Maltodextrin is worse than sugar</strong></p>
<p>or:</p>
<p><strong>Maltodextrin is better than sugar.</strong></p>
<p>They have different structures and uses.</p></Prose>
<Prose title="Why the “of which sugars” line can mislead you"><p>The line itself is not misleading.</p>
<p>The mistake is assuming it means:</p>
<p><strong>all carbohydrate that eventually becomes glucose.</strong></p>
<p>It does not.</p>
<p>EU law defines:</p>
<p><strong>carbohydrate</strong></p>
<p>more broadly than:</p>
<p><strong>sugars.</strong></p>
<p>So a product can legitimately show:</p>
<p><strong>low sugars</strong></p>
<p>while still containing a meaningful amount of rapidly digestible starch-derived carbohydrate.</p>
<p>That is why food labels work best when read together.</p></Prose>
<Features items={[["Front of pack", "LOW SUGAR"], ["Nutrition table", "Carbohydrate → of which sugars"], ["Ingredients", "Maltodextrin can still appear on the list."]]} caption="All three can be true at once." />
<Prose title="What this means when you're shopping" tone="card"><p>If you see maltodextrin on a label, you do not need to panic.</p>
<p>Use it as a prompt to look at the product more closely.</p>
<h3>1. Look at where it appears</h3>
<p>Ingredients are generally listed by descending weight.</p>
<h3>2. Check total carbohydrate</h3>
<p>Do not only read:</p>
<p><strong>of which sugars.</strong></p>
<h3>3. Check the product type</h3>
<p>A sports drink and a seasoning powder are using carbohydrate for very different reasons.</p>
<h3>4. Look at the entire formulation</h3>
<p>Maltodextrin is one ingredient.</p>
<h3>5. Do not confuse it with resistant maltodextrin</h3>
<p>They behave differently.</p>
<h3>6. If blood glucose matters to you, context matters</h3>
<p>Amount, portion and the rest of the meal all influence the response.</p></Prose>
<QuickSteps title="Six checks before you buy" items={shoppingSteps} />
<Prose title="How Sláinte helps"><p>Maltodextrin is exactly the kind of ingredient that shows why a food scanner needs to do more than count sugar.</p>
<p>A product might say:</p>
<p><strong>2g sugars</strong></p>
<p>while the ingredients still contain maltodextrin.</p>
<p>Those statements are not necessarily contradictory.</p>
<p>Sláinte can help bring together:</p>
<ul><li>total carbohydrate</li><li>sugars</li><li>ingredients</li><li>fibre</li><li>processing context</li><li>the rest of the product</li></ul>
<p>So you can understand what the label is actually saying rather than judging one unfamiliar word.</p>
<p><Link to="/learn/ingredients-list-ireland" className="font-bold text-primary underline">How to Read an Ingredients List</Link>.</p>
<p><Link to="/learn/food-labels" className="font-bold text-primary underline">Food Labels Explained</Link>.</p></Prose>
<Section><Reveal className="flex justify-center"><Button asChild className="h-12 rounded-full px-7 font-bold"><Link to="/scan">Scan a product <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link></Button></Reveal></Section>
<ArticleFaq items={faqs} /><Takeaways items={takeaways} /></PageShell>;}
