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
  const listeners = new Set<() => void>();
  const emit = () => { for (const listener of listeners) listener(); };
  const refresh = async () => {
    if (pending) return;
    const started = generation;
    pending = true;
    try {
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
      emit();
    },
    refresh,
    async keep(details: D) {
      const started = generation;
      const kept = await api.save(details);
      if (started !== generation) return;
      const key = recipeKey(kept.title);
      recipes = [kept, ...recipes.filter((r) => r.id !== kept.id && recipeKey(r.title) !== key)];
      emit();
    },
    drop(id: string) {
      const started = generation;
      recipes = recipes.filter((r) => r.id !== id);
      emit();
      api.remove(id).catch(() => {
        if (started === generation) void refresh();
      });
    },
  };
}