import { CosmeticPhoneDemo } from "./cosmetic-phone-demo";
import { PhoneMockup } from "./phone-mockup";
import { Reveal, Section, SectionHeading } from "./section";

export function CosmeticsSection() {
  return (
    <Section>
      <SectionHeading
        title="Not just food."
        copy="Scan a body wash, a shampoo or a hand wash and Sláinte reads the label the same way, ingredient by ingredient."
      />
      <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="flex justify-center">
          <PhoneMockup className="max-w-[290px]">
            <CosmeticPhoneDemo />
          </PhoneMockup>
        </Reveal>
        <Reveal delay={120}>
          <div className="space-y-4">
            <p className="text-lg font-extrabold leading-snug text-primary sm:text-xl">
              This everyday body wash scores 15 out of 100.
            </p>
            <p className="text-sm leading-snug text-muted-foreground sm:text-base">
              2 of its preservatives are high risk, including a formaldehyde releaser and a
              preservative the EU has restricted for causing skin allergy.
            </p>
            <p className="text-sm leading-snug text-muted-foreground sm:text-base">
              4 synthetic colours do nothing for your skin.
            </p>
            <p className="text-sm leading-snug text-muted-foreground sm:text-base">
              Every ingredient is listed with its own risk level, and you can tap any one of them to
              see exactly why it is rated that way.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
