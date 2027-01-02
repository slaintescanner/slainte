import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/nura/legal-page";

const title = "Privacy Policy: Sláinte";
const description = "How Sláinte collects, uses, stores and protects personal information across the app and website.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://tryslainte.ie/privacy" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://tryslainte.ie/privacy" }],
  }),
  component: PrivacyPage,
});

const contact = <Link to="/contact">contact form</Link>;
const deletion = <Link to="/delete-account">account deletion page</Link>;

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="31 December 2026">
      <p>
        This Privacy Policy explains how Sláinte ("we", "us" or "our") collects, uses, stores, shares and protects
        personal information when you use the Sláinte website at tryslainte.ie and tryslainte.com, the Sláinte web app, the
        Sláinte apps for iPhone and Android, Sláinte+ and any related services, including Sláinte inside AI assistants (together, the "Service").
      </p>

      <LegalSection heading="1. Who we are">
        <p>
          Sláinte is a food, skincare and supplement scanner based in Ireland. We are the data controller for the
          personal data described here. You can reach us at any time through our {contact}.
        </p>
      </LegalSection>

      <LegalSection heading="2. Information we collect">
        <h3>2.1 Information you give us</h3>
        <ul>
          <li><strong>Account details:</strong> your email address and name when you sign up with email, with Google or with Apple. If you choose to hide your email with Apple, we receive the relay address Apple gives us instead.</li>
          <li><strong>Scans and photos:</strong> the barcodes you scan and any pack or label photos you upload so we can score a product.</li>
          <li><strong>Shop pages:</strong> when you browse a shop inside the app, the product name, ingredients and nutrition shown on the product page you open are sent to us so we can score it. We do not read your basket, your shop account or your payment details.</li>
          <li><strong>Calculator details:</strong> if you use the protein calculator in the app, the sex, age, height, weight, activity level and goal you enter are saved to your account so they are there on your other devices.</li>
          <li><strong>Training calendar:</strong> the workouts you plan and mark as done in the training calendar are saved to your account.</li>
          <li><strong>Recipe book:</strong> the recipes you choose to keep from Ask Sláinte are saved to your account until you remove them.</li>
          <li><strong>Walks:</strong> if you record a walk in the phone app, its route (the location points along it and their times) and any photos you add to it are saved to your account. Section 2.8 explains how location is used.</li>
          <li><strong>AI settings:</strong> when you turn an AI use on or off in the phone app, we keep a record of which use you changed, when, and which wording you agreed to.</li>
          <li><strong>Assistant and shopping lists:</strong> messages you send to the Sláinte assistant, what you ask it to remember and the shopping lists you keep.</li>
          <li><strong>Messages:</strong> your name, email address and message when you use the contact form.</li>
          <li><strong>Payments:</strong> when you join Sláinte+ on the website, our payment provider Stripe collects your card details. Where Sláinte+ is sold in the iPhone app, Apple takes the payment. We never see or store your full card number. Sláinte+ cannot be bought in the Android app.</li>
        </ul>
        <h3>2.2 Information collected automatically</h3>
        <ul>
          <li><strong>Usage data:</strong> pages visited, features used and how you move through the app.</li>
          <li><strong>Device data:</strong> browser, operating system, device type and country.</li>
          <li><strong>Technical data:</strong> page speed and error reports that help us fix problems.</li>
        </ul>
        <h3>2.3 Camera access</h3>
        <p>
          Sláinte asks for camera access only to read barcodes and take label photos you choose to send. We do not
          record video, and we only store a photo when you submit it. In the phone apps you can also pick screenshots
          from your photos to score a product; we only receive the ones you pick.
        </p>
        <h3>2.4 Label photos and AI</h3>
        <p>
          Label photos and screenshots you send are read by an AI model (Google Gemini, reached through Lovable's AI
          service) to turn the printed ingredients and nutrition into text. Only the pictures you send are shared, with
          nothing that says who you are.
        </p>
        <p>
          In the iPhone and Android apps this is off until you turn it on, with separate switches for pack label
          photos and for shop screenshots in the app's Settings, under AI processing. You can switch either one off
          again at any time. Switching one off stops anything new being sent. It does not delete what is already saved. Barcode
          scanning, search and product pages work without it.
        </p>
        <h3>2.5 The Sláinte agent and AI</h3>
        <p>
          When you message the Sláinte agent, an AI model (OpenAI, reached through Lovable's AI service) writes the
          reply. It is sent your message, the recent chat, what you asked it to remember, the names and scores of your
          recent scans, and what the app already holds for you so the answer fits: your Protein calculator details and
          daily figures, your training calendar for the weeks around today, the date, distance and time of recent
          walks (never the route), how many items wait on your shopping list and, when the step counter is on, your
          steps for the last week. Nothing in it says who you are unless you type it. To find a product's label online, the same
          service is sent the product's name.
        </p>
        <p>
          In the iPhone and Android apps this is also off until you turn it on in Settings, under AI processing, and
          you can switch it off again in the same way. The agent cannot answer while it is off.
        </p>
        <p>
          Separately, when a shop's product page has no label we can read, we may send that product's name, or the
          product's own pictures from the shop page, to OpenAI through Lovable's AI service to find or read its label.
          That is the shop's public product information and nothing of yours, so it does not need the permission above.
        </p>
        <h3>2.6 Browse Web</h3>
        <p>
          In the phone apps you can open other websites. What you type into its search box goes straight from your phone
          to the DuckDuckGo search engine, not to us. Sláinte only receives a page that is a product listing what is
          inside it, so it can score it: the address, the product's name and the page's text. Other pages are not sent
          to us, and we do not keep a record of where you browse.
        </p>
        <h3>2.7 Steps</h3>
        <p>
          The step counter in the phone apps reads today's step count from the phone's motion sensor, with your
          permission. Your steps stay on your phone, with one exception: when you message the Sláinte agent and the
          step counter is on, the last week's daily step counts and your step goal go with that message so the answer
          can use them. They are passed to the AI model for that answer and are not saved to your account.
        </p>
        <h3>2.8 Location, walks and maps</h3>
        <p>
          Walking is being opened gradually and is not available on every account yet. Where it is, the phone app asks
          for your location. It reads your precise location only while the walking map is open or a walk is being
          recorded. On iPhone a walk you have started keeps recording in the background, and on Android it records
          through a visible notification, so the route is complete when the screen is off. If your phone only shares an
          approximate location, that is what the app receives. When you finish a walk, its route and any photos you
          added are sent to us and saved to your account. Sláinte does not read your location for any other feature.
        </p>
        <p>
          The map is drawn from map data your phone loads directly from OpenFreeMap. Like any website you load, it
          receives your phone's network address and the area of the map you are looking at. When you search for a place,
          the text you typed is sent from our servers to OpenStreetMap's Nominatim search, with nothing that says who
          you are.
        </p>
      </LegalSection>

      <LegalSection heading="3. How we use your information">
        <ul>
          <li>To provide the Service: scanning, Sláinte Scores, your scan history and Better Swaps.</li>
          <li>To run Sláinte+ subscriptions, billing and cancellations.</li>
          <li>To grow and correct our product catalogue from labels you submit.</li>
          <li>To answer your messages and send account and service emails.</li>
          <li>To understand how the Service is used, fix bugs and build new features.</li>
          <li>To keep the Service secure and prevent abuse.</li>
          <li>To meet our legal obligations.</li>
        </ul>
        <p>We do not sell, rent or trade your personal data.</p>
      </LegalSection>

      <LegalSection heading="4. Legal bases (GDPR)">
        <ul>
          <li><strong>Contract:</strong> to provide the account, scans and subscription you asked for.</li>
          <li><strong>Legitimate interests:</strong> to improve the Service, keep it secure and understand usage, where your rights do not override those interests.</li>
          <li><strong>Consent:</strong> where we ask for it, which you can withdraw at any time.</li>
          <li><strong>Legal obligation:</strong> for tax, accounting and other legal requirements.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Who we share data with">
        <ul>
          <li><strong>Hosting and database:</strong> Lovable, which hosts the site and stores account and scan data for us.</li>
          <li><strong>Sign in:</strong> Google or Apple, if you choose to sign in with one of them.</li>
          <li><strong>Label reading:</strong> Google, whose Gemini model reads the label photos and screenshots you send, through Lovable's AI service.</li>
          <li><strong>Agent replies, label searches and shop product photos:</strong> OpenAI, through Lovable's AI service. Shop photos are the product's own pictures on a shop page.</li>
          <li><strong>Payments:</strong> Stripe, for Sláinte+ bought on the website. Where Sláinte+ is sold in the iPhone app, Apple takes the payment and RevenueCat tells us it was made, using your Sláinte account number.</li>
          <li><strong>Maps:</strong> OpenFreeMap, which your phone loads the walking map from, and OpenStreetMap's Nominatim, which answers place searches.</li>
          <li><strong>Web search:</strong> DuckDuckGo, for searches you type in Browse Web.</li>
          <li><strong>Product analytics:</strong> PostHog, which helps us understand how the website and web app are used. It is not in the iPhone or Android apps.</li>
          <li><strong>Product databases:</strong> barcode numbers may be sent to public product databases such as Open Food Facts to look up a product. No personal data is sent with them.</li>
          <li><strong>AI assistants:</strong> if you connect Sláinte to an assistant such as ChatGPT, that assistant can read the product data and scan history you allow it to.</li>
          <li><strong>Legal reasons:</strong> where the law requires it, or to protect our rights and users' safety.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. Cookies and analytics">
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same
          version of the site. It holds no information about you and expires within 7 days. Signing in stores a session
          in your browser so you stay signed in.
        </p>
        <p>
          We use Lovable's visitor analytics, which uses no cookies, stores nothing on your device, doesn't keep IP
          addresses and doesn't identify you. It records the pages visited, where visitors came from, their country,
          browser, operating system and device type, how long they stay, how fast pages load, errors and clicks.
          Detailed data is kept for 90 days and daily summaries for a year. We record clicks and other actions for every
          visitor, unless your browser sends a Global Privacy Control signal. Lovable collects this data for us.{" "}
          <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable's privacy policy</a>{" "}
          explains how it handles it.
        </p>
        <p>
          PostHog may store an identifier in your browser to link visits, and when you are signed in it is linked to your
          account so we can understand how features are used.
        </p>
      </LegalSection>

      <LegalSection heading="7. International transfers">
        <p>
          Some of our providers process data outside the European Economic Area, including in the United States. Where
          that happens we rely on safeguards recognised by law, such as the European Commission's Standard Contractual
          Clauses or adequacy decisions.
        </p>
      </LegalSection>

      <LegalSection heading="8. How long we keep data">
        <ul>
          <li><strong>Account and scan history:</strong> for as long as your account is open. You can delete your account yourself in the iPhone or Android app, at the bottom of the Me tab, or ask us to delete it without signing in on our {deletion}. Your scans, calculator details, workouts, recorded walks and their photos, agent messages, what the agent remembers, your shopping lists and your AI permissions are deleted with it. A yearly membership that renews has to be cancelled first. The shop products on those lists are kept as a plain record of the product and the month, with no link to you.</li>
          <li><strong>Label photos and submitted product data:</strong> product details may stay in our catalogue after your account closes, without any link to you.</li>
          <li><strong>Payment records:</strong> for as long as Irish tax and accounting law requires, usually 6 years.</li>
          <li><strong>Messages:</strong> for as long as needed to deal with your request. A message you sent while signed in is kept after your account closes, without the link to your account.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="9. Your rights">
        <p>Under the GDPR you can ask us to:</p>
        <ul>
          <li>give you a copy of your personal data;</li>
          <li>correct data that is wrong or incomplete;</li>
          <li>delete your data;</li>
          <li>limit or object to how we use it;</li>
          <li>send your data to you in a portable format;</li>
          <li>withdraw consent you gave us.</li>
        </ul>
        <p>To have your account deleted, use the app or our {deletion}. Send any other request through our {contact}. We reply within 30 days and may ask you to confirm your identity.</p>
      </LegalSection>

      <LegalSection heading="10. Security">
        <p>
          We use encryption in transit, access controls and row-level security in our database so each person can only
          reach their own data. No system is completely secure, but we will tell affected users and the authorities
          about a breach where the law requires it.
        </p>
      </LegalSection>

      <LegalSection heading="11. Children">
        <p>
          The Service is not aimed at children under 16, and we do not knowingly collect their data. If you think a child
          has given us personal data, let us know and we will delete it.
        </p>
      </LegalSection>

      <LegalSection heading="12. Changes to this policy">
        <p>
          We may update this policy from time to time. We will post the new version here with a new "Last updated" date
          and let you know about significant changes by email or in the app.
        </p>
      </LegalSection>

      <LegalSection heading="13. Complaints">
        <p>
          If you are unhappy with how we handle your data, you can complain to the Data Protection Commission, 21 Fitzwilliam
          Square South, Dublin 2, D02 RD28, Ireland, or to the authority where you live. We would appreciate the chance to
          sort it out first.
        </p>
      </LegalSection>

      <LegalSection heading="14. Contact">
        <p>Questions about this policy or your data? Get in touch through our {contact}.</p>
      </LegalSection>
    </LegalPage>
  );
}
