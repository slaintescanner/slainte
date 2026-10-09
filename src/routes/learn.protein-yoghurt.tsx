import { createFileRoute, Link } from "@tanstack/react-router";
import { Milk, Scale, FlaskConical, ClipboardList } from "lucide-react";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd, articleJsonLd, faqJsonLd } from "@/lib/seo";
import cover from "@/assets/journal/protein-yoghurt-share.jpg.asset.json";
const path = "/learn/protein-yoghurt";
const headline = "Protein Yoghurt: Is It Actually Better Than Normal Yoghurt?";
const title = `${headline} | Sláinte`;
const description = "Protein yoghurt can pack 20g of protein into one pot, but does that make it better? Learn what ‘high protein’ legally means, how protein yoghurt is made and what else to check on the label.";
const faqs = [
  { q: "Is protein yoghurt healthy?", a: "It can be a useful high-protein food, but the protein amount does not describe the entire product. Check sugars, energy, fat and ingredients too." },
  { q: "What legally counts as high protein?", a: "Under EU rules, at least 20% of the food's energy must come from protein for a high-protein claim." },
  { q: "Is Greek yoghurt the same as protein yoghurt?", a: "Not necessarily. Straining often raises the protein concentration, but the exact nutrition label determines whether the product qualifies as high protein." },
  { q: "Does protein yoghurt contain sugar?", a: "Usually, yes. Milk naturally contains lactose. Flavoured yoghurts may also contain added sugars or other sweetening ingredients." },
  { q: "Is 20g protein per pot good?", a: "It is a substantial amount of protein for one snack, but whether you need it depends on your total diet and requirements." },
  { q: "Will protein yoghurt keep me fuller?", a: "Some studies suggest higher-protein yoghurt can increase fullness or delay subsequent eating, but yoghurt studies have not produced identical results in every comparison." },
  { q: "Does protein yoghurt build muscle?", a: "Protein supports muscle maintenance and growth, but resistance training, total daily intake and recovery all matter." },
  { q: "Is protein yoghurt better than normal yoghurt?", a: "Not automatically. It has more protein, but ‘better’ depends on the exact products and what you need from them." },
];
const takeaways = ["High-protein yoghurt can be a genuinely useful food.", "In the EU, “high protein” has a regulated meaning.", "At least 20% of the food's energy must come from protein.", "20g protein is not the same thing as 20% protein.", "High-protein yoghurt can be made through straining, concentration or dairy-protein fortification.", "Added milk or whey protein is not automatically a negative.", "Plain yoghurt naturally contains lactose, so some sugars are expected.", "Flavoured protein yoghurt may also contain added sugar or sweeteners.", "More protein does not automatically mean fewer calories.", "Protein per pot can look higher simply because the pot is larger.", "Compare protein per 100g as well.", "Higher protein may improve fullness in some circumstances, but study results vary.", "Most healthy European adults already consume at least the general population reference amount of protein.", "Protein yoghurt can still be a convenient option for active people or anyone deliberately increasing protein.", "The protein headline should not replace the rest of the label."];
const shoppingSteps = [{"title": "Check protein per 100g", "body": "This tells you how protein-dense the product actually is."}, {"title": "Check protein per pot", "body": "This tells you what you will actually consume."}, {"title": "Read the sugars line", "body": "Remember that yoghurt naturally contains lactose."}, {"title": "Read the ingredients", "body": "Especially for flavoured products."}, {"title": "Check calories and saturated fat", "body": "Protein does not cancel the rest of the nutrition."}, {"title": "Compare like with like", "body": "Plain vs plain. Strawberry vs strawberry. Single pot vs single pot."}, {"title": "Ask whether you need the extra protein", "body": "More is not automatically better."}];
export const Route = createFileRoute("/learn/protein-yoghurt")({
 head: () => ({ ...pageHead({ title, description, path, type: "article" }), scripts: [
 breadcrumbJsonLd([{label:"Home",to:"/"},{label:"Journal",to:"/media"},{label:"Protein Yoghurt",to:path}]),
 articleJsonLd({headline,description,path,reviewed:"2026-10-09"}), faqJsonLd(faqs)] }),
 component: ProteinYoghurtPage,
});
const icons = [Milk, Scale, FlaskConical];
function InfoPanels({ items, note }: { items: [string,string,string][]; note?: string }) {
 return <Section tone="surface"><Reveal className="mx-auto max-w-4xl"><div className="grid gap-5 sm:grid-cols-2">
 {items.map(([label,value,detail],i)=>{ const Icon=icons[i%icons.length] ?? Milk; return <figure key={label} className="rounded-3xl border border-border bg-card p-6 sm:p-8">
 <Icon className={i%2===0 ? "h-7 w-7 text-risk-free" : "h-7 w-7 text-risk-moderate"} aria-hidden />
 <h3 className="mt-5 text-lg font-bold text-primary">{label}</h3><p className="mt-3 text-2xl font-extrabold text-accent-foreground">{value}</p><figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</figcaption></figure>})}
 </div>{note && <p className="mt-5 text-center text-sm text-muted-foreground">{note}</p>}</Reveal></Section>;
}
function LabelCheck() {
 return <Section tone="surface"><Reveal className="mx-auto max-w-3xl"><figure className="rounded-3xl border border-border bg-card p-6 sm:p-8">
 <Milk className="h-7 w-7 text-risk-free" aria-hidden /><p className="mt-4 text-3xl font-extrabold text-primary">20g PROTEIN</p><p className="mt-2 text-sm text-muted-foreground">Front of pot</p>
 <div className="mt-6 border-t border-border pt-6"><ClipboardList className="h-7 w-7 text-risk-moderate" aria-hidden /><h3 className="mt-4 text-xl font-bold text-primary">Turn it around</h3><ul className="mt-4 grid grid-cols-2 gap-3 text-base font-bold text-primary">{["Protein","Sugars","Ingredients","Calories"].map(x=><li key={x} className="rounded-xl bg-surface p-4">{x}</li>)}</ul></div>
 <figcaption className="mt-5 text-sm text-muted-foreground">One front-of-pack claim does not describe the whole yoghurt. Illustrative label, not a product result.</figcaption></figure></Reveal></Section>;
}
function ProteinYoghurtPage() {
 return <PageShell><BackLink /><PageHero h1={headline} lead="More protein can be useful. It still needs to sit beside the rest of the label." intro={<p>A protein yoghurt can be a convenient snack, but 20g on the front does not settle the sugar, ingredients or portion questions. Here is what the claim means and how to compare pots fairly.</p>} />
 <ArticleImage src={cover.url} alt="Two illustrative yoghurt pots, one natural and one labelled 20g protein, beside a card saying more protein does not automatically mean better" eager />
<Prose><p>Walk down the yoghurt aisle now and protein is everywhere.</p>
<p><strong>20G PROTEIN</strong></p>
<p><strong>HIGH PROTEIN</strong></p>
<p><strong>0% FAT</strong></p>
<p><strong>NO ADDED SUGAR</strong></p>
<p>It can make an ordinary pot of yoghurt look almost outdated.</p>
<p>But does more protein automatically make the yoghurt better?</p>
<p>No.</p>
<p>It makes it <strong>higher in protein</strong>.</p>
<p>That can be genuinely useful, especially if you are trying to increase protein without reaching for another shake or bar.</p>
<p>But the protein number still needs to sit beside the rest of the label.</p>
<p>Sugar.</p>
<p>Calories.</p>
<p>Ingredients.</p>
<p>Sweeteners.</p>
<p>Fat.</p>
<p>And, most importantly, whether you actually need the extra protein in the first place.</p></Prose>
<Prose title={"What actually makes a yoghurt “high protein”?"}><p>In the EU, <strong>high protein</strong> is not simply a marketing phrase.</p>
<p>There is a legal threshold.</p>
<p>A food can make a <strong>high protein</strong> claim when at least:</p>
<p><strong>20% of its energy value comes from protein.</strong></p>
<p>A <strong>source of protein</strong> claim has a lower threshold of 12% of energy.</p>
<p>That is important because:</p>
<p><strong>20g of protein</strong></p>
<p>and:</p>
<p><strong>20% of energy from protein</strong></p>
<p>are not the same thing.</p>
<p>A large pot could contain a lot of protein simply because the serving itself is large.</p>
<p>The regulated claim looks at the protein in relation to the food's total energy.</p>
<p><Link to="/learn/high-protein" className="font-bold text-primary underline">What does high protein actually mean?</Link></p></Prose>
<InfoPanels items={[ ["High protein", "At least 20% of energy from protein", "The regulated claim"], ["Source of protein", "At least 12% of energy from protein", "A different threshold"] ]} note="Neither claim is the same as saying 20g protein per pot." />
<Prose title={"How does yoghurt end up with so much protein?"} tone="card"><p>There is more than one way to make a high-protein yoghurt.</p>
<h3>Straining or concentrating the yoghurt</h3>
<p>Traditional strained yoghurts remove part of the liquid portion.</p>
<p>That concentrates the milk solids, including protein, and produces a thicker texture.</p>
<p>This is one reason Greek-style and Icelandic-style products can contain considerably more protein than standard yoghurt.</p>
<h3>Using more milk solids</h3>
<p>Manufacturers can also adjust the milk base so there is more protein before fermentation.</p>
<h3>Adding dairy protein ingredients</h3>
<p>High-protein yoghurt can also be formulated using ingredients such as:</p>
<ul><li>milk protein concentrate</li><li>milk protein isolate</li><li>whey protein concentrate</li><li>whey protein isolate</li><li>skimmed milk powder</li></ul>
<p>These ingredients can increase protein and change the texture of the finished yoghurt. Research on yoghurt production describes both concentration and dairy-protein fortification as established ways of producing higher-protein products.</p>
<p>None of those approaches automatically makes a yoghurt good or bad.</p>
<p>They simply explain <strong>where the extra protein came from</strong>.</p></Prose>
<InfoPanels items={[["Straining", "Concentrates the milk solids", "Liquid is removed"], ["More milk solids", "Raises protein in the milk base", "Before fermentation"], ["Added dairy proteins", "Raises protein in the finished yoghurt", "Milk or whey ingredients"]]} />
<Prose title={"An Irish example"}><p>Glenisk's current high-protein range gives a useful real-world example.</p>
<p>Its high-protein strained yoghurts are marketed at around <strong>20g protein per pot</strong>, depending on the flavour and pot size. The company's current product pages show roughly 8.2 to 10g of protein per 100g across several of the range.</p>
<p>That is substantially more protein than many conventional yoghurts.</p>
<p>But the different flavours also show why stopping at the protein number is a mistake.</p>
<p>A flavoured protein yoghurt can also contain:</p>
<ul><li>added sugar</li><li>fruit preparations</li><li>flavourings</li><li>stabilisers</li><li>caffeine in some coffee flavours (Glenisk reports 30mg per pot for Cold Brew and Vanilla Latte)</li></ul>
<p>while a natural high-protein yoghurt may have a much simpler ingredients list.</p>
<p>Same product category.</p>
<p>Different formulation.</p></Prose>
<Prose title={"Is protein yoghurt automatically low in sugar?"} tone="card"><p>No.</p>
<p>This is one of the most useful things to check.</p>
<p>Yoghurt naturally contains sugar because milk contains:</p>
<p><strong>lactose</strong></p>
<p>FSAI describes lactose as the naturally occurring sugar in milk and dairy foods including yoghurt.</p>
<p>So seeing:</p>
<p><strong>4g sugars</strong></p>
<p>on a plain yoghurt does not automatically mean four grams of sugar were added.</p>
<p>Likewise, a flavoured high-protein yoghurt may contain both:</p>
<ul><li>naturally occurring milk sugar</li><li>added sugar from the flavour preparation</li></ul>
<p>That is why the nutrition table and ingredients list need to be read together.</p></Prose>
<InfoPanels items={[["Naturally occurring lactose", "Milk sugar appears in the sugars line", "It is not automatically added sugar"], ["Added sweetening ingredients", "Sugar, syrups or fruit preparations may also appear", "Read the ingredients alongside the table"]]} />
<Prose title={"Protein yoghurt can have more sugar than plain yoghurt"}><p>Take two different ideas:</p>
<h3>Plain high-protein yoghurt</h3>
<p>This may contain mostly:</p>
<ul><li>skimmed or whole milk</li><li>cultures</li></ul>
<h3>Flavoured high-protein yoghurt</h3>
<p>This may also include:</p>
<ul><li>sugar</li><li>fruit concentrate</li><li>syrups</li><li>flavourings</li><li>sweeteners</li></ul>
<p>The protein content can be excellent in both.</p>
<p>Their sugar profile can still be quite different.</p>
<p>For example, Glenisk's current flavoured high-protein range lists added sugar in several flavour preparations, while its natural high-protein yoghurt has a much simpler ingredients list.</p>
<p>So:</p>
<p><strong>HIGH PROTEIN</strong></p>
<p>does not mean:</p>
<p><strong>LOW SUGAR</strong></p>
<p>unless the label actually supports both claims.</p></Prose>
<LabelCheck />
<Prose title={"What about 0% fat?"} tone="card"><p>Another common combination is:</p>
<p><strong>HIGH PROTEIN + 0% FAT</strong></p>
<p>That can be useful if someone wants a lower-fat yoghurt.</p>
<p>But removing fat does not automatically make a product superior.</p>
<p>Fat contributes:</p>
<ul><li>energy</li><li>texture</li><li>flavour</li><li>satiety</li></ul>
<p>A full-fat natural yoghurt and a 0% flavoured protein yoghurt are therefore not simply:</p>
<p><strong>bad version vs good version.</strong></p>
<p>They are different foods with different nutritional profiles.</p>
<p>Check what replaced or accompanied the fat reduction.</p></Prose>
<Prose title={"Does protein yoghurt keep you fuller?"}><p>Possibly, but the answer is more nuanced than the marketing version.</p>
<p>Protein generally appears capable of increasing fullness under some controlled conditions.</p>
<p>A meta-analysis of human studies found higher-protein preloads increased reported fullness compared with lower-protein versions, although the authors also highlighted limitations in the available evidence.</p>
<p>Specific yoghurt studies have produced mixed results.</p>
<p>One small trial in healthy women compared yoghurt snacks containing 5g, 14g and 24g of protein. The 24g protein yoghurt produced greater fullness and delayed the next eating occasion compared with the lower-protein snacks.</p>
<p>But another trial comparing yoghurts with 5g and 14g protein found no meaningful difference in hunger, fullness or subsequent food intake.</p>
<p>So the honest conclusion is:</p>
<p><strong>Higher-protein yoghurt may help with fullness, particularly when the protein difference is substantial, but more protein does not guarantee that everyone will feel dramatically fuller.</strong></p></Prose>
<Prose title={"Does protein yoghurt help build muscle?"} tone="card"><p>Protein contributes to the maintenance and growth of muscle mass.</p>
<p>That does not mean the words:</p>
<p><strong>PROTEIN YOGHURT</strong></p>
<p>build muscle by themselves.</p>
<p>Muscle gain depends on the wider picture, including:</p>
<ul><li>resistance training</li><li>total daily protein</li><li>energy intake</li><li>recovery</li><li>overall diet</li></ul>
<p>Protein yoghurt can simply be a convenient food for getting more protein into that diet.</p></Prose>
<Prose title={"Do most people need special high-protein foods?"}><p>Not necessarily.</p>
<p>EFSA's Population Reference Intake for protein for healthy adults is:</p>
<p><strong>0.83g per kilogram of body weight per day.</strong></p>
<p>EFSA also notes that average protein intake among European adults is generally at or above that reference level.</p>
<p>That does not mean 0.83g/kg is the ideal target for every athlete, older adult or person with a specific goal.</p>
<p>Protein needs vary.</p>
<p>But it does mean the average person does not automatically become protein-deficient because they bought ordinary yoghurt instead of the 20g pot.</p></Prose>
<Prose title={"So who might find protein yoghurt useful?"} tone="card"><p>Protein yoghurt can be genuinely convenient for:</p>
<h3>People who train</h3>
<p>Someone lifting weights or doing significant sport may deliberately aim for more protein than a sedentary adult.</p>
<h3>People struggling to get enough protein from meals</h3>
<p>A yoghurt can be an easy snack or breakfast addition.</p>
<h3>People wanting a more substantial snack</h3>
<p>Replacing a low-protein snack with a high-protein yoghurt may be useful.</p>
<h3>Older adults</h3>
<p>Protein intake and distribution can become increasingly important with age, although individual requirements need proper context.</p>
<h3>Anyone who simply likes it</h3>
<p>Not every food needs a performance reason.</p>
<p>If you like a high-protein yoghurt and it fits your diet, that is enough.</p></Prose>
<Prose title={"Is Greek yoghurt the same as protein yoghurt?"}><p>Not exactly.</p>
<p>Greek or strained yoghurt is naturally concentrated and can therefore contain more protein than standard yoghurt.</p>
<p>But:</p>
<p><strong>Greek-style</strong></p>
<p>does not automatically mean:</p>
<p><strong>high protein</strong></p>
<p>under the legal EU definition.</p>
<p>And a product labelled high protein does not necessarily have to be made by traditional straining.</p>
<p>Read the actual nutrition information.</p></Prose>
<Prose title={"What about Skyr?"} tone="card"><p>Skyr is another dairy product commonly associated with high protein and low fat.</p>
<p>Its production and cultural origins differ from standard yoghurt, but from a shopper's perspective the useful comparison is still the final label:</p>
<ul><li>protein</li><li>sugars</li><li>fat</li><li>energy</li><li>ingredients</li><li>portion</li></ul>
<p>Do not assume the product name alone tells you which one is nutritionally best.</p></Prose>
<Prose title={"Is protein yoghurt better than a protein shake?"}><p>They serve overlapping but different purposes.</p>
<p>A yoghurt is a food.</p>
<p>A protein shake is usually a more concentrated protein delivery format.</p>
<p>Yoghurt can also provide nutrients naturally associated with dairy and has a different texture, food matrix and satiety experience.</p>
<p>A shake may be:</p>
<ul><li>faster</li><li>more portable</li><li>higher in protein per calorie</li><li>easier immediately around training</li></ul>
<p>Neither needs to “win”.</p>
<p>The better choice depends on what you actually need.</p></Prose>
<Prose title={"What about sweeteners?"} tone="card"><p>Some high-protein yoghurts use sugar.</p>
<p>Others use non-sugar sweeteners.</p>
<p>Others use a combination.</p>
<p>That is why two pots with almost identical:</p>
<p><strong>20g PROTEIN</strong></p>
<p>claims can have quite different ingredient lists.</p>
<p>If you see sweeteners such as:</p>
<ul><li>sucralose</li><li>acesulfame K</li><li>steviol glycosides</li></ul>
<p>read them as part of the wider formulation rather than assuming:</p>
<p><strong>sweetener = bad yoghurt.</strong></p>
<p><Link to="/learn/artificial-sweeteners" className="font-bold text-primary underline">Artificial sweeteners explained</Link></p></Prose>
<Prose title={"Do protein yoghurts contain additives?"}><p>Some do.</p>
<p>Some do not.</p>
<p>Depending on the formulation you might see:</p>
<ul><li>pectin</li><li>guar gum</li><li>locust bean gum</li><li>flavourings</li><li>sweeteners</li><li>fruit preparations</li></ul>
<p>These ingredients can help with:</p>
<ul><li>texture</li><li>stability</li><li>flavour</li></ul>
<p>A strained natural yoghurt may have a very short ingredients list.</p>
<p>A dessert-style protein yoghurt may have a longer one.</p>
<p>Ingredient count alone still does not tell you whether one is automatically healthier.</p></Prose>
<Prose title={"What about cultures and probiotics?"} tone="card"><p>Yoghurt contains bacterial cultures involved in fermentation.</p>
<p>But <strong>contains cultures</strong> and <strong>clinically proven probiotic benefit</strong> are not automatically the same statement.</p>
<p>FSAI treats probiotic terminology and health claims carefully under EU health-claims rules.</p>
<p>Do not assume a yoghurt improves gut health simply because bacteria appear in the ingredients.</p>
<p>If a manufacturer makes a specific health claim, assess that specific claim and evidence.</p></Prose>
<Prose title={"Is 20g of protein in one pot a lot?"}><p>It can be.</p>
<p>For context, a 70kg adult using EFSA's general adult PRI of 0.83g/kg would correspond to roughly:</p>
<p><strong>58g protein per day.</strong></p>
<p>A 20g yoghurt would therefore represent around a third of that reference amount.</p>
<p>But this is only a teaching comparison.</p>
<p>It does <strong>not</strong> mean:</p>
<p><strong>Everyone weighing 70kg should aim for exactly 58g</strong></p>
<p>or:</p>
<p><strong>One protein yoghurt supplies one-third of everyone's ideal intake.</strong></p>
<p>Individual requirements vary substantially with circumstances and goals.</p></Prose>
<InfoPanels items={[["70kg adult", "0.83g/kg × 70 = 58.1g/day", "EFSA general population reference"], ["20g pot", "About one-third of that reference", "Context, not an individual prescription"]]} note="Population reference example, not a personalised target." />
<Prose title={"Protein per pot vs protein per 100g"} tone="card"><p>This is another marketing trick worth understanding.</p>
<p>Imagine:</p>
<h3>Pot A</h3>
<p>20g protein in 200g</p>
<h3>Pot B</h3>
<p>15g protein in 150g</p>
<p>Both contain:</p>
<p><strong>10g protein per 100g.</strong></p>
<p>Pot A has more total protein because the serving is bigger.</p>
<p>It is not necessarily a more protein-dense product.</p>
<p>When comparing similar yoghurts, look at:</p>
<p><strong>protein per 100g</strong></p>
<p>and:</p>
<p><strong>protein per actual pot.</strong></p>
<p>Both are useful.</p></Prose>
<InfoPanels items={[["Pot A · 200g", "20g protein per pot", "10g protein per 100g"], ["Pot B · 150g", "15g protein per pot", "10g protein per 100g"]]} note="Illustrative pots, not real product results. More per pot can simply mean more yoghurt." />
<Prose title={"What else should you check?"}><p>Protein gets the largest writing on the pack.</p>
<p>The rest of the nutrition still matters.</p>
<h3>Sugars</h3>
<p>Are they mainly naturally occurring milk sugars?</p>
<p>Does the ingredients list include added sugar?</p>
<h3>Saturated fat</h3>
<p>Especially when comparing full-fat and lower-fat products.</p>
<h3>Energy</h3>
<p>A dessert-style high-protein pot can be quite different from plain strained yoghurt.</p>
<h3>Ingredients</h3>
<p>How simple or formulated is the product?</p>
<h3>Portion</h3>
<p>Is the pot 150g, 200g, 500g or 1kg?</p>
<h3>Your actual goal</h3>
<p>Are you trying to increase protein?</p>
<p>Or are you buying it because the packaging made ordinary yoghurt suddenly feel inadequate?</p></Prose>
<Prose title={"A useful Irish example"} tone="card"><p>Glenisk's current range demonstrates how different products can sit under the same <strong>high protein</strong> umbrella.</p>
<p>Its natural high-protein yoghurt lists a very simple milk-and-cultures formulation, while flavoured versions can include sugar, fruit preparations, coffee, flavourings or stabilisers depending on the variety.</p>
<p>Some of the current single pots are marketed as delivering around:</p>
<p><strong>20g protein per pot.</strong></p>
<p>That is a real nutritional difference.</p>
<p>But it still does not remove the need to compare the rest of the formulation.</p></Prose>
<Prose title={"Is protein yoghurt “healthier” than normal yoghurt?"}><p>There is no universal answer.</p>
<p>A plain high-protein yoghurt may be an excellent fit for someone who wants:</p>
<ul><li>more protein</li><li>relatively few ingredients</li><li>a convenient snack</li></ul>
<p>A plain ordinary yoghurt might also be an excellent food for someone who already gets plenty of protein.</p>
<p>A highly flavoured protein yoghurt might contain more protein but also more added ingredients or sugars than a plain alternative.</p>
<p>So the word:</p>
<p><strong>PROTEIN</strong></p>
<p>should not function like a health score.</p>
<p>It tells you something valuable.</p>
<p>It does not tell you everything.</p></Prose>
<QuickSteps title="What this means when you're shopping" items={shoppingSteps} />
<Prose title={"How Sláinte helps"}><p>Protein is one of the easiest nutrients to turn into a health halo.</p>
<p>A pot can shout:</p>
<p><strong>20G PROTEIN</strong></p>
<p>while everything else sits quietly on the back.</p>
<p>Sláinte can help put the headline back into context.</p>
<p>The useful view is not only:</p>
<p><strong>How much protein?</strong></p>
<p>It is:</p>
<ul><li>how much protein</li><li>how much sugar</li><li>how much saturated fat</li><li>what ingredients</li><li>what serving size</li><li>what the whole product looks like</li></ul>
<p>High protein can absolutely be a positive.</p>
<p>It just should not be the only thing you see.</p>
<p><Link to="/learn/high-protein" className="font-bold text-primary underline">What does high protein actually mean?</Link></p>
<p><Link to="/learn/$slug" params={{ slug: "plain-vs-flavoured-yoghurt" }} className="font-bold text-primary underline">Plain vs flavoured yoghurt</Link></p></Prose>
<Section><Reveal className="mx-auto max-w-3xl text-center"><Button asChild className="h-14 rounded-full px-9 text-base font-bold"><Link to="/scan">Scan a product</Link></Button></Reveal></Section>
<ArticleFaq items={faqs} /><Takeaways items={takeaways} /></PageShell>;
}
