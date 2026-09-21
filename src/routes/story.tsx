import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import { Heart, MapPin, Scale, Rocket, CheckCircle, ArrowRight } from "lucide-react";
import { StoryScorePhone, StoryIngredientsPhone, StoryCosmeticPhone } from "@/components/nura/story-phone";
import { IrelandShape } from "@/components/nura/ireland-shape";
import { CurlyArrow } from "@/components/nura/curly-arrow";
import fulfilImage from "@/assets/fulfil-brownie.jpg.asset.json";
import oatsImage from "@/assets/flahavans-multiseed.jpg.asset.json";
import cleanclearImage from "@/assets/clean-clear-scrub.jpg.asset.json";
import lorealImage from "@/assets/loreal-elvive-oil.jpg.asset.json";
import dylanGrandadImage from "@/assets/dylan-grandad.jpg.asset.json";
import grandadBirthdayImage from "@/assets/grandad-birthday.jpeg.asset.json";
import dylanGrandadLaughingImage from "@/assets/dylan-grandad-laughing.jpeg.asset.json";

const title = "Our Story: why Sláinte exists";
const description =
  "Sláinte was started in Ireland by Dylan O'Farrell after watching family health slip through the gaps of confusing food labels.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Story", to: "/story" },
];

const sections = [
  { id: "moment", label: "The moment it clicked" },
  { id: "ireland", label: "Why Ireland" },
  { id: "goldilocks", label: "The Problem" },
  { id: "moonshot", label: "Our Solution" },
  { id: "believe", label: "What we believe" },
];

