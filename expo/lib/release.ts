/**
 * The public release leaves Walking out: it needs location in the background, and has not passed on
 * a real phone yet. Its location code is left out of the build too (`expo.autolinking.exclude` in
 * package.json), so Apple sees no location request. Bringing Walking back takes both, plus the
 * location wording in app.json.
 */
export const PUBLIC_CORE_RELEASE = true;
