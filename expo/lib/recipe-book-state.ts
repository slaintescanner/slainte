/** Two recipes with the same name are one recipe in the book. */
export function recipeKey(title: string): string {
  return title.toLowerCase().replace(/\s+/g, " ").trim();
}

/** An account-scoped book. Results started before a clear cannot reach the next account. */
export function createRecipeBookStore<R extends { id: string; title: string }, D>(api: {
  list: () => Promise<R[]>;
  save: (details: D) => Promise<R>;
  remove: (id: string) => Promise<unknown>;
}) {
  let recipes: R[] = [];
  let loaded = false;
  let pending = false;
  let failed = false;
  let generation = 0;
  // Removals still on their way; a save or a read waits for them, so neither is undone by one landing late.
  let removing: Promise<unknown> | null = null;
  const listeners = new Set<() => void>();
  const emit = () => { for (const listener of listeners) listener(); };
  const refresh = async () => {
    if (pending) return;
    const started = generation;
    pending = true;
    try {
      if (removing) await removing;
      const next = await api.list();
      if (started !== generation) return;
      recipes = next;
      loaded = true;
      failed = false;
    } catch {
      if (started === generation) failed = true;
    } finally {
      if (started === generation) {
        pending = false;
        emit();
      }
    }
  };
  const keep = async (details: D) => {
    const started = generation;
    if (removing) await removing;
    if (started !== generation) return;
    const kept = await api.save(details);
    if (started !== generation) return;
    const key = recipeKey(kept.title);
    recipes = [kept, ...recipes.filter((r) => r.id !== kept.id && recipeKey(r.title) !== key)];
    emit();
  };
  return {
    getRecipes: () => recipes,
    isLoaded: () => loaded,
    hasFailed: () => failed,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    clear() {
      generation++;
      recipes = [];
      loaded = false;
      pending = false;
      failed = false;
      removing = null;
      emit();
    },
    refresh,
    keep,
    /** Takes a recipe out at once. The answer puts it back, and does nothing once another account is signed in. */
    drop(id: string): (details: D) => Promise<void> {
      const started = generation;
      recipes = recipes.filter((r) => r.id !== id);
      emit();
      const sent = api.remove(id).then(
        () => true,
        () => false,
      );
      const all = Promise.all([removing, sent]);
      removing = all;
      void all.then(() => {
        if (removing === all) removing = null;
      });
      void sent.then((gone) => {
        if (!gone && started === generation) void refresh();
      });
      return async (details) => {
        if (started === generation) await keep(details);
      };
    },
  };
}
