import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

import { savedScans } from "./history";
import { shouldShowWelcome } from "./welcome-rule";

const KEY = "slainte.welcome.seen.v1";

// One answer per launch, shared by every screen that asks.
let answer: boolean | null = null;
let asking: Promise<boolean> | null = null;

/** Remembers on this phone that the welcome has been shown, so it never opens the app again. */
export function markWelcomeSeen() {
  answer = false;
  AsyncStorage.setItem(KEY, "1").catch(() => {});
}

function ask(): Promise<boolean> {
  asking ??= Promise.all([AsyncStorage.getItem(KEY), supabase.auth.getSession(), savedScans()])
    .then(([seen, { data }, scans]) => {
      const show = shouldShowWelcome({ seen: seen !== null, signedIn: !!data.session, hasScans: scans.length > 0 });
      // Someone already using the app is past the welcome for good, even if they sign out later.
      if (!show && seen === null) markWelcomeSeen();
      return show;
    })
    // If the phone's storage cannot be read, let the person straight into the app.
    .catch(() => false)
    .then((show) => {
      answer ??= show;
      return answer;
    });
  return asking;
}

/** Where the home screen should send a launch: the welcome on a fresh install, otherwise the app. */
export function useWelcomeGate(): "pending" | "welcome" | "app" {
  const [show, setShow] = useState(answer);
  useEffect(() => {
    if (answer !== null) {
      setShow(answer);
      return;
    }
    let live = true;
    void ask().then((value) => {
      if (live) setShow(value);
    });
    return () => {
      live = false;
    };
  }, []);
  return show === null ? "pending" : show ? "welcome" : "app";
}
