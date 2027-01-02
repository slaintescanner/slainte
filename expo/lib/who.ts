import AsyncStorage from "@react-native-async-storage/async-storage";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

import { supabase } from "../integrations/supabase/client";
import { clearRecipeBook } from "./recipe-book";
import { forgetShoppingList } from "./shopping-list";

/** The signed-in person as this phone last knew them. */
export interface Who {
  id: string;
  email: string | null;
}

const KEY = "slainte.who.v1";

let state: { who: Who | null; loading: boolean } = { who: null, loading: true };
const listeners = new Set<() => void>();

function set(who: Who | null, loading = false) {
  if (state.loading === loading && state.who?.id === who?.id && state.who?.email === who?.email) return;
  if (state.who?.id !== who?.id) {
    clearRecipeBook();
    forgetShoppingList();
  }
  state = { who, loading };
  for (const l of listeners) l();
}

function keep(who: Who) {
  AsyncStorage.setItem(KEY, JSON.stringify(who)).catch(() => {});
  set(who);
}

async function remembered(): Promise<Who | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<Who>) : null;
    return saved && typeof saved.id === "string" ? { id: saved.id, email: typeof saved.email === "string" ? saved.email : null } : null;
  } catch {
    return null;
  }
}

/**
 * With no signal the saved sign-in cannot be renewed, which is not the same as being signed out:
 * the person stays in the app as who they were, and their sign-in renews once the phone is back online.
 */
export function whoAfterRead(read: { signedIn: Who | null; offline: boolean }, last: Who | null): Who | null {
  if (read.signedIn) return read.signedIn;
  return read.offline ? last : null;
}

supabase.auth
  .getSession()
  .then(async ({ data, error }) => {
    const signedIn = data.session ? { id: data.session.user.id, email: data.session.user.email ?? null } : null;
    const offline = !signedIn && isAuthRetryableFetchError(error);
    const who = whoAfterRead({ signedIn, offline }, offline ? await remembered() : null);
    if (signedIn) keep(signedIn);
    else {
      if (!offline) AsyncStorage.removeItem(KEY).catch(() => {});
      set(who);
    }
  })
  .catch(async () => set(await remembered()));

supabase.auth.onAuthStateChange((event, session) => {
  if (session) keep({ id: session.user.id, email: session.user.email ?? null });
  else if (event === "SIGNED_OUT") {
    AsyncStorage.removeItem(KEY).catch(() => {});
    set(null);
  }
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Who is signed in on this phone. Stays true through a spell without signal. */
export function useWho(): { userId: string | null; email: string | null; loading: boolean } {
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  return { userId: s.who?.id ?? null, email: s.who?.email ?? null, loading: s.loading };
}
