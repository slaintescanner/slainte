import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/nura/legal-page";

const title = "Terms of Use: Sláinte";
const description = "The terms that apply when you use the Sláinte website, app, Sláinte+ and related services.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://tryslainte.ie/terms" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://tryslainte.ie/terms" }],
  }),
  component: TermsPage,
});

const contact = <Link to="/contact">contact form</Link>;

function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="30 December 2026">
      <p>
        These Terms of Use are an agreement between you and Sláinte ("we", "us" or "our"). They cover your use of
        tryslainte.com, the Sláinte web app, Sláinte+ and related services, including Sláinte inside AI assistants
        (together, the "Service"). By using the Service you agree to these terms. If you don't agree, please don't use it.
      </p>

      <LegalSection heading="1. Our Service">
        <p>
          Sláinte lets you scan food, skincare and supplements and see a Sláinte Score, the ingredients behind it and
          better alternatives. How we score is explained on our <Link to="/methodology">methodology</Link> page.
        </p>
      </LegalSection>

      <LegalSection heading="2. Intellectual property">
        <p>
          We own or license the Service, including the Sláinte name, logo, scoring method, design, articles and software.
          You may use the Service for your own personal, non-commercial use. You may not copy, scrape, resell or
          republish our scores, content or catalogue without our written permission.
        </p>
      </LegalSection>

      <LegalSection heading="3. Your account">
        <ul>
          <li>You must be at least 16 to create an account.</li>
          <li>Keep your sign-in details safe. You are responsible for activity on your account.</li>
          <li>Give accurate details and keep them up to date.</li>
          <li>We may suspend or close accounts that break these terms.</li>
        </ul>
        <h3 id="email-communications">3.1 Emails</h3>
        <p>
          We send emails needed to run your account, such as sign-in links and receipts. If we send news or offers, every
          email will include a way to unsubscribe.
        </p>
      </LegalSection>

      <LegalSection heading="4. Sláinte+ purchases and subscriptions">
        <ul>
          <li>Sláinte+ is a paid membership. Prices are shown before you pay and include any VAT that applies.</li>
          <li>On the website, payments are handled by Stripe. In the iPhone app, they are handled by Apple, and Apple decides refunds for what is bought there.</li>
          <li>Lifetime membership is paid once and does not renew. The Sláinte agent is included at launch with a daily limit, but we do not promise it for life.</li>
          <li>Subscriptions renew automatically at the end of each billing period until you cancel.</li>
          <li>You can cancel at any time. You keep access until the end of the period you paid for.</li>
          <li>If a free trial is offered, you will be charged when it ends unless you cancel before then.</li>
          <li>EU consumers have a 14-day right to withdraw from a purchase. By starting to use Sláinte+ straight away, you agree that this right ends once the service has been fully provided, as the law allows.</li>
          <li>We may change prices. Any change applies from your next billing period and we will tell you beforehand.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. What you must not do">
        <ul>
          <li>Break the law or use the Service to harm others.</li>
          <li>Scrape, copy or bulk download our catalogue or scores.</li>
          <li>Try to break into, overload or reverse engineer the Service.</li>
          <li>Upload false, misleading or offensive content, or content you don't have the right to share.</li>
          <li>Pretend to be someone else or misuse another person's account.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. What you send us">
        <p>
          When you submit label photos, product details, corrections or feedback, you confirm you have the right to share
          them, and you give us a free, worldwide, permanent licence to use, edit and publish them as part of the Service.
          We review submissions and may change or reject them.
        </p>
      </LegalSection>

      <LegalSection heading="7. Product information">
        <p>
          Product details come from packs, brands, retailers, public databases and our users. Data from{" "}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Food Facts</a>, Open
          Beauty Facts and Open Products Facts is used under the{" "}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">Open Database Licence</a>.
          Recipes change and labels can be wrong, so always check the pack itself, especially for allergens. We work hard
          to keep the catalogue right but cannot promise every detail is accurate or current.
        </p>
      </LegalSection>

      <LegalSection heading="8. Health disclaimer">
        <p>
          Sláinte Scores and articles are general information to help you compare products. They are not medical,
          dietary or nutritional advice and do not replace a doctor, dietitian or pharmacist. If you have an allergy,
          a medical condition, are pregnant or take medication, talk to a professional before changing what you eat or use.
        </p>
      </LegalSection>

      <LegalSection heading="9. Other websites">
        <p>
          The Service may link to retailers, brands and other sites. We are not responsible for their content, products or
          privacy practices.
        </p>
      </LegalSection>

      <LegalSection heading="10. Privacy">
        <p>
          Our <Link to="/privacy">Privacy Policy</Link> explains how we handle your personal data and forms part of these terms.
        </p>
      </LegalSection>

      <LegalSection heading="11. Ending your use">
        <p>
          You can stop using the Service and ask us to close your account at any time. We may suspend or end your access
          if you break these terms. The sections on intellectual property, submissions, disclaimers and liability continue
          after your access ends.
        </p>
      </LegalSection>

      <LegalSection heading="12. Changes and availability">
        <p>
          We may change, pause or stop parts of the Service. We may also update these terms and will post the new version
          here with a new date. Continuing to use the Service after a change means you accept it.
        </p>
      </LegalSection>

      <LegalSection heading="13. Liability">
        <p>
          The Service is provided "as is". As far as the law allows, we are not liable for indirect or unforeseeable loss,
          and our total liability to you is limited to the amount you paid us in the 12 months before the claim. Nothing in
          these terms limits liability that cannot be limited by law, or your statutory rights as a consumer.
        </p>
      </LegalSection>

      <LegalSection heading="14. Governing law and disputes">
        <p>
          These terms are governed by the laws of Ireland, and the Irish courts have jurisdiction. If you live elsewhere in
          the EU, you keep the protection of your local consumer law and may bring a claim in your own country. Please
          contact us first so we can try to sort out any problem informally.
        </p>
      </LegalSection>

      <LegalSection heading="15. Contact">
        <p>Questions about these terms? Get in touch through our {contact}.</p>
      </LegalSection>
    </LegalPage>
  );
}
