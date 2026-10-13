import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, DataTable, Prose, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd, articleJsonLd } from "@/lib/seo";
import hero from "@/assets/journal/sugar-guide-hero.jpg";
import reference from "@/assets/journal/sugar-guide-reference.jpg";
import drinks from "@/assets/journal/sugar-guide-drinks.jpg";
const path = "/learn/how-much-sugar-is-too-much";
const headline = "How Much Sugar Is Too Much? Reading Irish Food Labels";
const title = "How Much Sugar Is Too Much? Irish Food Labels Explained | Sláinte";
const description = "How much sugar should you eat daily? Learn WHO sugar limits, what 90g means on Irish food labels and how to compare real supermarket products.";
const faqs = [{"q": "How much sugar should an adult have per day?", "a": "The WHO recommends that free sugars provide less than 10% of daily energy intake, with additional potential benefits from reducing intake below 5%. For an illustrative 2,000-calorie diet, those levels correspond to less than 50g and less than 25g of free sugars respectively."}, {"q": "Is 30g of sugar a day too much?", "a": "It depends on the type of sugar and the person's energy requirements. Thirty grams of free sugars would exceed the WHO's suggested 5% level for a 2,000-calorie diet, but remain below the 10% level. Thirty grams of total sugars could include naturally occurring lactose from milk, which is not classified as free sugar."}, {"q": "Why does the food label say 90g of sugar?", "a": "The EU's 90g figure is a standard reference intake for total sugars for an average adult. It is not the WHO's recommended limit for free sugars and should not be interpreted as a daily target for added sugar."}, {"q": "Does fruit sugar count towards your daily sugar limit?", "a": "The naturally occurring sugars in intact whole fruit are not included in the WHO free-sugars definition. Sugars naturally present in fruit juice and fruit juice concentrates are included."}, {"q": "Does milk contain sugar?", "a": "Yes. Plain milk naturally contains lactose. This appears under \"of which sugars\" on the nutrition declaration, even when no sugar has been added."}, {"q": "Is honey healthier than regular sugar?", "a": "Honey may contain small amounts of other substances, but it remains a source of free sugars under WHO guidance. Replacing table sugar with honey does not eliminate free-sugars intake."}, {"q": "How can I tell how much added sugar is in a product?", "a": "The standard EU nutrition declaration shows total sugars rather than a separate mandatory added-sugars figure. The ingredients list can show whether sugar or other sweetening ingredients have been added, but often cannot reveal their exact combined quantity."}, {"q": "Is sugar-free food always healthier?", "a": "No. A sugars-free claim tells you that a product meets a specific sugar threshold. It does not establish its overall nutritional quality. Check the rest of the nutrition information and ingredients."}, {"q": "Is orange juice as bad as fizzy drinks?", "a": "They can have similar sugar concentrations, but their nutritional characteristics differ. Pure orange juice can supply vitamin C and other nutrients, while regular sugary soft drinks may provide few essential nutrients. Both can contribute free sugars. Portion size matters."}, {"q": "Should people with diabetes only check the sugar figure?", "a": "No. Total carbohydrate intake is also relevant to blood-glucose management. People with diabetes should follow advice appropriate to their treatment and individual dietary needs rather than relying only on the \"of which sugars\" figure."}];
const takeaways = ["The WHO recommends keeping free sugars below 10% of daily energy intake.", "Reducing free sugars below 5% may provide additional health benefits.", "For a 2,000-calorie diet, these levels correspond to less than 50g and less than 25g respectively.", "The EU's 90g reference intake is for total sugars, not free sugars.", "A standard 330ml Coca-Cola contains 35g of sugar.", "Fruit juice contains free sugars, even when no sugar has been added.", "Plain milk contains naturally occurring lactose, which is not classified as free sugar.", "\"Of which sugars\" includes both added and naturally occurring sugars.", "No added sugar and sugar-free have different legal meanings.", "The ingredients list helps identify added sweetening ingredients.", "Compare similar foods per 100g or 100ml, then consider your actual portion.", "Sugar is one part of a food's nutritional profile, not the entire verdict."];
export const Route = createFileRoute("/learn/how-much-sugar-is-too-much")({
  head: () => ({ ...pageHead({ title, description, path, type: "article" }), scripts: [
    breadcrumbJsonLd([{ label: "Home", to: "/" }, { label: "Journal", to: "/media" }, { label: "How Much Sugar Is Too Much?", to: path }]),
    articleJsonLd({ headline, description, path, reviewed: "2026-10-13" }),
  ] }),
  component: SugarGuidePage,
});
function SugarGuidePage() {
  return <><PageShell><BackLink /><PageHero h1={headline} lead="A standard 330ml can of Coca-Cola contains 35g of sugar." intro={<><p>{"According to its nutrition label, that's 39% of an average adult's daily reference intake for sugars."}</p><p>{"But the World Health Organization recommends keeping free sugars below 50g a day for someone consuming 2,000 calories, with potential additional benefits from reducing them below 25g."}</p><p>{"So why does the label appear to allow 90g?"}</p><p>{"Because "}<strong>{"the 90g reference intake on European food labels and the WHO recommendation for free sugars measure two different things."}</strong></p><p>{"It's one of the most important distinctions to understand when reading food packaging in Ireland."}</p><p>{"Sugar appears in soft drinks, breakfast cereals, yoghurts, sauces, breads, snacks and foods we wouldn't necessarily consider sweet. But not all sugar on the nutrition label comes from the same source."}</p><p>{"To understand how much is too much, you need to know which sugars the guidance covers, what the label actually measures and how much you're consuming."}</p></>} />
<ArticleImage src={hero} alt="A generic soft-drink can, orange juice and natural yoghurt beside an of which sugars label" caption="The sugar figure is only the beginning. What matters is how much you’re consuming and where the sugar comes from." eager />
<Prose title="How much sugar should you have per day?">
<p>{"The World Health Organization recommends that adults and children keep free sugars below 10% of their total daily energy intake."}</p>
<p>{"It also suggests that reducing free sugars below 5% may provide additional health benefits."}</p>
<p>{"For someone consuming approximately 2,000 calories a day, that works out as follows."}</p>
</Prose>
<DataTable headers={["WHO guidance", "Free sugars per day"]} rows={[["Below 10% of daily energy", "Less than 50g"], ["Below 5% of daily energy", "Less than 25g"]]} />
<Prose>
<p>{"These are examples based on a 2,000-calorie diet, not universal gram limits for everyone."}</p>
<p>{"Someone consuming less energy would have a proportionally lower amount, while someone consuming more energy would have a proportionally higher amount."}</p>
<p>{"The recommendation is also not an instruction to eat 25g or 50g of sugar."}</p>
<p>{"It is guidance about limiting intake."}</p>
<h3>{"What does that look like in teaspoons?"}</h3>
<p>{"A level teaspoon of granulated sugar contains approximately 4g."}</p>
<p>{"Using that rough conversion:"}</p>
<ul><li>{"25g of sugar is about six teaspoons."}</li><li>{"50g is about twelve teaspoons."}</li><li>{"35g is almost nine teaspoons."}</li></ul>
<p>{"That means a single 330ml can of regular Coca-Cola contains more sugar than the amount corresponding to WHO's suggested 5% level for a 2,000-calorie diet."}</p>
<p>{"But there's an important detail."}</p>
<p>{"The WHO recommendations concern "}<strong>{"free sugars"}</strong>{", not every gram of sugar naturally present in food."}</p>
<p>{"To understand the difference, we need to look at the types of sugar."}</p>
</Prose>
<Prose title="What are free sugars?">
<p>{"Free sugars include sugars added to foods or drinks by manufacturers, cooks or consumers."}</p>
<p>{"They also include sugars naturally present in honey, syrups, fruit juice and fruit juice concentrates."}</p>
<p>{"Examples include:"}</p>
<ul><li>{"Sugar added to soft drinks."}</li><li>{"Sugar added to biscuits and breakfast cereals."}</li><li>{"Honey used to sweeten yoghurt."}</li><li>{"Maple syrup added to porridge."}</li><li>{"Sugars naturally present in orange juice."}</li><li>{"Sugar stirred into tea or coffee."}</li></ul>
<p>{"These sugars count towards the WHO free-sugars recommendation."}</p>
<h3>{"What about sugar in fruit and milk?"}</h3>
<p>{"The naturally occurring sugars in whole fruit and plain milk are treated differently."}</p>
<p>{"Whole fruit contains sugars within the food's cellular structure, alongside fibre, water and other nutrients."}</p>
<p>{"Milk naturally contains lactose, a type of sugar."}</p>
<p>{"The WHO free-sugars definition does not include the sugars naturally present in intact fruit or plain milk."}</p>
<p>{"This doesn't mean that all naturally occurring sugars are nutritionally identical, or that the total amount of food consumed stops mattering."}</p>
<p>{"It means that the WHO recommendation was designed around a specific category of sugars."}</p>
<p>{"For example, a glass of plain milk can contain nearly 10g of sugar without having any sugar added during production."}</p>
<p>{"Those sugars still appear on the nutrition label."}</p>
<p>{"But they are not counted as free sugars under the WHO definition."}</p>
</Prose>
<Prose title="Why does an Irish food label say 90g of sugar per day?">
<p>{"This is where confusion can begin."}</p>
<p>{"Under Regulation (EU) No 1169/2011, nutrition labels can display percentages based on standard reference intakes for an average adult."}</p>
<p>{"The European reference intake for total sugars is 90g per day."}</p>
<p>{"The reference is based on an illustrative 2,000-calorie diet."}</p>
<p>{"But the figure includes all sugars, whether naturally present or added."}</p>
<p>{"It is not the same as the WHO free-sugars recommendation."}</p>
<h3>{"The difference"}</h3>
</Prose>
<DataTable headers={["Measure", "Amount", "What it covers"]} rows={[["EU adult reference intake", "90g", "Total sugars"], ["WHO below-10% recommendation", "Less than 50g", "Free sugars, for a 2,000-calorie diet"], ["WHO suggested below-5% level", "Less than 25g", "Free sugars, for a 2,000-calorie diet"]]} />
<Prose>
<p>{"These numbers should not be used interchangeably."}</p>
<p>{"The 90g reference intake provides a standard denominator for nutrition labelling."}</p>
<p>{"It is not a recommendation to consume 90g of added sugar every day."}</p>
<p>{"That's why a product's percentage of reference intake may look relatively modest even when it contains a substantial quantity of added sugar."}</p>
</Prose>
<ArticleImage src={reference} alt="Proportional bars comparing 90g total sugars reference intake with the 50g and 25g WHO free-sugars levels" caption="The EU reference intake and WHO recommendations measure different categories of sugar." />
<Prose title="A real example: Coca-Cola Original Taste">
<p>{"Let's look at a product sold in Irish supermarkets."}</p>
<p>{"According to Tesco Ireland's listing, a standard 330ml can of Coca-Cola Original Taste contains:"}</p>
</Prose>
<DataTable headers={["Nutrient", "Per 100ml", "Per 330ml can"]} rows={[["Calories", "42 kcal", "139 kcal"], ["Carbohydrate", "10.6g", "35g"], ["Of which sugars", "10.6g", "35g"], ["Fat", "0g", "0g"], ["Salt", "0g", "0g"]]} />
<Prose>
<p>{"The ingredients list begins with carbonated water, followed by sugar."}</p>
<p>{"That means the 35g of sugar is added sugar, and it falls within the WHO definition of free sugars."}</p>
<p>{"Now compare that with the two systems."}</p>
<p>{"The can contains:"}</p>
<ul><li>{"Approximately 39% of the EU's 90g total-sugars reference intake."}</li><li>{"The equivalent of 70% of the WHO 50g free-sugars boundary for a 2,000-calorie diet."}</li><li>{"140% of the WHO's suggested 25g level for that same diet."}</li></ul>
<p>{"The label's 39% figure is mathematically correct."}</p>
<p>{"But it answers a different question from the WHO guidance."}</p>
<p>{"This is why the percentage printed on the front of a pack should not be your only reference point."}</p>
<p>{"And it illustrates how easily a drink can contribute a substantial quantity of free sugars without making you feel particularly full."}</p>
</Prose>
<Prose title="Three Irish supermarket drinks with very different sugars">
<p>{"Now compare Coca-Cola with two other familiar products."}</p>
<p>{"All three contain sugar."}</p>
<p>{"But that doesn't mean the sugar has the same origin or nutritional context."}</p>
</Prose>
<DataTable headers={["Product", "Sugars per 100ml", "Example serving", "Sugars per serving"]} rows={[["Coca-Cola Original Taste", "10.6g", "330ml", "35g"], ["Tesco 100% Pure Orange Juice Smooth", "10g", "150ml", "15g"], ["Avonmore Fresh Whole Milk", "4.7g", "200ml", "9.4g"]]} />
<Prose>
<p><em>{"Sources: Tesco Ireland’s cola and milk listings, Tesco’s orange juice listing and Avonmore’s manufacturer information, cross-checked on 13 October 2026. Values are rounded as declared; check current packaging for reformulations."}</em></p>
<p>{"At first glance, Coca-Cola and orange juice have similar sugar concentrations."}</p>
<p>{"But their ingredients and nutritional characteristics differ."}</p>
<h3>{"Coca-Cola: added sugar"}</h3>
<p>{"The Coca-Cola contains sugar added during manufacture."}</p>
<p>{"That sugar counts towards free-sugars intake."}</p>
<p>{"Its nutrition information also shows that it contains essentially no protein or fat."}</p>
<h3>{"Orange juice: naturally present, but still free sugars"}</h3>
<p>{"Tesco's 100% Pure Orange Juice Smooth lists 10g of sugars per 100ml."}</p>
<p>{"The juice contains vitamin C, but its naturally occurring sugars are still classified as free sugars by the WHO."}</p>
<p>{"This can surprise people."}</p>
<p>{"A juice can be made entirely from fruit, with nothing added, and still contribute free sugars."}</p>
<p>{"The distinction is related to the form in which the fruit is consumed."}</p>
<p>{"Whole oranges retain their structure and more of their natural fibre, while juice contains much less fibre."}</p>
<p>{"A modest serving of 100% juice can still fit into a balanced diet."}</p>
<p>{"But drinking several large glasses is not nutritionally equivalent to eating several whole oranges."}</p>
<h3>{"Avonmore milk: naturally occurring lactose"}</h3>
<p>{"Avonmore Fresh Whole Milk contains 4.7g of sugars per 100ml."}</p>
<p>{"Its sugar is naturally occurring lactose."}</p>
<p>{"The product also provides protein, calcium and other nutrients."}</p>
<p>{"Unlike the sugar added to regular Coca-Cola, naturally occurring lactose in plain milk is not classified as free sugar by the WHO."}</p>
<p>{"The total-sugars column includes it anyway."}</p>
<p>{"That's why comparing foods using only the total-sugar figure can be misleading."}</p>
</Prose>
<ArticleImage src={drinks} alt="Cola, orange juice and milk: 35g, 15g and 9.4g sugars in the illustrated serving sizes" caption="All three drinks contain sugar, but the source and nutritional context differ." />
<Prose title="How do you actually read sugar on a food label?">
<p>{"In Ireland, most prepacked foods must carry a nutrition declaration under EU food information rules."}</p>
<p>{"The mandatory nutrition information is presented per 100g or per 100ml."}</p>
<p>{"You'll usually see something like this:"}</p>
<p><strong>{"Example nutrition table"}</strong></p>
</Prose>
<DataTable headers={["Nutrient", "Per 100g"]} rows={[["Energy", "400 kcal"], ["Fat", "12g"], ["Of which saturates", "3g"], ["Carbohydrate", "65g"], ["Of which sugars", "22g"], ["Protein", "8g"], ["Salt", "0.4g"]]} />
<Prose>
<p><em>{"Illustrative values, not a real product."}</em></p>
<p>{"The figure beside "}<strong>{"of which sugars"}</strong>{" tells you the total sugars present."}</p>
<p>{"That includes added sugars and naturally occurring sugars."}</p>
<p>{"It does not tell you exactly how much sugar a manufacturer added to the product."}</p>
<h3>{"What about carbohydrate?"}</h3>
<p>{"Carbohydrate and sugar are not interchangeable."}</p>
<p>{"In EU nutrition declarations, the carbohydrate figure includes sugars and other available carbohydrates such as starch."}</p>
<p>{"For example, a food containing 65g of carbohydrate and 22g of sugars does not contain 65g of sugar."}</p>
<p>{"The sugars are part of the carbohydrate total."}</p>
<p>{"The distinction also matters because a food low in sugars may still contain substantial starch."}</p>
<p>{"For someone managing blood glucose, the broader carbohydrate content can be important."}</p>
</Prose>
<Prose title="How can you tell whether sugar has been added?">
<p>{"The ingredients list provides another piece of the picture."}</p>
<p>{"Under EU food information rules, ingredients are generally listed in descending order of their weight when used in manufacture."}</p>
<p>{"So ingredients appearing near the beginning of the list usually make up a greater proportion of the product than those towards the end."}</p>
<p>{"Sugar may appear under several names."}</p>
<p>{"Common examples include:"}</p>
<ul><li>{"Sugar or sucrose."}</li><li>{"Glucose."}</li><li>{"Dextrose."}</li><li>{"Glucose syrup."}</li><li>{"Fructose."}</li><li>{"Invert sugar syrup."}</li><li>{"Honey."}</li><li>{"Maple syrup."}</li><li>{"Molasses."}</li><li>{"Fruit juice concentrate used for sweetening."}</li></ul>
<p>{"These names do not all identify identical ingredients."}</p>
<p>{"But they can help you recognise sugar-containing ingredients and sources of sweetness."}</p>
<h3>{"Can manufacturers split sugar into different ingredients?"}</h3>
<p>{"A recipe may contain several distinct sugar sources, each listed separately."}</p>
<p>{"For example:"}</p>
<p><strong>{"Oats, glucose syrup, wheat flour, sugar, vegetable oil, honey, cocoa powder."}</strong></p>
<p>{"Glucose syrup, sugar and honey appear as separate ingredients because they are separate components."}</p>
<p>{"Their individual positions do not reveal their combined quantity."}</p>
<p>{"It's also not possible to calculate the precise amount of added sugar simply by counting how many sweetening ingredients appear."}</p>
<p>{"That would require more information about the recipe."}</p>
<p>{"The reliable approach is to read the nutrition table and ingredients together."}</p>
<p>{"You can explore the full process in our "}<Link to="/learn/ingredients-list-ireland" className="font-bold text-primary underline">{"guide to reading ingredients lists in Ireland"}</Link>{"."}</p>
</Prose>
<Prose title="What counts as low sugar or sugar-free in Ireland?">
<p>{"Unlike vague marketing descriptions, some sugar-related nutrition claims have precise legal conditions."}</p>
<p>{"Under EU Regulation 1924/2006, the following thresholds apply."}</p>
</Prose>
<DataTable headers={["Nutrition claim", "Legal threshold"]} rows={[["Low sugars, solid foods", "No more than 5g sugars per 100g"], ["Low sugars, liquids", "No more than 2.5g sugars per 100ml"], ["Sugars-free", "No more than 0.5g sugars per 100g or 100ml"], ["No added sugars", "No added mono- or disaccharides or other foods used for sweetening"]]} />
<Prose>
<p>{"There are additional rules governing how these claims can be used."}</p>
<p>{"For example, where a food naturally contains sugars, a product using the no-added-sugars claim should also indicate that it contains naturally occurring sugars."}</p>
<h3>{"Does no added sugar mean low sugar?"}</h3>
<p>{"No."}</p>
<p>{"A muesli containing substantial quantities of dried fruit may have no added sugars while still displaying a relatively high total-sugars figure."}</p>
<p>{"The same principle applies to unsweetened fruit juice."}</p>
<p>{"A claim can be accurate without making the product low in total sugar."}</p>
<p>{"We've covered that distinction in detail in "}<Link to="/learn/$slug" params={{ slug: "no-added-sugar-meaning" }} className="font-bold text-primary underline">{"What Does \"No Added Sugar\" Actually Mean?"}</Link>{"."}</p>
</Prose>
<Prose title="Does the type of food change how you should judge sugar?">
<p>{"Yes."}</p>
<p>{"Consider a breakfast cereal, natural yoghurt and a soft drink."}</p>
<p>{"All three can contain sugars, but their nutritional roles are different."}</p>
<h3>{"Breakfast cereal"}</h3>
<p>{"For cereal, sugar is worth considering alongside fibre, wholegrain content, salt and portion size."}</p>
<p>{"Two cereals with similar total sugars might contain very different amounts of fibre."}</p>
<p>{"One might derive much of its sugar from dried fruit, while another includes added sugar or syrups."}</p>
<p>{"Read our "}<Link to="/learn/how-to-choose-breakfast-cereal" className="font-bold text-primary underline">{"breakfast cereal comparison guide"}</Link>{"."}</p>
<h3>{"Yoghurt"}</h3>
<p>{"Plain yoghurt naturally contains milk sugar."}</p>
<p>{"Flavoured yoghurt may contain naturally occurring lactose alongside added sugar or other sweetening ingredients."}</p>
<p>{"Checking the ingredients helps distinguish those formulations."}</p>
<p>{"Protein and saturated fat may also differ between products."}</p>
<p>{"Our "}<Link to="/learn/$slug" params={{ slug: "plain-vs-flavoured-yoghurt" }} className="font-bold text-primary underline">{"plain versus flavoured yoghurt comparison"}</Link>{" explores two Glenisk products using their actual labels."}</p>
<h3>{"Soft drinks"}</h3>
<p>{"For a regular sugary soft drink, the sugar content is often a particularly important part of the nutritional profile."}</p>
<p>{"There may be little fibre or protein to consider."}</p>
<p>{"Replacing a sugary soft drink with water eliminates the free sugars supplied by that drink."}</p>
<p>{"A sugar-free alternative can also reduce sugar intake, but any sweeteners or caffeine need to be considered separately."}</p>
<p>{"Read more: "}<Link to="/learn/$slug" params={{ slug: "is-sugar-free-better-for-you" }} className="font-bold text-primary underline">{"Is Sugar-Free Really Better for You?"}</Link>{"."}</p>
</Prose>
<Prose title="Why does too much free sugar matter?">
<p>{"The WHO recommendations are based on public-health evidence, particularly relating to body weight and dental health."}</p>
<h3>{"Dental health"}</h3>
<p>{"Bacteria in dental plaque can use sugars to produce acids."}</p>
<p>{"Repeated acid exposure contributes to the process of tooth decay."}</p>
<p>{"Both the amount and frequency of sugar consumption are relevant to dental health."}</p>
<p>{"Continually sipping sugary drinks throughout the day can expose teeth to repeated acid attacks."}</p>
<p>{"The WHO's lower suggested free-sugars intake reflects, in part, the potential benefits for dental health."}</p>
<h3>{"Body weight"}</h3>
<p>{"Sugar-containing foods and drinks contribute energy."}</p>
<p>{"When overall energy intake regularly exceeds energy expenditure, weight gain can occur over time."}</p>
<p>{"Sugar-sweetened drinks are a particular public-health concern because they can provide substantial energy without the same satiety as many solid foods."}</p>
<p>{"But sugar does not operate independently of the rest of the diet."}</p>
<p>{"Eating a food containing sugar does not automatically cause weight gain."}</p>
<h3>{"Overall diet quality"}</h3>
<p>{"Foods containing free sugars vary enormously."}</p>
<p>{"A glass of orange juice can supply vitamin C, while a regular soft drink may provide little nutritional value beyond energy."}</p>
<p>{"A yoghurt containing some added sugar can still supply protein and calcium."}</p>
<p>{"The point is not that every food with free sugar has the same nutritional value."}</p>
<p>{"It's that higher free-sugars consumption can make it more difficult to maintain a balanced diet, particularly when sugary foods and drinks displace more nutritious alternatives."}</p>
</Prose>
<Prose title="Five practical ways to understand your sugar intake">
<p>{"You don't need to weigh every ingredient or calculate every gram to make more informed choices."}</p>
<p>{"Start with the products you consume most often."}</p>
<h3>{"1. Check your regular drinks"}</h3>
<p>{"Soft drinks, energy drinks, fruit juices and sweetened coffees can make a substantial contribution to free-sugars intake."}</p>
<p>{"Read the label for the amount you actually drink, not just per 100ml."}</p>
<h3>{"2. Compare similar products"}</h3>
<p>{"If you're choosing between two cereals, compare their sugars per 100g."}</p>
<p>{"Then check fibre, ingredients and portion size."}</p>
<p>{"Comparing a cereal with plain milk based only on total sugar doesn't tell you which food is more nutritious."}</p>
<h3>{"3. Read beyond the front-of-pack claim"}</h3>
<p>{"No added sugar, organic, natural and high protein all describe different characteristics."}</p>
<p>{"None automatically establishes the complete nutritional quality of the food."}</p>
<h3>{"4. Notice repeated sources of sugar"}</h3>
<p>{"A sweetened cereal, sugary drink, biscuit and dessert can contribute to the same day's free-sugars intake."}</p>
<p>{"Each choice may seem relatively small in isolation."}</p>
<p>{"Together they can add up."}</p>
<h3>{"5. Make changes you can maintain"}</h3>
<p>{"Replacing some sugary drinks with water, reducing sugar added to hot drinks or choosing a less-sweetened everyday cereal can reduce free-sugars intake."}</p>
<p>{"There's no requirement to eliminate every food containing sugar."}</p>
<p>{"A sustainable dietary pattern matters more than treating one ingredient as something to fear."}</p>
</Prose>
<Prose title="How Sláinte helps you understand sugar">
<p>{"The difficulty with food labels is that one number rarely explains the complete product."}</p>
<p>{"A yoghurt can contain naturally occurring milk sugar."}</p>
<p>{"A cereal can contain added sugar but also substantial fibre."}</p>
<p>{"A sugar-free drink can contain authorised sweeteners and caffeine."}</p>
<p>{"The "}<Link to="/scan" className="font-bold text-primary underline">{"Sláinte food scanner"}</Link>{" brings nutrition information, ingredients and relevant product characteristics together to make these differences easier to understand."}</p>
<p>{"Under the published Sláinte food-scoring methodology, the final score is built from three main components:"}</p>
</Prose>
<DataTable headers={["Component", "Weight"]} rows={[["Nutrition quality", "55%"], ["Ingredients", "30%"], ["Processing and quality signals", "15%"]]} />
<Prose>
<p>{"Sugars form part of the nutrition component, alongside factors such as energy, saturated fat, salt, fibre and protein."}</p>
<p>{"Ingredients and processing are assessed separately, with additional category rules and guardrails."}</p>
<p>{"The EU 90g reference intake is used for explanatory daily-context figures, not to calculate the Sláinte Score."}</p>
<p>{"And a low sugar value does not automatically guarantee an excellent score."}</p>
<p>{"The aim is to help you understand what is in the product, what contributed to its result and whether another option may suit your needs better."}</p>
<p>{"You can read the "}<Link to="/methodology" search={{ category: "food" }} className="font-bold text-primary underline">{"full Sláinte methodology"}</Link>{"."}</p>
<p>Scan your next food product to see its nutrition, ingredients and available alternatives.</p>
<p><Button asChild className="h-auto min-h-12 whitespace-normal rounded-full px-7 py-3 text-center font-bold"><Link to="/scan">Scan your next food product with Sláinte</Link></Button></p>
</Prose>
<ArticleFaq items={faqs} /><Takeaways items={takeaways} /><Prose><p><strong>{"The most useful question isn't simply how many grams of sugar a product contains. It's where those sugars come from, how much you're consuming and what the rest of the food provides."}</strong></p><p>Product information and sources reviewed on 13 October 2026. Nutrition figures reflect the named retailer and manufacturer listings and can change. Always check the current packaging.</p></Prose></PageShell></>;
}
