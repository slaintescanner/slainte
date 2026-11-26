import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import {
  SOCIAL_LINKS,
  isMobileUserAgent,
  openSocialLink,
  type SocialEnv,
} from "./social-links";

const DESKTOP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IPAD_UA =
  "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

const [tiktokLink, instagramLink] = SOCIAL_LINKS;
assert.ok(tiktokLink, "TikTok link is present");
assert.ok(instagramLink, "Instagram link is present");

function makeEnv(userAgent: string, hidden = false) {
  const assigned: string[] = [];
  const opened: string[] = [];
  let pending: (() => void) | undefined;

  const env: SocialEnv = {
    userAgent,
    assign: (url) => {
      assigned.push(url);
    },
    openInNewTab: (url) => {
      opened.push(url);
    },
    isHidden: () => hidden,
    schedule: (run) => {
      pending = run;
    },
  };

  return {
    env,
    assigned,
    opened,
    fallbackScheduled: () => pending !== undefined,
    runFallback: () => {
      assert.ok(pending, "no fallback was scheduled");
      pending();
    },
  };
}

describe("footer social links", () => {
  it("each link carries the @slainte_scanner handle on both the app and the web", () => {
    assert.equal(SOCIAL_LINKS.length, 2);
    assert.deepEqual(
      SOCIAL_LINKS.map((link) => link.key).sort(),
      ["instagram", "tiktok"],
    );
    for (const link of SOCIAL_LINKS) {
      assert.equal(link.handle, "slainte_scanner");
      assert.ok(link.web.startsWith("https://"), `web url for ${link.key}`);
      assert.ok(link.web.includes(link.handle), `web url carries the handle for ${link.key}`);
      assert.ok(!link.app.startsWith("http"), `app url for ${link.key} must be a deep link`);
      assert.ok(link.app.includes(link.handle), `app url carries the handle for ${link.key}`);
    }
    assert.ok(tiktokLink.app.startsWith("snssdk1233://"), "TikTok opens through the TikTok app scheme");
    assert.ok(
      instagramLink.app.startsWith("instagram://"),
      "Instagram opens through the Instagram app scheme",
    );
  });

  it("a desktop click opens the profile page in a new tab and never touches the app link", () => {
    const harness = makeEnv(DESKTOP_UA);
    openSocialLink(tiktokLink, harness.env);
    assert.deepEqual(harness.opened, [tiktokLink.web]);
    assert.deepEqual(harness.assigned, []);
    assert.equal(harness.fallbackScheduled(), false);
  });

  it("a phone click opens the app first, then the profile page when the app is missing", () => {
    for (const userAgent of [IPHONE_UA, ANDROID_UA]) {
      const harness = makeEnv(userAgent);
      openSocialLink(instagramLink, harness.env);
      assert.deepEqual(harness.assigned, [instagramLink.app], "app deep link opens straight away");
      assert.deepEqual(harness.opened, [], "no new tab on a phone");
      harness.runFallback();
      assert.deepEqual(
        harness.assigned,
        [instagramLink.app, instagramLink.web],
        "profile page is the fallback",
      );
    }
  });

  it("the profile page is not opened once the app has taken over", () => {
    const harness = makeEnv(IPHONE_UA, true);
    openSocialLink(tiktokLink, harness.env);
    assert.deepEqual(harness.assigned, [tiktokLink.app]);
    harness.runFallback();
    assert.deepEqual(
      harness.assigned,
      [tiktokLink.app],
      "an app that opened is not followed by the web page",
    );
    assert.deepEqual(harness.opened, []);
  });

  it("only phones and tablets are sent to the apps", () => {
    assert.equal(isMobileUserAgent(IPHONE_UA), true);
    assert.equal(isMobileUserAgent(IPAD_UA), true);
    assert.equal(isMobileUserAgent(ANDROID_UA), true);
    assert.equal(isMobileUserAgent(DESKTOP_UA), false);
    assert.equal(
      isMobileUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      ),
      false,
    );
  });
});