export const Route = createFileRoute("/story")({
  head: () => ({
    ...pageHead({ title, description, path: "/story" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: StoryPage,
});

function StoryHero() {
  return (
    <Section className="pt-14 sm:pt-20">
      <Reveal className="mx-auto max-w-4xl">
        <div className="grid items-center gap-10 sm:grid-cols-[320px_1fr] lg:gap-14">
          <div className="relative mx-auto h-[294px] w-full max-w-[300px] sm:h-[326px] sm:max-w-[320px]">
            <div
              aria-hidden
              className="absolute inset-8 -z-10 rounded-full bg-accent/25 blur-3xl"
            />

            <div className="absolute left-[50px] top-[52px] z-10 w-[158px] -rotate-3 sm:left-[60px] sm:top-[62px] sm:w-[174px]">
              <div className="animate-scale-in rounded-2xl bg-card p-2 shadow-lg motion-reduce:animate-none">
                <img
                  src={dylanGrandadImage.url}
                  alt="A young Dylan with his grandad"
                  className="aspect-[4/5] w-full rounded-xl object-cover"
                />
              </div>
            </div>

            <div className="absolute right-0 top-0 z-20 w-[138px] rotate-[5deg] sm:w-[152px]">
              <div className="animate-scale-in rounded-2xl bg-card p-2 shadow-lg [animation-delay:140ms] [animation-fill-mode:backwards] motion-reduce:animate-none">
                <img
                  src={grandadBirthdayImage.url}
                  alt="Dylan's grandad blowing out birthday candles"
                  className="aspect-[4/5] w-full rounded-xl object-cover object-top"
                />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 z-30 w-[146px] rotate-[-5deg] sm:w-[160px]">
              <div className="animate-scale-in rounded-2xl bg-card p-2 shadow-lg [animation-delay:280ms] [animation-fill-mode:backwards] motion-reduce:animate-none">
                <img
                  src={dylanGrandadLaughingImage.url}
                  alt="Dylan laughing with his grandad"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-extrabold leading-[1.02] text-primary sm:text-5xl">
              Our Story
            </h1>
            <p className="mt-6 text-lg font-extrabold leading-tight text-accent-foreground sm:text-xl">
              Built because reading labels shouldn't feel like a part-time job.
            </p>
            <div className="mt-6 space-y-5 text-base leading-snug text-muted-foreground sm:text-lg">
              <p>
                Sláinte was started by me, Dylan O'Farrell, a 30 year old from Ireland.

I got serious about fitness and health when I started watching the people I love struggle with preventable health problems.

The more I read, the more I realised the food system wasn't designed to help anyone understand what they were actually eating, and ingredients in simple everyday products have stuff in them that sound like they could fuel a rocket to mars.
              </p>
              <p>
                This is the story of why we built a scanner that tells the truth.
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

function StoryPage() {
  return (
    <PageShell>
      <StoryHero />

      <div className="mx-auto max-w-4xl px-6">
        <div className="-mt-6 flex justify-center sm:justify-start sm:pl-56 lg:pl-72">
          <CurlyArrow className="h-20 w-auto -scale-x-100 text-[#8CCF3F] sm:h-28" />
        </div>
      </div>


      <Section className="pt-0">
        <div className="grid gap-12 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <nav className="sticky top-28 rounded-2xl border border-border bg-card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">On this page</p>
              <ul className="mt-4 space-y-3">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-sm font-bold text-primary underline-offset-4 transition-colors hover:text-accent-foreground hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="space-y-20">
            <StorySection
              id="moment"
              icon={<Heart className="h-6 w-6" />}
              title="The moment it clicked"
              visual={
                <StoryIngredientsPhone
                  image={fulfilImage.url}
                  alt="Fulfil Chocolate Brownie Flavour Vitamin & Protein Bar"
                  product="Chocolate Brownie Vitamin & Protein Bar"
                  brand="Fulfil"
                  rows={[
                    { name: "Maltitol", role: "Sweetener · E965", band: "low" },
                    { name: "Sucralose", role: "Sweetener · E955", band: "low" },
                    { name: "Soy lecithin", role: "Emulsifier · E322", band: "low" },
                    { name: "Riboflavin", role: "Colour · E101", band: "low" },
                    { name: "Glycerol", role: "Humectant · E422", band: "free" },
                    { name: "Flavourings", role: "Flavouring", band: "free" },
                    { name: "Hydrolyzed collagen", role: "Protein source", band: "free" },
                  ]}
                />
              }
            >
              <p>It started with my grandad.</p>
              <p>
                He developed a severe intolerance to gluten, followed by serious gut problems that left him unable to eat properly. At his worst, he had dropped from around 15 stone to 9. He ended up in hospital. He was desperately unwell. And for a while, we genuinely thought we could lose him.
              </p>
              <p>Thankfully, he gradually got better as he learned to balance his diet again.</p>
              <p>But watching someone you love become that sick changes the way you look at food.</p>
              <p>You start reading labels.</p>
              <p>You start questioning ingredients.</p>
              <p>You start wondering what's actually in the things you buy every week.</p>
              <p>
                Then one day, I picked up a Fulfil protein bar. Dark packaging. Nuts. High in protein. It looked like a decent choice. But I turned it around.
              </p>
              <p>Multiple types of sugar. Flavourings. Emulsifiers. Additives I'd never even heard of.</p>
              <p>And I remember thinking:</p>
              <p>How are we supposed to know what's actually good for us?</p>
              <p>
                We're constantly told to eat better. But we're given tiny ingredient lists, complicated names and front of pack claims designed to make products look appealing.
              </p>
              <p>It's like being given the answers, but written in a language you don't speak.</p>
              <p>The information is there.</p>
              <p>It's just broken.</p>
              <p>And after everything we'd been through with my grandad, that didn't feel good enough.</p>
              <p>So we built Sláinte.</p>
            </StorySection>

            <StorySection
              id="ireland"
              icon={<MapPin className="h-6 w-6" />}
              title="Why Ireland?... because its home."
              visual={
                <div className="relative flex justify-center py-6">
                  <IrelandShape className="h-52 w-auto text-accent" />
                </div>
              }
            >
              <p>
                Irish shoppers have a particular problem.

                Our supermarkets are dominated by a handful of retailers and global brands, many of which ship the same products sold elsewhere with different labels, languages, and ingredient quirks.
              </p>
              <p>
                We wanted Sláinte to feel local first.

                That means prioritising Irish and UK product data, recognising own-brand lines from SuperValu, Tesco, Dunnes and Lidl, and treating "made in Ireland" as more than a marketing line.
              </p>
              <p>{"\n"}</p>
            </StorySection>

            <StorySection
              id="goldilocks"
              icon={<Scale className="h-6 w-6" />}
              title="The Problem"
              visual={
                <div className="grid gap-10 sm:grid-cols-2 sm:gap-6">
                  <StoryCosmeticPhone
                    image={cleanclearImage.url}
                    alt="Clean & Clear Blackhead Clearing Daily Scrub"
                    product="Blackhead Clearing Daily Scrub"
                    brand="Clean & Clear"
                    score={49}
                    verdict="Poor"
                    band="moderate"
                    rows={[
                      { name: "BHT", role: "Synthetic antioxidant", band: "high" },
                      { name: "Parfum", role: "Undeclared fragrance mix", band: "moderate" },
                      { name: "Disodium EDTA", role: "Stabiliser", band: "low" },
                      { name: "Glycerin", role: "Texture adjustment", band: "free" },
                    ]}
                  />
                  <StoryCosmeticPhone
                    image={lorealImage.url}
                    alt="L'Oréal Paris Elvive Extraordinary Oil"
                    product="Elvive Extraordinary Oil"
                    brand="L'Oréal Paris"
                    score={49}
                    verdict="Poor"
                    band="moderate"
                    rows={[
                      {
                        name: "BHT",
                        role: "Synthetic antioxidant",
                        band: "high",
                        detail:
                          "Keeps the oils in the formula from going off. In animal studies, high doses interfered with hormones, the thyroid and reproduction, so it's treated as a suspected hormone disruptor and the EU is still reviewing it for cosmetics. Effects in people aren't proven, and gentler alternatives exist.",
                      },
                      {
                        name: "Parfum",
                        role: "Undeclared fragrance mix",
                        band: "moderate",
                        detail:
                          "One word that can stand for dozens of undeclared scent chemicals, including known allergens, and the label doesn't have to say which. Undeclared fragrance is one of the most common causes of cosmetic rashes and skin allergy.",
                      },
                      { name: "Cyclopentasiloxane", role: "Smoothing agent", band: "low" },
                      { name: "Tocopherol", role: "Vitamin E", band: "free" },
                    ]}
                  />
                </div>
              }
            >
              <p>
                Existing apps fall into two traps.

                Some are too soft: they give everything a green tick and ignore the additives hiding in plain sight.
                Others are too hardline: they demonise every E-number and leave you afraid to eat a loaf of bread.
              </p>
              <p>
                We think the answer sits in the middle. Sláinte is honest without being preachy.

                A food can be "okay in moderation."

                A cosmetic can be "fine for most people, but not if you have sensitive skin." Context matters.
              </p>
              <p>
                
              </p>
            </StorySection>

            <StorySection
              id="moonshot"
              icon={<Rocket className="h-6 w-6" />}
              title="Our Solution"
              visual={
                <StoryScorePhone
                  image={oatsImage.url}
                  alt="Flahavan's Irish Multi-Seed Porridge Oats"
                  product="Irish Multi-Seed Porridge Oats"
                  brand="Flahavan's"
                  score={75}
                  verdict="Excellent"
                  band="free"
                  reasons={[
                    "Low in sugars at 1.2g per 100g.",
                    "Good source of fibre at 9g per 100g.",
                    "No additives of concern found in the listed ingredients.",
                  ]}
                />
              }
            >
              <p>
                The long-term vision is simple: a world where every product has a transparent, independent health score that can't be bought, hidden, or gamed.
              </p>
              <p>
                We want Sláinte to cover every aisle, from food &amp; supplements, to cosmetics and even household products. While doing it without taking money from the brands it scores.

                If the score can be influenced by an advertiser, it's not a score. It's an ad.
              </p>
              <p>
                Short term, that means making the scanner smarter, expanding the Irish product database, and giving you tools to understand your own habits over time.
              </p>
            </StorySection>

            <StorySection id="believe" icon={<CheckCircle className="h-6 w-6" />} title="What we believe">
              <ul className="space-y-4">
                <Belief text="People deserve to know what's in the stuff they use every day." />
                <Belief text="Independence matters. No brand should pay for a better score." />
                <Belief text="Health advice should be plain, honest, and free of shame." />
                <Belief text="Small choices add up. A better swap once a day is worth celebrating." />
                <Belief text="Irish consumers shouldn't be an afterthought in global product data." />
              </ul>
            </StorySection>
          </div>
        </div>
      </Section>

      <Section tone="card">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Want to be part of it?</h2>
            <p className="mt-5 text-base leading-snug text-muted-foreground sm:text-lg">
              Sláinte is built in public. Scan your first product, share what you find, and help us make Irish labels easier to read for everyone.
            </p>
          </Reveal>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button asChild className="h-14 rounded-full px-9 text-base font-bold">
              <Link to="/auth">Create your free account</Link>
            </Button>
            <Link to="/sovereignty" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground underline transition-colors hover:text-primary">
              Read about our independence <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}

function StorySection({ id, icon, title, visual, children }: { id: string; icon: React.ReactNode; title: string; visual?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <Reveal>
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent-foreground">{icon}</div>
          <h2 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">{title}</h2>
        </div>
        <div className="mt-5 space-y-4 text-base leading-snug text-muted-foreground sm:text-lg">
          {children}
        </div>
        {visual ? <div className="mt-8">{visual}</div> : null}
      </Reveal>
    </section>
  );
}

function Belief({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-left text-base font-bold text-primary sm:text-lg">
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-foreground" aria-hidden />
      {text}
    </li>
  );
}
